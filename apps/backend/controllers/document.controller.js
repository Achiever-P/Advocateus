// backend/controllers/document.controller.js

import AWS from 'aws-sdk';
import fs from 'fs';
import { uploadToS3 } from '../middlewares/uploadS3.js';
import Document from '../models/legal/document.model.js';

console.log(
  '[DEBUG] AWS_REGION at runtime (document.controller.js):',
  process.env.AWS_REGION
);
// Initialize AWS S3 client for generating signed URLs
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
  signatureVersion: 'v4', // Ensure AWS4-HMAC-SHA256 is used
});

/**
 * POST /api/v1/documents/upload
 *  - Expects multipart/form-data with:
 *      • file        (the file to upload)
 *      • title       (string, required)
 *      • uploadedBy  (string, required)
 *      • sharedWith  (optional array of userIds or JSON-stringified array)
 *  - Saves file temporarily via Multer → ./public/temp/…
 *  - Calls uploadToS3(...) → pushes to S3 → returns a fileUrl
 *  - Deletes local temp file
 *  - Creates a new Document in MongoDB with:
 *      title, fileUrl, s3Key, uploadedBy, sharedWith
 */
export async function uploadDocument(req, res) {
  try {
    const { file } = req;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    // 1) Extract required fields from req.body
    const { title, uploadedBy, sharedWith } = req.body;
    if (!title || !uploadedBy) {
      // Delete temp file if present
      if (file.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
      return res
        .status(400)
        .json({ error: 'Both "title" and "uploadedBy" are required.' });
    }

    // 2) Build an S3 key (e.g. "documents/1624567890123-myfile.pdf")
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, '_');
    const s3Key = `documents/${timestamp}-${safeName}`;

    // 3) Upload to S3
    const fileUrl = await uploadToS3(file.path, s3Key);

    // 4) Delete the local temp file
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);

    // 5) Parse sharedWith if it came as a JSON string; otherwise default to []
    let parsedSharedWith = [];
    if (sharedWith) {
      try {
        parsedSharedWith = Array.isArray(sharedWith)
          ? sharedWith
          : JSON.parse(sharedWith);
      } catch {
        parsedSharedWith = [];
      }
    }

    // 6) Create the Document record in MongoDB
    const doc = await Document.create({
      title,
      fileUrl,
      s3Key,
      uploadedBy, // comes from req.body.uploadedBy
      sharedWith: parsedSharedWith,
      // status, annotations, signedBy, versions all use schema defaults
    });

    return res.status(201).json({ document: doc });
  } catch (err) {
    console.error('UploadDocument error:', err);

    // Cleanup temp file if something went wrong
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res
      .status(500)
      .json({ error: 'Upload failed', details: err.message });
  }
}

/**
 * GET /api/v1/documents
 *  - Returns all documents from MongoDB, sorted by creation date (descending)
 */
export async function getAllDocuments(req, res) {
  try {
    const docs = await Document.find({}).sort({ createdAt: -1 });
    // Tell clients (and proxies) not to cache this response:
    res.set(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, proxy-revalidate'
    );
    return res.json({ documents: docs });
  } catch (err) {
    console.error('getAllDocuments error:', err);
    return res.status(500).json({ error: 'Failed to list documents' });
  }
}

/**
 * GET /api/v1/documents/:id
 *  - Returns a single document (including annotations, versions, etc.)
 */
export async function getDocumentById(req, res) {
  try {
    const { id } = req.params;
    const doc = await Document.findById(id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }
    return res.json({ document: doc });
  } catch (err) {
    console.error('getDocumentById error:', err);
    return res
      .status(500)
      .json({ error: 'Fetch failed', details: err.message });
  }
}

/**
 * POST /api/v1/documents/:id/annotate
 *  - Expects JSON body with:
 *      • comment  (string)
 *      • page     (number or numeric string)
 *      • coords   (JSON-stringified object: { x, y })
 *  - Pushes an annotation object into the document’s annotations array
 */
export async function addAnnotation(req, res) {
  try {
    const { comment, page, coords } = req.body;
    if (!comment || !page || !coords) {
      return res.status(400).json({
        error: 'Fields "comment", "page", and "coords" are required.',
      });
    }

    // Parse coords if it’s a JSON string
    let parsedCoords;
    try {
      parsedCoords = typeof coords === 'string' ? JSON.parse(coords) : coords;
    } catch {
      return res.status(400).json({ error: 'Invalid "coords" format.' });
    }

    const annotation = {
      userId: req.user?.id || 'anonymous', // if you have auth, use req.user.id
      comment,
      page: Number(page),
      coords: {
        x: parsedCoords.x,
        y: parsedCoords.y,
      },
    };

    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { $push: { annotations: annotation } },
      { new: true }
    );

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    return res.json({ document: doc });
  } catch (err) {
    console.error('addAnnotation error:', err);
    return res
      .status(500)
      .json({ error: 'Annotate failed', details: err.message });
  }
}

/**
 * POST /api/v1/documents/:id/sign
 *  - Adds req.user.id (or "anonymous") to signedBy array and sets status to "signed"
 */
export async function signDocument(req, res) {
  try {
    const signerId = req.user?.id || 'anonymous';

    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { signedBy: signerId }, status: 'signed' },
      { new: true }
    );

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    return res.json({ document: doc });
  } catch (err) {
    console.error('signDocument error:', err);
    return res.status(500).json({ error: 'Sign failed', details: err.message });
  }
}

/**
 * POST /api/v1/documents/:id/version
 *  - Expects multipart/form-data with:
 *      • file  (the new version file)
 *  - Uploads the new version to S3 under "documents/versions/…"
 *  - Deletes the local temp copy
 *  - Pushes { versionUrl, updatedBy, timestamp } into versions array
 */
export async function addVersion(req, res) {
  try {
    const { file } = req;
    if (!file) {
      return res.status(400).json({ error: 'No new version file uploaded.' });
    }

    // 1) Build key under "documents/versions/"
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, '_');
    const key = `documents/versions/${timestamp}-${safeName}`;

    // 2) Upload this version to S3
    const versionUrl = await uploadToS3(file.path, key);

    // 3) Delete the local temp copy
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);

    // 4) Push a version entry into the document’s versions array
    const updaterId = req.user?.id || 'anonymous';
    const versionEntry = {
      versionUrl,
      updatedBy: updaterId,
      timestamp: Date.now(),
    };

    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { $push: { versions: versionEntry } },
      { new: true }
    );

    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    return res.json({ document: doc });
  } catch (err) {
    console.error('addVersion error:', err);
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res
      .status(500)
      .json({ error: 'Add version failed', details: err.message });
  }
}

/**
 * GET /api/v1/documents/:id/view
 *  - Generates a signed URL for the document’s “live” file (doc.fileUrl)
 *  - Uses doc.s3Key to request a signed GET URL from S3
 */
export async function getDocumentSignedUrl(req, res) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const { s3Key } = doc;
    if (!s3Key) {
      return res.status(400).json({ error: 'Document has no s3Key.' });
    }

    // Generate a signed URL valid for 60 seconds
    const url = await s3.getSignedUrlPromise('getObject', {
      Bucket: process.env.S3_BUCKET,
      Key: s3Key,
      Expires: 600,
    });

    return res.json({ url });
  } catch (err) {
    console.error('getDocumentSignedUrl error:', err);
    return res
      .status(500)
      .json({ error: 'Signed URL failed', details: err.message });
  }
}

/**
 * GET /api/v1/documents/:id/versions
 *  - Returns the array of version sub‐documents (versionUrl, updatedBy, timestamp)
 */
export async function getVersionHistory(req, res) {
  try {
    const { id } = req.params;
    const doc = await Document.findById(id, 'versions');
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }
    return res.json(doc.versions);
  } catch (err) {
    console.error('getVersionHistory error:', err);
    return res
      .status(500)
      .json({ error: 'Failed to load versions', details: err.message });
  }
}

/**
 * POST /api/v1/documents/:id/versions/:versionId/rollback
 *  - Finds the specified version entry inside doc.versions
 *  - Sets doc.fileUrl to that version’s versionUrl
 *  - Pushes a new version entry to record the rollback action
 */
export async function rollbackDocumentHandler(req, res) {
  try {
    const { id, versionId } = req.params;
    const doc = await Document.findById(id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Find the version sub‐doc by its _id
    const versionEntry = doc.versions.id(versionId);
    if (!versionEntry) {
      return res.status(404).json({ error: 'Version not found.' });
    }

    // 1) Update the “live” fileUrl to the old version’s URL
    doc.fileUrl = versionEntry.versionUrl;
    await doc.save();

    // 2) Push a new version entry to record that rollback occurred
    const rollbackUser = req.user?.id || 'anonymous';
    doc.versions.push({
      versionUrl: versionEntry.versionUrl,
      updatedBy: rollbackUser,
      timestamp: Date.now(),
    });
    await doc.save();

    return res.json({
      message: `Rolled back to version ${versionId}.`,
      document: doc,
    });
  } catch (err) {
    console.error('rollbackDocumentHandler error:', err);
    return res
      .status(500)
      .json({ error: 'Rollback failed', details: err.message });
  }
}

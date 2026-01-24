// src/routes/documents.js
import AWS from 'aws-sdk';
import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';

import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import {
  AuditLog,
  Document,
  Folder,
  WebhookLog,
} from '../../models/client/index.js';
import Rule from '../../models/client/Rule.js';

const router = express.Router();
const s3 = new AWS.S3();
const upload = multer({ storage: multer.memoryStorage() });

// Protect every route: must be an authenticated client
router.use(verifyJwt, requireRoles('client'));

// Utility: virus‐scan stub
async function scanBuffer(buffer) {
  // TODO: integrate ClamAV or another virus scanner
  return true;
}

// Utility: upload buffer to S3
async function uploadToS3(buffer, key, mimeType) {
  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: mimeType,
    ACL: 'private',
  };
  const { Location } = await s3.upload(params).promise();
  return Location;
}

// Utility: audit logging
function logAudit(userId, docId, action, ip) {
  return AuditLog.create({ userId, docId, action, ip });
}

// --- Routes ---

// GET upload form
router.get('/upload', async (req, res, next) => {
  try {
    const folders = await Folder.find({ ownerId: req.user._id });
    res.render('documents/upload', { folders });
  } catch (err) {
    next(err);
  }
});

// GET audit logs for a document (owner or shared)
router.get('/:docId/audit-logs', async (req, res, next) => {
  try {
    const { docId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid document ID.' });
    }
    const doc = await Document.findById(docId);
    if (!doc) return res.status(404).json({ message: 'Document not found.' });

    const isOwner = doc.ownerId.equals(req.user._id);
    const isShared = doc.sharedWith.some((s) => s.userId.equals(req.user._id));
    if (!isOwner && !isShared) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    const logs = await AuditLog.find({ docId }).sort({ timestamp: -1 }).lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

// POST upload a new document
router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    const { folder = 'Personal Docs', tags = [] } = req.body;
    const file = req.file;
    if (!(await scanBuffer(file.buffer))) throw new Error('Virus detected');

    const key = `documents/${req.user._id}/${Date.now()}_${file.originalname}`;
    const url = await uploadToS3(file.buffer, key, file.mimetype);

    const doc = await Document.create({
      ownerId: req.user._id,
      name: file.originalname,
      url,
      folder,
      tags: Array.isArray(tags) ? tags : [tags],
      type: file.mimetype,
    });

    await logAudit(req.user._id, doc._id, 'upload', req.ip);
    res.redirect(`/documents/folders/${encodeURIComponent(folder)}`);
  } catch (err) {
    next(err);
  }
});

// GET list documents in a folder
router.get('/folders/:folderName', async (req, res, next) => {
  try {
    const folderName = req.params.folderName;
    const docs = await Document.find({
      ownerId: req.user._id,
      folder: folderName,
    }).sort({ updatedAt: -1 });
    res.render('documents/list', { docs, folderName });
  } catch (err) {
    next(err);
  }
});

// GET form to upload a new version
router.get('/:docId/edit', async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.docId);
    if (!doc) return res.status(404).send('Not found');

    if (!doc.ownerId.equals(req.user._id)) {
      return res.status(403).send('Forbidden');
    }

    res.render('documents/edit', { doc });
  } catch (err) {
    next(err);
  }
});

// POST a new version of a document
router.post('/:docId/edit', upload.single('file'), async (req, res, next) => {
  try {
    const file = req.file;
    const doc = await Document.findById(req.params.docId);
    if (!doc) return res.status(404).send('Not found');
    if (!doc.ownerId.equals(req.user._id)) {
      return res.status(403).send('Forbidden');
    }

    await scanBuffer(file.buffer);
    const key = `documents/${doc._id}/versions/${Date.now()}_${file.originalname}`;
    const fileUrl = await uploadToS3(file.buffer, key, file.mimetype);

    doc.versions.push({
      editorId: req.user._id,
      changeSummary: req.body.summary || '',
      fileUrl,
    });
    doc.updatedAt = Date.now();
    await doc.save();
    await logAudit(req.user._id, doc._id, 'edit', req.ip);

    res.redirect(`/documents/folders/${encodeURIComponent(doc.folder)}`);
  } catch (err) {
    next(err);
  }
});

// GET share form
router.get('/:docId/share', async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.docId);
    if (!doc) return res.status(404).send('Not found');
    if (!doc.ownerId.equals(req.user._id)) {
      return res.status(403).send('Forbidden');
    }
    res.render('documents/share', { doc });
  } catch (err) {
    next(err);
  }
});

// POST share document with another user
router.post('/:docId/share', async (req, res, next) => {
  try {
    const { shareWithUserId, permission } = req.body;
    const doc = await Document.findById(req.params.docId);
    if (!doc) return res.status(404).send('Not found');
    if (!doc.ownerId.equals(req.user._id)) {
      return res.status(403).send('Forbidden');
    }

    doc.sharedWith.push({ userId: shareWithUserId, permission });
    await doc.save();
    await logAudit(req.user._id, doc._id, `share:${permission}`, req.ip);

    res.redirect(`/documents/folders/${encodeURIComponent(doc.folder)}`);
  } catch (err) {
    next(err);
  }
});

// GET a short-lived signed URL for viewing/downloading
router.get('/:docId/view-url', async (req, res, next) => {
  try {
    const { docId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid document ID.' });
    }
    const doc = await Document.findById(docId);
    if (!doc) return res.status(404).json({ message: 'Not found' });

    const isOwner = doc.ownerId.equals(req.user._id);
    const isShared = doc.sharedWith.some((s) => s.userId.equals(req.user._id));
    if (!isOwner && !isShared) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const urlObj = new URL(doc.url);
    const Key = urlObj.pathname.slice(1);
    const signedUrl = s3.getSignedUrl('getObject', {
      Bucket: process.env.S3_BUCKET,
      Key,
      Expires: 300,
    });
    res.json({ url: signedUrl });
  } catch (err) {
    next(err);
  }
});

// POST ingest via email webhook
router.post('/webhook/email', async (req, res, next) => {
  const { attachments = [], from } = req.body;
  try {
    // Only the owner can set up email ingestion rules,
    // but ingestion itself runs under service account—skip auth
    const emailRules = await Rule.find({
      ownerId: req.user._id,
      sourceType: 'email',
    });
    let targetFolder = 'Inbox';
    for (const rule of emailRules) {
      if (from.includes(rule.condition)) {
        targetFolder = rule.folder;
        break;
      }
    }

    const logs = [];
    for (const att of attachments) {
      const { filename, content, mimeType } = att;
      await scanBuffer(content);
      const key = `webhook/email/${req.user._id}/${Date.now()}_${filename}`;
      const url = await uploadToS3(content, key, mimeType);

      const doc = await Document.create({
        ownerId: req.user._id,
        name: filename,
        url,
        folder: targetFolder,
        type: mimeType,
      });
      await WebhookLog.create({
        type: 'email',
        sender: from,
        fileName: filename,
        folder: targetFolder,
        status: 'success',
      });

      req.io.emit('document:ingest', {
        docId: doc._id.toString(),
        filename,
        folder: targetFolder,
        ownerId: req.user._id,
      });
      logs.push({ filename, folder: targetFolder });
    }
    res.json({ processed: logs });
  } catch (err) {
    next(err);
  }
});

// POST ingest via Wha
export default router;

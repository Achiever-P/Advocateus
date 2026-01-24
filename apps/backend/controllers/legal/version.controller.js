import { uploadToS3 } from '../middlewares/uploadS3.js';
import Document from '../models/Document.js';
import DocumentVersion from '../models/DocumentVersion.js';

export const updateDocumentHandler = async (req, res) => {
  const { docId } = req.params;
  const userId = req.user.id; // assuming you have auth
  const changeNote = req.body.changeSummary;

  // 1️⃣ Fetch current live doc
  const doc = await Document.findById(docId);
  if (!doc) return res.status(404).send('Not found');

  // 2️⃣ Download the current S3 file (or just reference its key)
  const oldKey = doc.s3Key;

  // 3️⃣ Create a new version entry
  const lastVersion = await DocumentVersion.find({ documentId: docId })
    .sort({ versionNumber: -1 })
    .limit(1);
  const nextVersion = (lastVersion[0]?.versionNumber || 0) + 1;

  await DocumentVersion.create({
    documentId: docId,
    s3Key: oldKey,
    versionNumber: nextVersion,
    savedBy: userId,
    changeSummary: changeNote,
    // savedAt auto-populates
  });

  // 4️⃣ Now process the new upload/update from req.file
  // e.g., you accept a new file buffer in req.file
  const newKey = await uploadToS3(req.file.buffer, req.file.originalname);

  // 5️⃣ Overwrite the live pointer
  doc.s3Key = newKey;
  doc.updatedAt = Date.now();
  await doc.save();

  res.json({ message: 'Document updated and versioned.' });
};

export async function getVersionHistory(req, res) {
  try {
    const doc = await Document.findById(req.params.id, 'versions');
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    return res.json(doc.versions);
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ error: 'Failed to load versions', details: err.message });
  }
}

export const rollbackDocumentHandler = async (req, res) => {
  const { docId, version } = req.params;
  const ver = await DocumentVersion.findOne({
    documentId: docId,
    versionNumber: version,
  });
  if (!ver) return res.status(404).json({ error: 'Version not found' });

  // 1️⃣ Push the old S3 object to live
  const doc = await Document.findById(docId);
  doc.s3Key = ver.s3Key;
  doc.updatedAt = Date.now();
  await doc.save();

  // 2️⃣ Log a new version entry for traceability
  await DocumentVersion.create({
    documentId: docId,
    s3Key: ver.s3Key,
    versionNumber: ver.versionNumber + 0.1, // e.g. “rolled back from v5” as v5.1
    savedBy: req.user.id, // assuming you have req.user
    changeSummary: `Rolled back to version ${version}`,
  });

  return res.json({ message: `Rolled back to version ${version}` });
};

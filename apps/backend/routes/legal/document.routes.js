// routes/legal/clientDocuments.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import csrf from 'csurf';
import fs from 'fs';

const router = express.Router();
const csrfProtection = csrf({ cookie: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = `uploads/client-docs/${req.params.id}`;
    fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${timestamp}_${safeName}`);
  },
});
const upload = multer({ storage });

// Upload Document Route
router.post(
  '/:id/upload',
  csrfProtection,
  upload.single('document'),
  (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const filePath = `/uploads/client-docs/${req.params.id}/${req.file.filename}`;
    res.status(200).json({ path: filePath });
  }
);

// Download Document Route
router.get('/:id/download', (req, res) => {
  const filePath = decodeURIComponent(req.query.filePath);
  const absolutePath = path.join(process.cwd(), filePath);
  if (!fs.existsSync(absolutePath)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.download(absolutePath);
});

// Delete Document Route
router.delete('/:id/delete', csrfProtection, (req, res) => {
  const filePath = req.body.path;
  if (!filePath) return res.status(400).json({ error: 'Missing file path' });
  const absolutePath = path.join(process.cwd(), filePath);
  if (!fs.existsSync(absolutePath)) {
    return res.status(404).json({ error: 'File not found' });
  }
  fs.unlinkSync(absolutePath);
  res.status(200).json({ success: true });
});

export default router;

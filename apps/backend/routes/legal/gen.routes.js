// routes/gen.routes.js

import express from 'express';
import multer from 'multer';
import path from 'path';
import { generateDocumentHandler } from '../../controllers/legal/gen.controller.js';
import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// In‐memory storage (no temp files on disk)
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.docx') cb(null, true);
    else cb(new Error('Only .docx templates are allowed'));
  },
});

// Expect a single file under field name "template"
// The JSON merge data stays in req.body.data
router.post(
  '/',
  verifyJwt,
  upload.single('template'),
  generateDocumentHandler,
  // Multer error handler
  (err, req, res, next) => {
    if (err instanceof multer.MulterError || err.message) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
);

export default router;

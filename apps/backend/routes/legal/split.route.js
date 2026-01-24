// src/routes/split.route.js
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { splitPDFHandler } from '../../controllers/legal/split.controller.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Created uploads directory:', uploadsDir);
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${timestamp}${ext}`);
  },
});

// File filter: only PDF
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type: ${file.mimetype}. Only PDF files are allowed.`
      )
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
});

// Multer error handler
const handleMulterError = (err, req, res, next) => {
  if (
    err instanceof multer.MulterError ||
    err.message.includes('Invalid file type')
  ) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
};

// Route: split PDF (legal only)
router.post(
  '/',
  verifyJwt,
  requireRoles('lawyer', 'employee', 'admin', 'firm'),
  upload.single('file'),
  handleMulterError,
  splitPDFHandler
);

export default router;

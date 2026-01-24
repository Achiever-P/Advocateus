// src/routes/convert.route.js
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { convertToPDF } from '../../controllers/legal/convert.controller.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// 1. Ensure uploads folder exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 2. Multer config: disk storage + 10MB limit + file filter
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${timestamp}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error('Invalid file type. Only .docx, .pptx, and .xlsx are allowed.')
    );
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter,
});

// 3. Multer error handler
const handleMulterError = (err, req, res, next) => {
  if (
    err instanceof multer.MulterError ||
    err.message.includes('Invalid file type')
  ) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
};

// 4. Protect & mount route
router.post(
  '/',
  verifyJwt, // must be authenticated
  requireRoles('lawyer', 'employee', 'admin', 'firm'), // only internal/legal roles
  upload.single('file'),
  handleMulterError,
  convertToPDF
);

export default router;

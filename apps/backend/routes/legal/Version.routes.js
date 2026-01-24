// src/routes/version.routes.js
import express from 'express';
import multer from 'multer';
import {
  addVersion,
  getVersionHistory,
  rollbackDocumentHandler,
} from '../../controllers/document.controller.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

// use disk storage so you get req.file.path
const upload = multer({ dest: 'uploads/' });
const router = express.Router();

// Protect all versioning routes: only Lawyers, Employees & Admins
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// 1️⃣ Upload a new version
//    POST /api/v1/document/:id/version
router.post('/:id/version', upload.single('file'), addVersion);

// 2️⃣ List all versions
//    GET /api/v1/document/:id/versions
router.get('/:id/versions', getVersionHistory);

// 3️⃣ Roll back to a specific version
//    POST /api/v1/document/:id/rollback/:versionId
router.post('/:id/rollback/:versionId', rollbackDocumentHandler);

export default router;

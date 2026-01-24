// src/routes/attachmentRoutes.js
import express from 'express';
import { saveAttachment } from '../../controllers/legal/attachmentController.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// Protect all attachment routes: only lawyer, employee, and admin
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// POST /api/v1/attachments/pending/:id/save
router.post('/pending/:id/save', saveAttachment);

export default router;

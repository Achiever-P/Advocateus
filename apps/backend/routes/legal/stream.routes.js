// src/routes/stream.routes.js
import express from 'express';
import { getStreamToken } from '../../controllers/legal/streamController.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// GET /api/v1/stream/token
// Only legal staff (lawyer, employee, admin) can obtain a stream token
router.get(
  '/token',
  verifyJwt,
  requireRoles('lawyer', 'employee', 'admin'),
  getStreamToken
);

export default router;

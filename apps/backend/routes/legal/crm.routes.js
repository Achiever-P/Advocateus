// src/routes/crmRoutes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import {
  getClientCRMInfo,
  syncChatToCRM,
} from '../controllers/crmController.js';

const router = express.Router();

// Protect all CRM routes: only lawyer, employee, and admin
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// POST /api/crm/sync-chat
router.post('/sync-chat', syncChatToCRM);

// GET /api/crm/client/:clientId
router.get('/client/:clientId', getClientCRMInfo);

export default router;

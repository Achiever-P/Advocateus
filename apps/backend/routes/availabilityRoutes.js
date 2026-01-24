// src/routes/availabilityRoutes.js
import express from 'express';
import {
  getAvailability,
  setAvailability,
} from '../controllers/legal/availabilityController.js';
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// all availability endpoints require a valid JWT
router.use(verifyJwt);

/**
 * GET /api/v1/availability/:lawyerId
 * • Clients, Lawyers & Admins can fetch availability
 */
router.get(
  '/:lawyerId',
  requireRoles('client', 'lawyer', 'admin', 'employee'),
  getAvailability
);

/**
 * POST /api/availability/lawyer
 * • Only Lawyers & Admins can set availability
 */
router.post(
  '/lawyer',
  requireRoles('lawyer', 'admin', 'employee'),
  setAvailability
);

export default router;

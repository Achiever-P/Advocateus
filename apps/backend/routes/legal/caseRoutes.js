// src/routes/caseRoutes.js
import express from 'express';
import {
  createOrUpdateCase,
  getCaseByNumber,
  listCases,
} from '../../controllers/legal/caseController.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// All case routes require authentication
router.use(verifyJwt);

// LIST all cases (attorneys & admins)
// GET /api/v1/cases
router.get(
  '/',
  requireRoles('lawyer', 'admin', 'firm', 'client', 'employee'),
  listCases
);

// CREATE or upsert a case (attorneys & admins)
// POST /api/v1/cases
router.post(
  '/',
  requireRoles('lawyer', 'admin', 'firm', 'client', 'employee'),
  createOrUpdateCase
);

// FETCH a single case by caseNumber (attorneys & admins)
// GET /api/v1/cases/:caseNumber
router.get(
  '/:caseNumber',
  requireRoles('lawyer', 'admin', 'firm', 'client', 'employee'),
  getCaseByNumber
);

export default router;

import express from 'express';
import {
  createClient,
  deleteClient,
  fixClientUserIds,
  getClientById,
  getClients,
  updateClient,
} from '../../controllers/legal/clientController.js';

import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// ✅ Apply JWT verification to all client routes
router.use(verifyJwt);

router.post(
  '/',
  requireRoles('lawyer', 'admin', 'firm', 'employee'),
  createClient
);
router.get(
  '/',
  requireRoles('lawyer', 'admin', 'firm', 'client', 'employee'),
  getClients
); // Allow clients to access
router.get(
  '/:id',
  requireRoles('lawyer', 'admin', 'firm', 'employee'),
  getClientById
);
router.put(
  '/:id',
  requireRoles('lawyer', 'admin', 'firm', 'employee'),
  updateClient
);
router.delete(
  '/:id',
  requireRoles('lawyer', 'admin', 'firm', 'employee'),
  deleteClient
);
router.post(
  '/fix-userids',
  requireRoles('admin', 'firm', 'employee'),
  fixClientUserIds
); // Utility route to fix existing clients

export default router;

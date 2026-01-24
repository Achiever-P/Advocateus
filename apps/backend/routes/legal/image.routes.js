// src/routes/image.routes.js
import { Router } from 'express';
import {
  getImageByCategory,
  getImageById,
  getImageByTitle,
} from '../../controllers/legal/image.controller.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const router = Router();

// Protect all image‐fetch routes: must be authenticated + internal role
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// GET /api/v1/image/getImageByTitle?title=…
router.get('/getImageByTitle', getImageByTitle);

// GET /api/v1/image/getImageById/:id
router.get('/getImageById/:id', getImageById);

// GET /api/v1/image/getImageByCategory?cat=…
router.get('/getImageByCategory', getImageByCategory);

export default router;

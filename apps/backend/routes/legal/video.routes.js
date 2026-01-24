// src/routes/video.routes.js
import { Router } from 'express';
import { getVideoByTitle } from '../../controllers/legal/video.controller.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';

const router = Router();

// Protect video routes: only internal legal roles
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// GET /api/v1/videos/getVideoByTitle?title=...
router.get('/getVideoByTitle', getVideoByTitle);

export default router;

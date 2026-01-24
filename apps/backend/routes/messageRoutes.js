// src/routes/message.routes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import { getMessages, sendMessage } from '../controllers/messageController.js';

const router = express.Router();

// All message routes require a valid JWT
router.use(verifyJwt);

// Only these roles can send or read messages
const allowed = ['client', 'lawyer', 'employee', 'admin'];

router.post('/send', requireRoles(...allowed), sendMessage);

router.get('/:sender/:receiver', requireRoles(...allowed), getMessages);

export default router;

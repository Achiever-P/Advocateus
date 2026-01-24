// routes/messageRoutes.js
import express from 'express';
import {
  sendMessage,
  getMessages,
} from '../../controllers/legal/messageController.js';

const router = express.Router();

// POST: Send a new message
router.post('/send', sendMessage);

// GET: Get messages between two users
router.get('/:sender/:receiver', getMessages);

export default router;

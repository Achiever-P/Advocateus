// src/routes/whatsapp.routes.js
import express from 'express';
import { handleWhatsAppWebhook } from '../controllers/legal/whatsappController.js';

const router = express.Router();

// Public endpoint for Twilio WhatsApp webhook
// POST /api/whatsapp/webhook
router.post('/webhook/whatsapp', handleWhatsAppWebhook);

export default router;

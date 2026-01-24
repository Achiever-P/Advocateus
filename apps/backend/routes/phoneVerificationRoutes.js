import express from 'express';
const router = express.Router();
import phoneVerificationController from '../controllers/phoneVerificationController.js';

// Send verification code
router.post(
  '/send-verification-code',
  phoneVerificationController.sendVerificationCode
);

// Verify code
router.post('/verify-code', phoneVerificationController.verifyCode);

export default router;

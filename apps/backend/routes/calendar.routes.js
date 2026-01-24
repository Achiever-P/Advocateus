import express from 'express';
import {
  generateAuthURL,
  handleCallback,
} from '../controllers/calendar.controller.js';

const router = express.Router();

router.get('/google/auth', generateAuthURL);
router.get('/google/callback', handleCallback);

export default router;

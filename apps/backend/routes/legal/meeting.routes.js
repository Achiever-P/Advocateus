// src/routes/meeting.routes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import { generateGoogleMeetLink } from '../../services/legal/googleMeetService.js';

import { generateZoomLink } from '../../Services/legal/zoomService.js';

const router = express.Router();

// Protect all meeting routes: only lawyers, employees, and admins
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// POST /api/v1/meeting/zoom
router.post('/zoom', async (req, res) => {
  const { topic, startTime, duration } = req.body;
  try {
    const link = await generateZoomLink(topic, startTime, duration);
    res.json({ zoomLink: link });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate Zoom link' });
  }
});

// POST /api/v1/meeting/google-meet
router.post('/google-meet', async (req, res) => {
  try {
    const link = await generateGoogleMeetLink(
      req.body.eventData,
      req.user.calendar_credentials
    );
    res.json({ googleMeetLink: link });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate Google Meet link' });
  }
});

export default router;

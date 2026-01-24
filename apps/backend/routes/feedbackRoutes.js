import express from 'express';
import path from 'path';
import { sendEmail } from '../services/emailService.js';
import upload from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/test', (req, res) => {
  res.json({ ok: true, message: 'Feedback route is working' });
});

router.post('/request', upload.single('screenshot'), async (req, res) => {
  try {
    const { name, url, feedback } = req.body;

    if (!name || !url || !feedback) {
      return res.status(400).json({ error: 'name, url and feedback are required' });
    }

    const supportEmail = process.env.EMAIL_TO || process.env.EMAIL_USER || process.env.GMAIL_USER;
    if (!supportEmail) {
      return res.status(500).json({ error: 'Email not configured' });
    }

    let inlineImageHtml = '';
    let attachments = null;
    if (req.file) {
      const cid = 'feedback-screenshot@advocateus';
      inlineImageHtml = `
        <div style="margin-top: 12px;">
          <p><strong>Screenshot:</strong></p>
          <img src="cid:${cid}" alt="Feedback screenshot" style="max-width: 100%; border: 1px solid #e5e7eb; border-radius: 6px;" />
        </div>
      `;
      attachments = [
        {
          filename: req.file.originalname || req.file.filename,
          path: path.join(process.cwd(), 'uploads', req.file.filename),
          contentType: req.file.mimetype,
          cid
        }
      ];
    }

    const subject = `Feedback: ${name}`;
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">New Feedback Received</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>URL:</strong> ${url}</p>
        <p><strong>Feedback:</strong></p>
        <p style="white-space: pre-wrap;">${feedback}</p>
        ${inlineImageHtml}
        <p style="color:#6b7280; font-size:12px; margin-top:20px;">Submitted at: ${new Date().toISOString()}</p>
      </div>
    `;

    await sendEmail(supportEmail, subject, htmlBody, null, null, attachments);

    res.status(200).json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    console.error('Feedback submit error:', err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

export default router;



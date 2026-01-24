// src/routes/shareableLinks.js
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import { Document } from '../../models/client/index.js';
import ShareLink from '../../models/client/ShareLink.js';

const router = express.Router();

// Helper to generate a URL-safe token
function genToken() {
  return crypto.randomBytes(16).toString('hex');
}

// 1️⃣ Create a shareable link
// POST /api/documents/:docId/shareable-link
//   body { expiresIn: number (hours), password?: string }
router.post(
  '/documents/:docId/shareable-link',
  verifyJwt,
  requireRoles('client'),
  async (req, res, next) => {
    try {
      const { docId } = req.params;
      const { expiresIn = 24, password } = req.body;

      // verify doc exists and user owns it
      const doc = await Document.findById(docId);
      if (!doc || !doc.ownerId.equals(req.user._id)) {
        return res
          .status(404)
          .json({ message: 'Document not found or unauthorized.' });
      }

      // create link
      const token = genToken();
      const expiresAt = new Date(Date.now() + expiresIn * 3600_000);
      let passwordHash;
      if (password) {
        passwordHash = await bcrypt.hash(password, 10);
      }

      const link = await ShareLink.create({
        docId,
        token,
        passwordHash,
        expiresAt,
      });
      const shareUrl = `${process.env.FRONTEND_URL || ''}/shared/${token}`;
      return res.status(201).json({ shareUrl, expiresAt });
    } catch (err) {
      next(err);
    }
  }
);

// 2️⃣ Access via shareable link (public)
// GET /shared/:token
router.get('/shared/:token', async (req, res, next) => {
  try {
    const { token } = req.params;
    const link = await ShareLink.findOne({ token });
    if (!link) return res.status(404).send('Link not found.');
    if (Date.now() > link.expiresAt) {
      return res.status(410).send('Link has expired.');
    }
    const ok = await link.checkPassword(req.query.pwd || '');
    if (!ok) return res.status(401).send('Invalid password.');

    const doc = await Document.findById(link.docId);
    if (!doc) return res.status(404).send('Document not found.');

    // Redirect to the file URL
    return res.redirect(doc.url);
  } catch (err) {
    next(err);
  }
});

export default router;

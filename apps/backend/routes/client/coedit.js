// src/routes/coedit.js
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import { Document } from '../../models/client/index.js';

const router = express.Router();
const { ObjectId } = mongoose.Types;

// Apply JWT auth to every coedit route
router.use(verifyJwt);

/**
 * GET /api/documents/:docId/coedit-url
 * Returns an OnlyOffice editor iframe URL for co-editing
 */
router.get('/:docId/coedit-url', async (req, res, next) => {
  try {
    const { docId } = req.params;
    if (!ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid document ID.' });
    }

    const doc = await Document.findById(docId);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Check ownership or explicit edit share
    const isOwner = doc.ownerId.equals(req.user._id);
    const canEdit = doc.sharedWith.some(
      (s) => s.userId.equals(req.user._id) && s.permission === 'edit'
    );
    if (!isOwner && !canEdit) {
      return res.status(403).json({ message: 'Forbidden: no edit access' });
    }

    // Sign OnlyOffice JWT
    const payload = {
      docKey: doc._id.toString(),
      user: { id: req.user._id.toString(), name: req.user.name },
      permissions: { edit: true },
    };
    const token = jwt.sign(payload, process.env.ONLYOFFICE_JWT_SECRET, {
      expiresIn: '1h',
    });

    // Build iframe URL
    const docUrl = doc.url; // publicly accessible or signed elsewhere
    const editorConfig = new URLSearchParams({
      token,
      fileUrl: docUrl,
      userId: req.user._id.toString(),
      lang: 'en',
      customization: JSON.stringify({
        mode: 'edit',
        user: { id: req.user._id.toString(), name: req.user.name },
      }),
    });
    const coeditUrl = `${process.env.ONLYOFFICE_SERVER_URL}/web-apps/apps/api/documents/editor?${editorConfig}`;

    return res.json({ coeditUrl });
  } catch (err) {
    return next(err);
  }
});

export default router;

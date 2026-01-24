// src/routes/folders.js
import express from 'express';
import mongoose from 'mongoose';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import { AuditLog, Folder } from '../../models/client/index.js';

const router = express.Router();
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Apply authentication & client-only guard to all folder routes:
router.use(verifyJwt, requireRoles('client'));

// helper to log folder operations
async function logFolderAudit(userId, folderId, action, ip) {
  await AuditLog.create({
    docId: folderId, // re-use docId field for folder operations
    userId,
    action: `folder:${action}`,
    ip,
  });
}

// GET all folders for current user
// GET /api/folders
router.get('/', async (req, res, next) => {
  try {
    const folders = await Folder.find({ ownerId: req.user.id }).sort({
      createdAt: 1,
    });
    res.json(folders);
  } catch (err) {
    next(err);
  }
});

// POST create a new folder
// POST /api/folders
// body: { name: string, parentId?: string }
router.post('/', async (req, res, next) => {
  try {
    const { name, parentId = null } = req.body;
    if (parentId && !isValidObjectId(parentId)) {
      return res.status(400).json({ message: 'Invalid parentId' });
    }
    const folder = await Folder.create({
      ownerId: req.user.id,
      name,
      parentId,
    });
    await logFolderAudit(req.user.id, folder._id, 'create', req.ip);
    res.status(201).json(folder);
  } catch (err) {
    next(err);
  }
});

// PATCH rename or move a folder
// PATCH /api/folders/:folderId
// body: { name?: string, parentId?: string|null }
router.patch('/:folderId', async (req, res, next) => {
  try {
    const { folderId } = req.params;
    if (!isValidObjectId(folderId)) {
      return res.status(400).json({ message: 'Invalid folderId' });
    }
    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.hasOwnProperty('parentId')) {
      const pid = req.body.parentId;
      if (pid !== null && !isValidObjectId(pid)) {
        return res.status(400).json({ message: 'Invalid parentId' });
      }
      updates.parentId = pid;
    }
    const folder = await Folder.findOneAndUpdate(
      { _id: folderId, ownerId: req.user.id },
      updates,
      { new: true }
    );
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    await logFolderAudit(req.user.id, folder._id, 'update', req.ip);
    res.json(folder);
  } catch (err) {
    next(err);
  }
});

// DELETE a folder (and optionally its subfolders?)
// DELETE /api/folders/:folderId
router.delete('/:folderId', async (req, res, next) => {
  try {
    const { folderId } = req.params;
    if (!isValidObjectId(folderId)) {
      return res.status(400).json({ message: 'Invalid folderId' });
    }
    const folder = await Folder.findOneAndDelete({
      _id: folderId,
      ownerId: req.user.id,
    });
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    await logFolderAudit(req.user.id, folder._id, 'delete', req.ip);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;

import express from 'express';
import mongoose from 'mongoose';
import Rule from '../../models/client/Rule.js';

const router = express.Router();
const { ObjectId } = mongoose.Types;

// GET /api/rules
router.get('/', async (req, res, next) => {
  try {
    const rules = await Rule.find({ ownerId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(rules);
  } catch (err) {
    next(err);
  }
});

// POST /api/rules
// body: { sourceType: 'email'|'whatsapp', condition: string, folder: string }
router.post('/', async (req, res, next) => {
  try {
    const { sourceType, condition, folder } = req.body;
    if (!['email', 'whatsapp'].includes(sourceType)) {
      return res.status(400).json({ message: 'Invalid sourceType.' });
    }
    const rule = await Rule.create({
      ownerId: req.user.id,
      sourceType,
      condition,
      folder,
    });
    res.status(201).json(rule);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/rules/:id
// body: { condition?: string, folder?: string }
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id))
      return res.status(400).json({ message: 'Invalid rule ID.' });
    const update = {};
    if (req.body.condition) update.condition = req.body.condition;
    if (req.body.folder) update.folder = req.body.folder;
    const rule = await Rule.findOneAndUpdate(
      { _id: id, ownerId: req.user.id },
      update,
      { new: true }
    );
    if (!rule) return res.status(404).json({ message: 'Rule not found.' });
    res.json(rule);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/rules/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id))
      return res.status(400).json({ message: 'Invalid rule ID.' });
    const result = await Rule.deleteOne({ _id: id, ownerId: req.user.id });
    if (!result.deletedCount)
      return res.status(404).json({ message: 'Rule not found.' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;

// Integration in webhook intake (e.g., in routes/documents.js)

// inside your /webhook/email handler:

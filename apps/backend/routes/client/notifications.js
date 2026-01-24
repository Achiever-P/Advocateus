import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import ClientNotification from '../../models/legal/ClientNotification.js';

const router = express.Router();

// Get all notifications for the logged-in client
router.get('/', verifyJwt, requireRoles('client'), async (req, res) => {
  try {
    const notifications = await ClientNotification.find({
      client: req.user._id,
    })
      .populate('appointmentRequest')
      .sort({ createdAt: -1 })
      .limit(50); // Limit to last 50 notifications

    res.json(notifications);
  } catch (err) {
    console.error('Error fetching client notifications:', err);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark a notification as read
router.patch(
  '/:id/read',
  verifyJwt,
  requireRoles('client'),
  async (req, res) => {
    try {
      const notification = await ClientNotification.findOneAndUpdate(
        { _id: req.params.id, client: req.user._id },
        { read: true },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      res.json(notification);
    } catch (err) {
      console.error('Error marking notification as read:', err);
      res.status(500).json({ error: 'Failed to update notification' });
    }
  }
);

// Mark all notifications as read
router.patch(
  '/mark-all-read',
  verifyJwt,
  requireRoles('client'),
  async (req, res) => {
    try {
      await ClientNotification.updateMany(
        { client: req.user._id, read: false },
        { read: true }
      );

      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      res.status(500).json({ error: 'Failed to update notifications' });
    }
  }
);

// Get unread count
router.get(
  '/unread-count',
  verifyJwt,
  requireRoles('client'),
  async (req, res) => {
    try {
      const count = await ClientNotification.countDocuments({
        client: req.user._id,
        read: false,
      });

      res.json({ count });
    } catch (err) {
      console.error('Error getting unread count:', err);
      res.status(500).json({ error: 'Failed to get unread count' });
    }
  }
);

export default router;

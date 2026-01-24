// src/routes/lawyer.js
import express from 'express';
import { io } from '../../app.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import Appointment from '../../models/Appointment.js';
import Notification from '../../models/legal/Notification.js';
import Payments from '../../models/legal/Payment.js';
import LawyerTask from '../../models/legal/Task.js';
import User from '../../models/user.js';
import Employee from '../../models/user/Employee.js'; // Ensure this import is at the top
import Lawyer from '../../models/user/Lawyer.js'; // <-- Add this import
import onlineLawyers from '../../utils/legal/onlineLawyers.js'; // adjust path as needed

const router = express.Router();

// Allow all authenticated users to access the list of lawyers and law firms
router.use(verifyJwt);

// — List all lawyers and law firms —
// GET /api/v1/lawyers
router.get('/', async (req, res) => {
  const lawyersAndFirms = await User.find({ role: { $in: ['lawyer'] } })
    .select('-password -refreshToken')
    .lean();

  // Use real online status for lawyers and employees
  const withAvailability = lawyersAndFirms.map((user) => ({
    ...user,

    isOnline: (user.role === 'lawyer' || user.role === 'employee') ? onlineLawyers.has(user._id.toString()) : undefined,
    // Ensure professional details are included
    consultationFee: user.consultationFee,
    location: user.location,
    availability: user.availability,
    specialization: user.specialization,
    language: user.language,
    bio: user.bio,
    testimonials: user.testimonials

  }));

  res.json(withAvailability);
});

// — Get single lawyer —
// GET /api/v1/lawyers/:id
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select(
    '-password -refreshToken'
  );
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

// — Tasks —
// POST create a task for a lawyer (admin only)
router.post('/:id/tasks', requireRoles('admin', 'firm'), async (req, res) => {
  const task = new LawyerTask({ lawyerId: req.params.id, ...req.body });
  await task.save();
  res.status(201).json(task);
});

// GET tasks for a lawyer (lawyer, employee, admin)
router.get('/:id/tasks', async (req, res) => {
  const tasks = await LawyerTask.find({ lawyerId: req.params.id });
  res.json(tasks);
});

// PATCH update a task's status
router.patch('/:lawyerId/tasks/:taskId', async (req, res) => {
  const { lawyerId, taskId } = req.params;
  const { completed } = req.body;
  const status = completed ? 'completed' : 'pending';
  const task = await LawyerTask.findOneAndUpdate(
    { _id: taskId, lawyerId },
    { status },
    { new: true }
  );
  if (!task)
    return res.status(404).json({ success: false, message: 'Task not found' });
  res.json({ success: true, task });
});

// — Notifications —
// POST create notification (admin only)
router.post(
  '/:id/notifications',
  requireRoles('admin', 'firm'),
  async (req, res) => {
    const notification = new Notification({
      lawyerId: req.params.id,
      ...req.body,
    });
    await notification.save();
    // Emit real-time update to the lawyer's room
    io.to(`lawyer_${notification.lawyerId}`).emit(
      'newInviteNotification',
      notification
    );
    res.status(201).json(notification);
  }
);

router.post(
  '/:id/appointments',
  verifyJwt,
  requireRoles('client'),
  async (req, res) => {
    try {
      const { date, reason } = req.body;

      const appointment = new Appointment({
        clientId: req.user._id,
        lawyerId: req.params.id,
        date,
        reason,
      });

      await appointment.save();
      res.status(201).json({ success: true, appointment });
    } catch (err) {
      console.error(err);
      res
        .status(500)
        .json({ success: false, message: 'Failed to book appointment' });
    }
  }
);

// GET notifications for a lawyer (lawyer, employee, admin)
router.get('/:id/notifications', async (req, res) => {
  const list = await Notification.find({ lawyerId: req.params.id });
  res.json(list);
});

// GET only invite notifications for a lawyer
router.get('/:id/invite-notifications', async (req, res) => {
  const invites = await Notification.find({
    lawyerId: req.params.id,
    type: 'invite',
  });
  res.json(invites);
});

// POST respond to an invite notification (accept/reject)
router.post('/notifications/:notificationId/respond', async (req, res) => {
  // Debug CSRF values
  console.log('CSRF header:', req.headers['x-csrf-token']);
  console.log('CSRF cookie:', req.cookies._csrf);
  const { notificationId } = req.params;
  const { response } = req.body; // 'accepted' or 'rejected'
  if (!['accepted', 'rejected'].includes(response)) {
    return res.status(400).json({ error: 'Invalid response' });
  }

  // Update the notification status
  const notification = await Notification.findByIdAndUpdate(
    notificationId,
    { status: response },
    { new: true }
  );
  if (!notification)
    return res.status(404).json({ error: 'Notification not found' });

  // Emit real-time update to the lawyer's room
  io.to(`lawyer_${notification.lawyerId}`).emit(
    'newInviteNotification',
    notification
  );

  // Debug logging
  console.log('--- INVITE ACCEPT DEBUG ---');
  console.log('Notification:', notification);
  console.log('Notification.lawyerId:', notification.lawyerId);
  console.log('Notification.firmId:', notification.firmId);

  // If accepted, update lawyer's role and firmId, preserving all fields
  if (response === 'accepted') {
    try {
      // Use Lawyer model to fetch all fields
      const user = await Lawyer.findById(notification.lawyerId).select(
        '+password'
      );
      if (user) {
        const userData = user.toObject();
        console.log('Lawyer userData before conversion:', userData); // Debug log
        delete userData._id;
        userData.role = 'employee';
        userData.firmId = notification.firmId;
        await User.deleteOne({ _id: notification.lawyerId });
        // Use new Employee({...}).save() to ensure all fields are saved
        const employeeDoc = new Employee({
          _id: notification.lawyerId,
          ...userData,
        });
        await employeeDoc.save({ validateBeforeSave: false });
        const updatedUser = await Employee.findById(notification.lawyerId);
        console.log('Employee after save:', updatedUser);
      } else {
        console.log('User not found for role change.');
      }
    } catch (err) {
      console.error('Error during lawyer-to-employee conversion:', err);
      return res.status(500).json({
        error: 'Failed to convert lawyer to employee',
        details: err.message,
      });
    }
    // Notify the firm
    const acceptedNotif = await Notification.create({
      firmId: notification.firmId,
      lawyerId: notification.lawyerId, // <-- Added
      title: 'Lawyer accepted your invite',
      message: `Lawyer has accepted your invitation.`,
      type: 'employee-accepted',
      status: 'info',
      sentAt: new Date(),
    });
    // Emit real-time update for acceptance
    io.to(`lawyer_${notification.lawyerId}`).emit(
      'newInviteNotification',
      acceptedNotif
    );
  } else if (response === 'rejected') {
    // Notify the firm
    const rejectedNotif = await Notification.create({
      firmId: notification.firmId,
      lawyerId: notification.lawyerId, // <-- Added
      title: 'Lawyer declined your invite',
      message: `Lawyer has declined your invitation.`,
      type: 'employee-rejected',
      status: 'info',
      sentAt: new Date(),
    });
    // Emit real-time update for rejection
    io.to(`lawyer_${notification.lawyerId}`).emit(
      'newInviteNotification',
      rejectedNotif
    );
  }

  res.json(notification);
});

// — Payments —
// POST record a payment for lawyer (admin only)
router.post(
  '/:id/payments',
  requireRoles('admin', 'firm'),
  async (req, res) => {
    const payment = new Payments({ lawyerId: req.params.id, ...req.body });
    await payment.save();
    res.status(201).json(payment);
  }
);

// GET payments for a lawyer (lawyer, employee, admin)
router.get('/:id/payments', async (req, res) => {
  const list = await Payments.find({ lawyerId: req.params.id });
  res.json(list);
});

export default router;

// routes/timeRoutes.js
import express from 'express';
import WorkTime from '../../models/legal/WorkTime.js';
import LeaveRequest from '../../models/legal/LeaveRequest.js';
import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyJwt);

// Clock-in
router.post('/clock-in', async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    // Check if already clocked in
    const existingEntry = await WorkTime.findOne({
      employeeId,
      clockOut: null,
    });
    if (existingEntry) {
      return res
        .status(400)
        .json({ message: 'Already clocked in. Please clock out first.' });
    }

    const today = new Date();
    const newEntry = new WorkTime({ employeeId, clockIn: today });
    await newEntry.save();
    res
      .status(200)
      .json({ message: 'Clocked in successfully', entry: newEntry });
  } catch (error) {
    console.error('[CLOCK-IN ERROR]', error);
    res.status(500).json({ message: 'Failed to clock in' });
  }
});

// Clock-out
router.post('/clock-out', async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    const entry = await WorkTime.findOne({ employeeId, clockOut: null }).sort({
      clockIn: -1,
    });
    if (!entry) {
      return res.status(400).json({ message: 'No active clock-in found' });
    }

    entry.clockOut = new Date();
    await entry.save();
    res.status(200).json({ message: 'Clocked out successfully', entry });
  } catch (error) {
    console.error('[CLOCK-OUT ERROR]', error);
    res.status(500).json({ message: 'Failed to clock out' });
  }
});

// GET clock-in status (for frontend compatibility)
router.get('/clock-status', async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    const openEntry = await WorkTime.findOne({
      employeeId,
      clockOut: null,
    }).sort({ clockIn: -1 });
    if (openEntry) {
      return res.json({
        isClockedIn: true,
        clockInTime: openEntry.clockIn,
        entryId: openEntry._id,
      });
    }
    res.json({ isClockedIn: false });
  } catch (error) {
    console.error('[CLOCK-STATUS ERROR]', error);
    res.status(500).json({ message: 'Failed to check clock-in status' });
  }
});

// GET time records for an employee
router.get('/time-records', async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    const workTimes = await WorkTime.find({ employeeId }).sort({ clockIn: -1 });
    res.status(200).json(workTimes);
  } catch (error) {
    console.error('[TIME-RECORDS ERROR]', error);
    res.status(500).json({ message: 'Failed to fetch time records' });
  }
});

// GET leave requests for an employee
router.get('/leave-requests', async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    const leaveRequests = await LeaveRequest.find({ employeeId }).sort({
      startDate: -1,
    });
    res.status(200).json(leaveRequests);
  } catch (error) {
    console.error('[LEAVE-REQUESTS ERROR]', error);
    res.status(500).json({ message: 'Failed to fetch leave requests' });
  }
});

// Submit leave request
router.post('/leave-request', async (req, res) => {
  try {
    const { employeeId, startDate, endDate, leaveType, reason } = req.body;

    if (!employeeId || !startDate || !endDate || !leaveType || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const leave = new LeaveRequest({
      employeeId,
      startDate,
      endDate,
      leaveType,
      reason,
    });
    await leave.save();
    res
      .status(200)
      .json({ message: 'Leave request submitted successfully', entry: leave });
  } catch (error) {
    console.error('[LEAVE-REQUEST ERROR]', error);
    res.status(500).json({ message: 'Failed to submit leave request' });
  }
});

// Admin: Get work time records
router.get('/admin/employee/:id/work-times', async (req, res) => {
  try {
    const employeeId = req.params.id;
    const times = await WorkTime.find({ employeeId });
    const leaves = await LeaveRequest.find({ employeeId });
    res.status(200).json({ workTimes: times, leaveRequests: leaves });
  } catch (error) {
    console.error('[ADMIN WORK-TIMES ERROR]', error);
    res.status(500).json({ message: 'Failed to fetch employee data' });
  }
});

// GET clock-in status (legacy route for backward compatibility)
router.get('/status/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const openEntry = await WorkTime.findOne({
      employeeId,
      clockOut: null,
    }).sort({ clockIn: -1 });
    if (openEntry) {
      return res.json({
        isClockedIn: true,
        clockInTime: openEntry.clockIn,
        entryId: openEntry._id,
      });
    }
    res.json({ isClockedIn: false });
  } catch (error) {
    console.error('[STATUS ERROR]', error);
    res.status(500).json({ message: 'Failed to check clock-in status' });
  }
});

export default router;

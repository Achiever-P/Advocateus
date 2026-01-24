import express from 'express';
import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import Employee from '../../models/user/Employee.js';

const router = express.Router();

// GET /api/v1/employees/by-firm/:firmId
router.get('/by-firm/:firmId', verifyJwt, async (req, res) => {
  try {
    const { firmId } = req.params;
    // Exclude the current user from the results
    const employees = await Employee.find({
      firmId,
      _id: { $ne: req.user._id },
    }).select('-password -refreshToken');
    res.status(200).json({ employees });
  } catch (err) {
    console.error('Error fetching employees by firm:', err);
    res.status(500).json({ message: 'Failed to fetch employees.' });
  }
});

export default router;

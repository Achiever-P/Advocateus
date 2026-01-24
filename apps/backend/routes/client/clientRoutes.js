import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import User from '../../models/user.js';

const router = express.Router();

// Only allow logged in users with valid roles
router.use(
  verifyJwt,
  requireRoles('employee', 'admin', 'firm', 'lawyer', 'attorney', 'client')
);

// GET /api/clients?search=term
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;

    // Always restrict to role = client
    let query = { role: { $regex: '^client$', $options: 'i' } };

    // If search is given, add OR conditions inside same query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const clients = await User.find(query)
      .select('-password -refreshToken')
      .lean();

    res.json(clients);
  } catch (err) {
    console.error('Error fetching clients:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;

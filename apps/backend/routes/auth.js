import express from 'express';

import { getProfile, updateProfile, googleLogin, googleSignup, listAllUsers, login, logout, register, facebookSignup, facebookLogin } from '../controllers/legal/authController.js';
import { requireRoles, verifyJwt } from '../middlewares/auth/auth.middleware.js';
import { upload } from '../middlewares/legal/multer.middleware.js';
import User from '../models/User.js';



const router = express.Router();

// Check if email exists
router.post('/check-email', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user) {
      return res.json({ exists: true });
    } else {
      return res.json({ exists: false });
    }
  } catch (error) {
    console.error('[CHECK EMAIL ERROR]', error);
    return res.status(500).json({ exists: false });
  }
});

// Public routes

router.post(
  '/register',
  (req, res, next) => {
    console.log('[REGISTER ROUTE] Incoming request');
    next();
  },
  upload.fields([
    { name: 'idProof', maxCount: 1 },
    { name: 'barIdFile', maxCount: 1 },
  ]),
  (req, res, next) => {
    console.log('[REGISTER ROUTE] After multer:', {
      body: req.body,
      files: req.files, // Changed from 'file' to 'files'
    });
    next();
  },
  register
);

// Add POST /api/v1/auth/signup for user registration
router.post('/signup', upload.any(), register);

// Google OAuth routes
router.post('/google', googleSignup);
router.post('/google/login', googleLogin);

// Facebook OAuth routes
router.post('/facebook', facebookSignup);
router.post('/facebook/login', facebookLogin);

// Multer error handler
router.use((err, req, res, next) => {
  if (err && err.name === 'MulterError') {
    console.error('[MULTER ERROR]', err);
    return res
      .status(400)
      .json({ error: 'File upload error', details: err.message });
  }
  next(err);
});

router.post('/login', login);

// Protected routes (require authentication)
router.get('/profile', verifyJwt, getProfile);
router.patch('/me', verifyJwt, updateProfile);
router.post('/logout', verifyJwt, logout);

// Role-based routes
router.get('/admin-dashboard', verifyJwt, requireRoles('admin'), (req, res) => {
  res.status(200).json({ message: 'Welcome to the Admin Dashboard' });
});

router.get(
  '/lawyer-dashboard',
  verifyJwt,
  requireRoles('lawyer'),
  (req, res) => {
    res.status(200).json({ message: 'Welcome to the Lawyer Dashboard' });
  }
);

router.get(
  '/client-dashboard',
  verifyJwt,
  requireRoles('client'),
  (req, res) => {
    res.status(200).json({ message: 'Welcome to the Client Dashboard' });
  }
);

// Admin-only routes
router.get('/all-users', verifyJwt, requireRoles('admin'), listAllUsers);

// Role-specific user management
router.get(
  '/lawyers',
  verifyJwt,
  requireRoles('admin', 'lawyer'),
  (req, res) => {
    // List all lawyers (admin can see all, lawyer can see other lawyers)
    res.status(200).json({ message: 'Lawyers list' });
  }
);

router.get(
  '/clients',
  verifyJwt,
  requireRoles('admin', 'lawyer'),
  (req, res) => {
    // List clients (admin and lawyers can see clients)
    res.status(200).json({ message: 'Clients list' });
  }
);

export default router;

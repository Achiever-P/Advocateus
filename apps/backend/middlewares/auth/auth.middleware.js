// apps/backend/middlewares/auth/auth.middleware.js

import jwt from 'jsonwebtoken';
import User from '../../models/user.js';
import { ApiError } from '../../utils/legal/ApiError.js';
import { asyncHandler } from '../../utils/legal/asyncHandler.js';

// Middleware: Verify JWT from cookie or Authorization header
export const verifyJwt = asyncHandler(async (req, res, next) => {
  console.log('=== AUTH MIDDLEWARE DEBUG ===');
  console.log('Request path:', req.path);
  console.log('Authorization header:', req.header('Authorization'));
  console.log('Cookies:', req.cookies);

  // Extract token from cookie or Authorization header and sanitize invalid values
  const rawHeader = req.header('Authorization');
  let headerToken = rawHeader?.replace(/^Bearer\s*/i, '').trim();
  if (
    headerToken &&
    ['null', 'undefined', '', 'nan'].includes(headerToken.toLowerCase())
  ) {
    headerToken = undefined;
  }

  const token = req.cookies?.accessToken || headerToken;

  console.log('Extracted token:', token ? 'Token exists' : 'No token');

  if (!token) {
    throw new ApiError(401, 'Unauthorized: No token provided');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token payload:', payload);
  } catch (err) {
    console.error('Token verification failed:', err.message);
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await User.findById(payload._id)
    .select('-password -refreshToken')
    .lean();

  console.log(
    'Found user:',
    user
      ? { _id: user._id, email: user.email, role: user.role }
      : 'No user found'
  );
  console.log('Full user object:', user);

  if (!user) {
    throw new ApiError(401, 'User not found');
  }

  req.user = user;
  next();
});

// Middleware: Require Auth (user must be set on req)
export const requireAuth = (req, res, next) => {
  if (!req.user) {
    throw new ApiError(401, 'Not authenticated');
  }
  next();
};

// Middleware: Require specific roles
export const requireRoles =
  (...roles) =>
  (req, res, next) => {
    console.log('=== REQUIRE ROLES MIDDLEWARE ===');
    console.log('User:', req.user);
    console.log('User role:', req.user?.role);
    console.log('Required roles:', roles);

    // Flatten the roles array in case it's nested
    const flattenedRoles = roles.flat();
    console.log('Flattened roles:', flattenedRoles);
    console.log(
      'User role included in required roles:',
      flattenedRoles.includes(req.user?.role)
    );

    if (!req.user) {
      console.log('No user found');
      throw new ApiError(401, 'Not authenticated');
    }

    if (!flattenedRoles.includes(req.user.role)) {
      console.log('User role not in required roles');
      throw new ApiError(403, 'Forbidden: insufficient permissions');
    }

    console.log('Role check passed');
    next();
  };

// Optional: Only use if you're using Firebase admin
// Comment this if not using Firebase in your backend
/*
import admin from "firebase-admin";

export const verifyFirebaseAuth = asyncHandler(async (req, res, next) => {
  const raw = req.header("Authorization")?.replace(/^Bearer\s+/, "").trim();
  if (!raw) throw new ApiError(401, "Unauthorized: No token provided");

  const decoded = await admin.auth().verifyIdToken(raw);
  req.user = decoded;
  next();
});
*/

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '.../models/User.js';

const SECRET_KEY = process.env.JWT_SECRET;

// Register a new user (Owner/Admin/Lawyer)
export const registerUser = async (userData) => {
  userData.password = await bcrypt.hash(userData.password, 10);
  const user = await User.create(userData);

  return jwt.sign(
    { id: user._id, role: user.role, lawFirm: user.lawFirm },
    SECRET_KEY,
    { expiresIn: '24h' }
  );
};

// Login User
export const loginUser = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error('User not registered. Please sign up!');
  if (!(await bcrypt.compare(password, user.password)))
    throw new Error('Invalid email or password.');

  // Case 1: User not found
  if (!user) {
    const error = new Error('User not found. Please sign up first.');
    error.statusCode = 404;
    throw error;
  }

  // Case 2: Password mismatch
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  // Case 3: Success → return token
  return jwt.sign(
    { id: user._id, role: user.role, lawFirm: user.lawFirm },
    SECRET_KEY,
    { expiresIn: '24h' }
  );
};

// Verify JWT Token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET_KEY);
  } catch (err) {
    const error = new Error('Invalid token');
    error.statusCode = 401;
    throw error;
  }
};

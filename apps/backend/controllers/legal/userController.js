import User from '../../models/user.js';
import {
  registerUserService,
  loginUserService,
} from '../../services/authService.js';
import jwt from 'jsonwebtoken';

// REGISTER
export const registerUser = async (req, res) => {
  try {
    const userData = req.body;
    if (req.file) {
      userData.avatar = req.file.path;
    }
    const token = await registerUserService(userData);
    res.status(201).json({ token });
  } catch (err) {
    console.error('Register Error:', err);
    res.status(400).json({ error: 'Registration failed' });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await loginUserService(email, password);
    res.json({ token });
  } catch (err) {
    console.error('Login Error:', err);
    res
      .status(401)
      .json({ error: err.message || 'User not registered. Please sign up!' });
  }
};

// LOGOUT
export const logoutUser = (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
};

// REFRESH TOKEN
export const refreshAccessToken = (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token missing' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const accessToken = jwt.sign(
      { id: decoded.id, email: decoded.email },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    res.json({ accessToken });
  } catch (err) {
    res.status(403).json({ error: 'Invalid refresh token' });
  }
};

// CURRENT USER
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching current user' });
  }
};

// CHANGE PASSWORD
export const changeCurrentPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id);
  if (!user || !(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
};

// UPDATE PROFILE
export const updateAccountDetails = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.user.id, req.body, {
      new: true,
    }).select('-password');
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update profile' });
  }
};

// UPDATE AVATAR
export const updateUserAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.avatar = req.file.path;
    await user.save();
    res.json({ avatar: user.avatar });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update avatar' });
  }
};

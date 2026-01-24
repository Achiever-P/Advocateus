// apps/backend/controllers/User.controller.js

import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../../models/user.js';
import { ApiError } from '../../utils/legal/ApiError.js';
import { ApiResponse } from '../../utils/legal/ApiRsponse.js';
import { asyncHandler } from '../../utils/legal/asyncHandler.js';

/**
 * Generate new access & refresh tokens for a user
 */

const generateAccessAndRefreshTokens = async (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, 'JWT_SECRET is not set in environment variables');
  }
  try {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // build a payload
    const payload = { id: user._id.toString(), role: user.role };

    // sign tokens directly
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '15m',
    });
    const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (err) {
    console.error('Token generation error:', err);
    throw new ApiError(
      500,
      'Something went wrong while generating refresh and access tokens'
    );
  }
};

/**
 * Register a new user (avatar upload is optional)
 */
const registerUser = asyncHandler(async (req, res) => {
  const { email, Fullname, password, userType } = req.body;

  // basic validation
  if (
    [Fullname, email, password].some((field) => !field || field.trim() === '')
  ) {
    throw new ApiError(400, 'All fields are required');
  }
  if (!email.includes('@')) {
    throw new ApiError(400, 'Invalid email address');
  }

  // check if already exists
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'User already exists');
  }

  // handle optional avatar via multer single('avatar')
  let avatarUrl = '';
  if (req.file) {
    // store local path or your static URL
    avatarUrl = req.file.path;
  }

  let role = 'client'; // default
  if (userType === 'attorney' || userType === 'lawyer') {
    role = 'lawyer';
  } else if (userType === 'admin') {
    role = 'admin';
  }
  // Add more mappings as needed

  // create user
  const user = await User.create({
    Fullname,
    avatar: avatarUrl,
    email,
    password,
    role,
  });

  // return created user without sensitive fields
  const created = await User.findById(user._id).select(
    '-password -refreshToken'
  );
  if (!created) {
    throw new ApiError(500, 'Error while registering user');
  }

  return res
    .status(201)
    .json(new ApiResponse(200, created, 'User registered successfully'));
});

/**
 * Log in an existing user
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    throw new ApiError(400, 'Email is required');
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new ApiError(404, 'User not registered. Please sign up!');
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  // ✅ Email verification check
  if (!user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your email before logging in');
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );
  const loggedInUser = await User.findById(user._id).select(
    '-password -refreshToken'
  );

  const cookieOpts = {
    httpOnly: true,
    secure: false, // change to true if using HTTPS
    sameSite: 'lax',
  };

  return res
    .status(200)
    .cookie('accessToken', accessToken, cookieOpts)
    .cookie('refreshToken', refreshToken, cookieOpts)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        'User logged in successfully'
      )
    );
});

/**
 * Log out user (clear refresh token server-side and in cookies)
 */
const logoutUser = asyncHandler(async (req, res) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(
      req.user._id,
      { $unset: { refreshToken: 1 } },
      { new: true }
    );
  }

  const cookieOpts = { httpOnly: true, secure: false, sameSite: 'lax' };
  return res
    .status(200)
    .clearCookie('accessToken', cookieOpts)
    .clearCookie('refreshToken', cookieOpts)
    .json(new ApiResponse(200, {}, 'User logged out successfully'));
});

/**
 * Refresh access token using a valid refresh token
 */
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incoming = req.cookies.refreshToken || req.body.refreshToken;
  if (!incoming) {
    throw new ApiError(401, 'Unauthorized request');
  }

  let decoded;
  try {
    decoded = jwt.verify(incoming, process.env.JWT_SECRET);
  } catch (err) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const user = await User.findById(decoded._id);
  if (!user || incoming !== user.refreshToken) {
    throw new ApiError(401, 'Refresh token expired or mismatched');
  }

  const { accessToken, refreshToken: newRefreshToken } =
    await generateAccessAndRefreshTokens(user._id);

  const cookieOpts = { httpOnly: true, secure: true };
  return res
    .status(200)
    .cookie('accessToken', accessToken, cookieOpts)
    .cookie('refreshToken', newRefreshToken, cookieOpts)
    .json(
      new ApiResponse(
        200,
        { accessToken, refreshToken: newRefreshToken },
        'Tokens refreshed successfully'
      )
    );
});

/**
 * Change current user's password
 */
const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    throw new ApiError(400, 'Both old and new passwords are required');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isCorrect = await user.comparePassword(oldPassword);
  if (!isCorrect) {
    throw new ApiError(400, 'Invalid old password');
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Password changed successfully'));
});

/**
 * Get current logged-in user's details
 */
const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, 'User details fetched successfully'));
});

/**
 * Update full name or email for current user
 */
const updateAccountDetails = asyncHandler(async (req, res) => {
  const { Fullname, email } = req.body;
  if (!Fullname || !email) {
    throw new ApiError(400, 'Fullname and email are required');
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { Fullname, email },
    { new: true }
  ).select('-password');

  return res
    .status(200)
    .json(new ApiResponse(200, updated, 'User details updated successfully'));
});

/**
 * Update only the user's avatar (requires a file)
 */
const updateUserAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Avatar file is required');
  }

  const avatarUrl = req.file.path;
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatarUrl },
    { new: true }
  ).select('-password');

  return res
    .status(200)
    .json(new ApiResponse(200, updated, 'Avatar updated successfully'));
});

/**
 * Fetch another user's channel/profile details
 */
const getUserChannelProfile = asyncHandler(async (req, res) => {
  const channel = await User.aggregate([
    { $match: { Username: Username.toLowerCase() } },
    {
      $lookup: {
        from: 'subscriptions',
        localField: '_id',
        foreignField: 'channel',
        as: 'subscribers',
      },
    },
    {
      $lookup: {
        from: 'subscriptions',
        localField: '_id',
        foreignField: 'subscriber',
        as: 'subscribedTo',
      },
    },
    {
      $addFields: {
        subscribersCount: { $size: '$subscribers' },
        channelsSubscribedToCount: { $size: '$subscribedTo' },
        isSubscribed: {
          $in: [req.user._id, '$subscribers.subscriber'],
        },
      },
    },
    {
      $project: {
        Fullname: 1,
        subscribersCount: 1,
        channelsSubscribedToCount: 1,
        isSubscribed: 1,
        avatar: 1,
        email: 1,
      },
    },
  ]);

  if (!channel.length) {
    throw new ApiError(404, 'Channel does not exist');
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, channel[0], 'User channel fetched successfully')
    );
});

/**
 * Fetch the current user's watch history
 */
const getWatchHistory = asyncHandler(async (req, res) => {
  const history = await User.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(req.user._id) } },
    {
      $lookup: {
        from: 'video',
        localField: 'watchHistory.video',
        foreignField: '_id',
        as: 'watchHistory',
        pipeline: [
          {
            $lookup: {
              from: 'users',
              localField: 'owner',
              foreignField: '_id',
              as: 'owner',
              pipeline: [
                { $project: { Fullname: 1, Username: 1, avatar: 1 } },
                { $addFields: { owner: { $first: '$owner' } } },
              ],
            },
          },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        history[0]?.watchHistory || [],
        'Watch history fetched successfully'
      )
    );
});

export {
  changeCurrentPassword,
  getCurrentUser,
  getUserChannelProfile,
  getWatchHistory,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateAccountDetails,
  updateUserAvatar,
};

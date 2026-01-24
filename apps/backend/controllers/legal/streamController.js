import { StreamChat } from 'stream-chat';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// instantiate server client with your secret
const serverClient = StreamChat.getInstance(
  process.env.STREAM_API_KEY,
  process.env.STREAM_API_SECRET
);

export const getStreamToken = asyncHandler(async (req, res) => {
  // verifyJwt put your user onto req.user
  const userId = req.user._id?.toString();
  if (!userId) {
    throw new ApiError(400, 'Missing userId in request');
  }

  // issue a token for this user
  const token = serverClient.createToken(userId);

  return res.status(200).json({
    userId,
    token,
    apiKey: process.env.STREAM_API_KEY,
  });
});

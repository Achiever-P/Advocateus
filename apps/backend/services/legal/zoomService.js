// services/zoomService.js
import axios from 'axios';
import jwt from 'jsonwebtoken';

const ZOOM_API_KEY = process.env.ZOOM_API_KEY;
const ZOOM_API_SECRET = process.env.ZOOM_API_SECRET;

const generateZoomJWT = () => {
  const payload = {
    iss: ZOOM_API_KEY,
    exp: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour expiry
  };
  return jwt.sign(payload, ZOOM_API_SECRET);
};

export const createZoomMeeting = async ({
  topic = 'Consultation',
  start_time,
}) => {
  const token = generateZoomJWT();
  const response = await axios.post(
    'https://api.zoom.us/v2/users/me/meetings',
    {
      topic,
      type: 2, // Scheduled meeting
      start_time, // in ISO format
      duration: 30,
      settings: {
        join_before_host: false,
        host_video: true,
        participant_video: true,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data; // contains join_url, meeting id, etc.
};

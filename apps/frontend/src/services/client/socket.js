// src/services/client/socket.js
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5001'; // Use env in production

// Create a reusable socket instance
const socket = io(SOCKET_URL, {
  transports: ['websocket'],
  autoConnect: false,
  withCredentials: true,
});

// Attach default event listeners
socket.on('connect', () => {
  console.log('✅ Socket connected:', socket.id);
});

socket.on('disconnect', (reason) => {
  console.warn('🔌 Socket disconnected:', reason);
});

socket.on('connect_error', (err) => {
  console.error('❌ Socket connection error:', err.message);
});

/**
 * Connect socket with JWT token
 */
export function connectWithToken(token) {
  if (!token) {
    console.warn('connectWithToken: No token provided');
    return null;
  }

  if (socket.connected) {
    socket.disconnect();
  }

  socket.io.opts.query = { token };
  socket.connect();

  return socket;
}

export function getSocket() {
  return socket;
}

export default socket;

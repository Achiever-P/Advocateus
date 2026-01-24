import { Server } from 'socket.io';
import Message from '../models/legal/Message.js';

export const setupSocketServer = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*', // or restrict to frontend URL in prod
      methods: ['GET', 'POST'],
    },
  });

  // Store io instance globally if needed
  global.io = io;

  io.on('connection', (socket) => {
    console.log(`🔗 User connected: ${socket.id}`);

    // ✅ Room registration for appointment feature
    socket.on('register_role', ({ role, userId }) => {
      const room = `${role}_${userId}`;
      socket.join(room);
      console.log(`👤 Joined room: ${room}`);
    });

    // ✅ Messaging feature (existing)
    socket.on('sendMessage', async (messageData) => {
      try {
        const message = await Message.create(messageData);
        io.to(messageData.receiver).emit('receiveMessage', message);
      } catch (err) {
        console.error('Failed to save or emit message:', err);
      }
    });

    // ✅ Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.id}`);
    });
  });
};

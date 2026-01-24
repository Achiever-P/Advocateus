import ChatMessage from '../../models/legal/ChatMessage.js';
import ChatThread from '../../models/legal/ChatThread.js';

const socketRcsHandler = (io, socket) => {
  // --- RCS: Join Thread ---
  socket.on('join-thread', async ({ threadId }) => {
    try {
      // Check if user is authenticated
      if (!socket.user || !socket.user._id) {
        return socket.emit('error', 'Authentication required');
      }

      const thread = await ChatThread.findById(threadId);
      if (!thread) return socket.emit('error', 'Thread not found');

      // Access control: allow any participant
      if (!thread.participants.map(String).includes(String(socket.user._id))) {
        return socket.emit('error', 'Access denied');
      }
      console.log(
        'User joined thread:',
        threadId,
        'user:',
        socket.user._id,
        'role:',
        socket.user.role
      );
      socket.join(`thread_${threadId}`);

      // Optionally: send last 50 messages
      const messages = await ChatMessage.find({ thread_id: threadId })
        .sort({ sent_at: -1 })
        .limit(50)
        .lean();
      socket.emit('thread:history', messages.reverse());
    } catch (err) {
      console.error('Join thread error:', err);
      socket.emit('error', 'Failed to join thread');
    }
  });

  // --- RCS: Leave Thread ---
  socket.on('leave-thread', ({ threadId }) => {
    socket.leave(`thread_${threadId}`);
  });

  // --- RCS: Send Message ---
  socket.on('message:send', async (data) => {
    try {
      // Check if user is authenticated
      if (!socket.user || !socket.user._id) {
        return socket.emit('error', 'Authentication required');
      }

      const { threadId, messageText, messageType, fileUrl, mentions } = data;
      const thread = await ChatThread.findById(threadId);
      if (!thread) return socket.emit('error', 'Thread not found');

      // Access control: allow any participant
      if (!thread.participants.map(String).includes(String(socket.user._id))) {
        return socket.emit('error', 'Access denied');
      }
      console.log(
        'Message sent to thread:',
        threadId,
        'by user:',
        socket.user._id,
        'role:',
        socket.user.role
      );

      const message = await ChatMessage.create({
        thread_id: threadId,
        sender_id: socket.user._id,
        message_text: messageText,
        message_type: messageType || 'text',
        file_url: fileUrl,
        mentions: mentions || [],
        seen_by: [socket.user._id],
        sent_at: new Date(),
      });

      io.to(`thread_${threadId}`).emit('message:receive', {
        ...message.toObject(),
        sender: { _id: socket.user._id, role: socket.user.role },
      });
    } catch (err) {
      console.error('Send message error:', err);
      socket.emit('error', 'Failed to send message');
    }
  });

  // --- RCS: Typing Indicator ---
  socket.on('user:typing', ({ threadId }) => {
    // Check if user is authenticated
    if (!socket.user || !socket.user._id) {
      return socket.emit('error', 'Authentication required');
    }
    socket
      .to(`thread_${threadId}`)
      .emit('user:typing', { userId: socket.user._id });
  });

  // --- RCS: Message Seen ---
  socket.on('message:seen', async ({ threadId, messageId }) => {
    try {
      // Check if user is authenticated
      if (!socket.user || !socket.user._id) {
        return socket.emit('error', 'Authentication required');
      }
      await ChatMessage.findByIdAndUpdate(messageId, {
        $addToSet: { seen_by: socket.user._id },
      });
      io.to(`thread_${threadId}`).emit('message:seen', {
        messageId,
        userId: socket.user._id,
      });
    } catch (err) {
      console.error('Message seen error:', err);
      socket.emit('error', 'Failed to update seen status');
    }
  });

  // --- RCS: Message Reaction ---
  socket.on('message:reaction', async ({ threadId, messageId, reaction }) => {
    // Check if user is authenticated
    if (!socket.user || !socket.user._id) {
      return socket.emit('error', 'Authentication required');
    }
    // You may want to add a reactions array to ChatMessage schema for this
    // For now, just broadcast the reaction
    io.to(`thread_${threadId}`).emit('message:reaction', {
      messageId,
      userId: socket.user._id,
      reaction,
    });
  });
};

export default socketRcsHandler;

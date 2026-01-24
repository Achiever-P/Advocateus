import mongoose from 'mongoose';
import ChatMessage from '../../models/legal/ChatMessage.model.js';
import ChatThread from '../../models/legal/ChatThread.js';
import SharedFile from '../../models/legal/SharedFile.model.js';

export const sendMessage = async (req, res) => {
  try {
    const {
      thread_id,
      message_text,
      message_type = 'text',
      file_url = null,
    } = req.body;
    const sender_id = req.user._id;

    if (!thread_id || !message_text) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const message = await ChatMessage.create({
      thread_id,
      sender_id,
      message_text,
      message_type,
      file_url,
      sent_at: new Date(),
    });

    res.status(200).json({ message: 'Message sent', data: message });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Internal server error', error: err.message });
  }
};

export const shareFile = async (req, res) => {
  try {
    const { clientId } = req.body;
    const file = req.file;

    if (!file || !clientId) {
      return res
        .status(400)
        .json({ message: 'File and clientId are required.' });
    }

    const fileDoc = await SharedFile.create({
      clientId,
      name: file.originalname,
      url: `/uploads/${file.filename}`,
      uploader: req.user._id,
    });

    res.status(201).json(fileDoc);
  } catch (err) {
    res.status(500).json({ message: 'File upload failed', error: err.message });
  }
};

export const getSharedFiles = async (req, res) => {
  try {
    const { clientId } = req.params;
    const files = await SharedFile.find({ clientId });
    res.status(200).json(files);
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Error fetching files', error: err.message });
  }
};

export const listThreads = async (req, res) => {
  try {
    // Admin: see all, Lawyer: only their threads
    const filter =
      req.user.role === 'admin' ? {} : { participants: req.user._id };
    const threads = await ChatThread.find(filter).lean();
    // Deduplicate by _id
    const uniqueThreads = [];
    const seen = new Set();
    for (const t of threads) {
      if (!seen.has(t._id.toString())) {
        uniqueThreads.push(t);
        seen.add(t._id.toString());
      }
    }
    res.json(uniqueThreads);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch threads' });
  }
};

export const getOrCreateThread = async (req, res) => {
  const { participantIds } = req.body;
  if (
    !participantIds ||
    !Array.isArray(participantIds) ||
    participantIds.length < 2
  ) {
    return res
      .status(400)
      .json({ message: 'participantIds (array of 2+) required' });
  }

  // Defensive: ensure all IDs are ObjectId
  const normalizedParticipantIds = participantIds.map((id) =>
    mongoose.Types.ObjectId(id)
  );

  // Debug log
  console.log('Finding thread with:', {
    participants: {
      $all: normalizedParticipantIds,
      $size: normalizedParticipantIds.length,
    },
    type: 'private',
  });

  // Find existing thread (use type: 'private', ignore firm_id for private threads)
  let thread = await ChatThread.findOne({
    participants: {
      $all: normalizedParticipantIds,
      $size: normalizedParticipantIds.length,
    },
    type: 'private',
  });

  if (!thread) {
    // Debug log
    console.log('No thread found, creating new thread with:', {
      participants: normalizedParticipantIds,
      created_by: req.user._id,
      type: 'private',
    });
    thread = await ChatThread.create({
      participants: normalizedParticipantIds,
      created_by: req.user._id,
      type: 'private',
    });
  } else {
    console.log('Thread found:', thread._id);
  }
  res.json(thread);
};

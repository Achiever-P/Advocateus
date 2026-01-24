import ChatMessage from '../models/ChatMessage.model.js';

export const sendMessageToDB = async ({
  thread_id,
  sender_id,
  message_text,
  message_type = 'text',
  file_url = null,
}) => {
  return await ChatMessage.create({
    thread_id,
    sender_id,
    message_text,
    message_type,
    file_url,
    sent_at: new Date(),
  });
};

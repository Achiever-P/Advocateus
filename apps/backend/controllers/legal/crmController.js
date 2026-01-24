import CRMClient from '../models/CRMClient.model.js';

export const syncChatToCRM = async (req, res) => {
  const { clientId, chatMessages } = req.body;

  if (!clientId || !Array.isArray(chatMessages)) {
    return res
      .status(400)
      .json({ message: 'clientId and chatMessages are required.' });
  }

  const client = await CRMClient.findOneAndUpdate(
    { clientId },
    {
      lastInteraction: new Date(),
      status: 'Updated via Chat',
      name: clientId,
    },
    { upsert: true, new: true }
  );

  res.status(200).json({ message: 'Chat synced', client });
};

export const getClientCRMInfo = async (req, res) => {
  const { clientId } = req.params;
  const client = await CRMClient.findOne({ clientId });

  if (!client) return res.status(404).json({ message: 'Client not found' });
  res.status(200).json(client);
};

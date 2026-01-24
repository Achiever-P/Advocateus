// controllers/whatsappController.js

import axios from 'axios';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { io } from '../../app.js';
import Attachment from '../../models/legal/Attachment.js';

export const handleWhatsAppWebhook = async (req, res) => {
  const { MediaUrl0, MediaContentType0 } = req.body;

  try {
    // 1) Derive filename and temp path in the OS temp directory
    const ext = MediaContentType0.split('/')[1];
    const filename = `${Date.now()}.${ext}`;
    const tempDir = os.tmpdir(); // cross-platform temp folder
    const tempPath = path.join(tempDir, filename);

    console.log('[Webhook] Downloading to:', tempPath);

    // 2) Download the media stream into tempPath
    const writer = fs.createWriteStream(tempPath);
    const response = await axios({
      url: MediaUrl0,
      method: 'GET',
      responseType: 'stream',
    });
    response.data.pipe(writer);

    // 3) When download finishes, save in Mongo and emit via Socket.IO
    writer.on('finish', async () => {
      try {
        const att = await Attachment.create({
          source: 'whatsapp',
          filename,
          contentType: MediaContentType0,
          tempPath,
          status: 'pending',
        });

        console.log('[Webhook] Created Attachment:', att._id);

        io.emit('attachment:pending', { id: att._id, filename });
        return res.sendStatus(200);
      } catch (dbErr) {
        console.error('[Webhook] Mongo error:', dbErr);
        return res.sendStatus(500);
      }
    });

    // 4) Handle download errors
    writer.on('error', (err) => {
      console.error('[Webhook] Download error:', err);
      return res.sendStatus(500);
    });
  } catch (err) {
    console.error('[Webhook] Unexpected error:', err);
    return res.sendStatus(500);
  }
};

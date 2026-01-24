// controllers/attachmentController.js
import axios from 'axios';
import fs from 'fs';
import { io } from '../../app.js'; // your Socket.IO instance
import Attachment from '../../models/legal/Attachment.js';

// Called by your existing /whatsapp route
export const handleWhatsAppWebhook = async (req, res) => {
  const { MediaUrl0, MediaContentType0 } = req.body;
  const ext = MediaContentType0.split('/')[1];
  const filename = `${Date.now()}.${ext}`;
  const tempPath = `/tmp/${filename}`;

  // Download to /tmp
  const writer = fs.createWriteStream(tempPath);
  const axiosRes = await axios({
    url: MediaUrl0,
    method: 'GET',
    responseType: 'stream',
  });
  axiosRes.data.pipe(writer);

  writer.on('finish', async () => {
    // Save a pending attachment doc
    const att = await Attachment.create({
      source: 'whatsapp',
      filename,
      contentType: MediaContentType0,
      tempPath,
    });

    // Notify front-end over Socket.IO
    io.emit('attachment:pending', { id: att._id, filename });
    res.sendStatus(200);
  });

  writer.on('error', (err) => {
    console.error(err);
    res.sendStatus(500);
  });
};

// controllers/attachmentController.js (continued)
import AWS from 'aws-sdk';
const s3 = new AWS.S3();

export const saveAttachment = async (req, res) => {
  const { id } = req.params;
  const { folder } = req.body; // e.g. "client-123/case-456/"
  const att = await Attachment.findById(id);
  if (!att || att.status !== 'pending') {
    return res.status(400).json({ message: 'Invalid attachment' });
  }

  // Read file from tempPath
  const fileStream = fs.createReadStream(att.tempPath);
  const key = `${folder}${att.filename}`;

  // Upload to S3
  await s3
    .upload({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: fileStream,
      ContentType: att.contentType,
    })
    .promise();

  // Update DB
  att.s3Key = key;
  att.status = 'saved';
  att.savedAt = new Date();
  await att.save();

  // Optionally delete temp file
  fs.unlinkSync(att.tempPath);

  res.json({ message: 'Saved', key });
};

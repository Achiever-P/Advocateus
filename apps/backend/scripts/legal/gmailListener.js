// scripts/gmailListener.js
import fs from 'fs';
import { google } from 'googleapis';
import { io } from '../app.js';
import Attachment from '../models/Attachment.js';

async function pollGmail() {
  const auth = new google.auth.OAuth2(/* your creds */);
  auth.setCredentials({
    /* your token */
  });
  const gmail = google.gmail({ version: 'v1', auth });

  // List unread messages with attachments
  const res = await gmail.users.messages.list({
    userId: 'me',
    q: 'is:unread has:attachment',
  });
  const msgs = res.data.messages || [];

  for (let { id } of msgs) {
    const msg = await gmail.users.messages.get({
      userId: 'me',
      id,
      format: 'full',
    });

    for (let part of msg.data.payload.parts || []) {
      if (part.filename && part.body.attachmentId) {
        const attach = await gmail.users.messages.attachments.get({
          userId: 'me',
          messageId: id,
          id: part.body.attachmentId,
        });
        const data = attach.data.data; // base64

        const filename = part.filename;
        const tempPath = `/tmp/${Date.now()}-${filename}`;
        fs.writeFileSync(tempPath, Buffer.from(data, 'base64'));

        const doc = await Attachment.create({
          source: 'gmail',
          filename,
          contentType: part.mimeType,
          tempPath,
        });

        io.emit('attachment:pending', { id: doc._id, filename });
      }
    }

    // Mark message as read
    await gmail.users.messages.modify({
      userId: 'me',
      id,
      resource: { removeLabelIds: ['UNREAD'] },
    });
  }
}

// Poll every minute
setInterval(pollGmail, 60 * 1000);

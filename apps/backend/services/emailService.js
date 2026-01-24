// services/emailService.js

import nodemailer from 'nodemailer';

console.log('🔍 Email Service Debug:');
console.log('EMAIL_USER:', process.env.EMAIL_USER || 'NOT SET');
console.log(
  'EMAIL_PASS:',
  process.env.EMAIL_PASS
    ? 'Set (length: ' + process.env.EMAIL_PASS.length + ')'
    : 'NOT SET'
);
console.log('EMAIL_TO:', process.env.EMAIL_TO || 'NOT SET');
console.log('🔍 End Email Service Debug');

const createTransporter = () => {
  const authConfig = {
    user: process.env.EMAIL_USER || process.env.GMAIL_USER,
    pass: process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD,
  };

  console.log('🔍 Creating transporter with Auth Config:', {
    user: authConfig.user || 'MISSING',
    pass: authConfig.pass
      ? 'SET (length: ' + authConfig.pass.length + ')'
      : 'MISSING',
  });

  return nodemailer.createTransport({
    service: 'gmail',
    auth: authConfig,
    tls: {
      rejectUnauthorized: false,
    },
  });
};


export const sendEmail = async (to, subject, htmlBody, pdfPath = null, pdfFilename = null, attachments = null) => {

  try {
    console.log('📧 Attempting to send email to:', to);
    console.log('📧 Subject:', subject);

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER || process.env.GMAIL_USER,
      to,
      subject,
      html: htmlBody,
    };

    const finalAttachments = [];
    if (pdfPath && pdfFilename) {

      finalAttachments.push({ filename: pdfFilename, path: pdfPath, contentType: 'application/pdf' });
    }
    if (Array.isArray(attachments) && attachments.length > 0) {
      finalAttachments.push(...attachments);
    }
    if (finalAttachments.length > 0) {
      mailOptions.attachments = finalAttachments;

    }

    console.log('📧 Mail options prepared:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject,
      hasAttachments: !!mailOptions.attachments,
    });

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw error;
  }
};

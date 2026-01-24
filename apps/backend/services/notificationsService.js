import sgMail from '@sendgrid/mail';
import twilio from 'twilio';

// Initialize SendGrid
sgMail.setApiKey(process.env.SENDGRID_KEY);

// Initialize Twilio client
const twClient = twilio(process.env.TW_SID, process.env.TW_TOKEN);

/**
 * Send an email via SendGrid.
 * @param {string} to - Recipient's email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML body content
 * @returns {Promise<void>}
 */
export async function sendEmail(to, subject, html) {
  try {
    const msg = {
      to,
      from: process.env.MAIL_FROM,
      subject,
      html,
    };
    await sgMail.send(msg);
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error.response || error);
    throw new Error('Email delivery failed');
  }
}

/**
 * Send an SMS via Twilio.
 * @param {string} to - Recipient's phone number in E.164 format
 * @param {string} body - SMS body text
 * @returns {Promise<void>}
 */
export async function sendSMSReminder(to, body) {
  try {
    const message = await twClient.messages.create({
      to,
      from: process.env.TW_PHONE,
      body,
    });
    console.log(`SMS sent to ${to}, SID: ${message.sid}`);
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw new Error('SMS delivery failed');
  }
}

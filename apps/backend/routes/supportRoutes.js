import express from 'express';
import { sendEmail } from '../services/emailService.js';

const router = express.Router();

router.get('/test', (req, res) => {
  console.log('🧪 Support route test endpoint hit');
  res.json({
    message: 'Support route is working!',
    timestamp: new Date().toISOString(),
    environment: {
      EMAIL_USER: process.env.EMAIL_USER ? 'SET' : 'NOT SET',
      EMAIL_PASS: process.env.EMAIL_PASS ? 'SET' : 'NOT SET',
      EMAIL_TO: process.env.EMAIL_TO ? 'SET' : 'NOT SET',
    },
  });
});

router.post('/test-email', async (req, res) => {
  try {
    console.log('🧪 Testing email service...');

    const testEmail = process.env.EMAIL_TO || process.env.EMAIL_USER;
    if (!testEmail) {
      return res.status(500).json({ error: 'No email configured for testing' });
    }

    const result = await sendEmail(
      testEmail,
      'Test Email from Support System',
      '<h1>This is a test email</h1><p>If you receive this, the email service is working!</p>'
    );

    console.log('✅ Test email sent successfully:', result);
    res.json({
      message: 'Test email sent successfully',
      messageId: result.messageId,
    });
  } catch (error) {
    console.error('❌ Test email failed:', error);
    res.status(500).json({
      error: 'Test email failed',
      details: error.message,
      stack: error.stack,
    });
  }
});

router.post('/request', async (req, res) => {
  try {
    console.log('📧 Support request received at:', new Date().toISOString());
    console.log('📧 Request headers:', req.headers);
    console.log('📧 Request body:', req.body);
    console.log('📧 Request method:', req.method);
    console.log('📧 Request URL:', req.url);

    const {
      name,
      email,
      phone,
      issueType,
      priority,
      subject,
      message,
      submittedAt,
    } = req.body;

    console.log('📧 Extracted data:', {
      name,
      email,
      phone,
      issueType,
      priority,
      subject,
      message,
      submittedAt,
    });

    if (!name || !email || !phone || !issueType || !subject || !message) {
      console.log('❌ Validation error: Missing required fields');
      console.log('❌ Missing fields:', {
        name: !!name,
        email: !!email,
        phone: !!phone,
        issueType: !!issueType,
        subject: !!subject,
        message: !!message,
      });
      return res.status(400).json({
        error: 'All required fields are required.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('❌ Validation error: Invalid email format');
      return res.status(400).json({
        error: 'Invalid email format.',
      });
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      console.log('❌ Validation error: Invalid phone number');
      return res.status(400).json({
        error: 'Please enter a valid 10-digit phone number.',
      });
    }

    if (name.trim().length < 2) {
      console.log('❌ Validation error: Name too short');
      return res.status(400).json({
        error: 'Name must be at least 2 characters long.',
      });
    }

    if (subject.trim().length < 5) {
      console.log('❌ Validation error: Subject too short');
      return res.status(400).json({
        error: 'Subject must be at least 5 characters long.',
      });
    }

    if (message.trim().length < 10) {
      console.log('❌ Validation error: Message too short');
      return res.status(400).json({
        error: 'Message must be at least 10 characters long.',
      });
    }

    const validPriorities = ['low', 'medium', 'high'];
    if (!validPriorities.includes(priority)) {
      console.log('❌ Validation error: Invalid priority');
      return res.status(400).json({
        error: 'Invalid priority level.',
      });
    }

    const validIssueTypes = [
      'Technical Issue',
      'Account Access',
      'Payment Problem',
      'Feature Request',
      'Bug Report',
      'General Inquiry',
      'Other',
    ];
    if (!validIssueTypes.includes(issueType)) {
      console.log('❌ Validation error: Invalid issue type');
      return res.status(400).json({
        error: 'Invalid issue type.',
      });
    }

    console.log('✅ All validations passed');

    const emailSubject = `[Support Request] ${subject} - ${issueType}`;

    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
          New Support Request Received
        </h2>
        
        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #111827; margin-top: 0;">Request Details</h3>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151; width: 120px;">Name:</td>
              <td style="padding: 8px 0; color: #111827;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Email:</td>
              <td style="padding: 8px 0; color: #111827;">
                <a href="mailto:${email}" style="color: #2563eb; text-decoration: none;">${email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Phone:</td>
              <td style="padding: 8px 0; color: #111827;">
                <a href="tel:${phone}" style="color: #2563eb; text-decoration: none;">${phone}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Issue Type:</td>
              <td style="padding: 8px 0; color: #111827;">${issueType}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Priority:</td>
              <td style="padding: 8px 0; color: #111827;">
                <span style="
                  padding: 4px 8px; 
                  border-radius: 4px; 
                  font-size: 12px; 
                  font-weight: bold;
                  ${priority === 'high' ? 'background-color: #fef2f2; color: #dc2626;' : ''}
                  ${priority === 'medium' ? 'background-color: #fffbeb; color: #d97706;' : ''}
                  ${priority === 'low' ? 'background-color: #f0fdf4; color: #16a34a;' : ''}
                ">
                  ${priority.toUpperCase()}
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Subject:</td>
              <td style="padding: 8px 0; color: #111827;">${subject}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Submitted:</td>
              <td style="padding: 8px 0; color: #111827;">${new Date(submittedAt).toLocaleString()}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <h3 style="color: #111827; margin-top: 0;">Message</h3>
          <p style="color: #374151; line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
        
        <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <p style="color: #1e40af; margin: 0; font-size: 14px;">
            <strong>Action Required:</strong> Please respond to this support request within 24 hours.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px;">
            This is an automated message from the AdvocateUs support system.
          </p>
        </div>
      </div>
    `;

    const supportEmail =
      process.env.EMAIL_TO || process.env.EMAIL_USER || process.env.GMAIL_USER;

    if (!supportEmail) {
      console.error('❌ Email configuration error: EMAIL_TO not set');
      return res.status(500).json({
        error: 'Email service not configured. Please contact support directly.',
      });
    }

    await sendEmail(supportEmail, emailSubject, emailBody);

    console.log('✅ Support request email sent successfully');

    const userConfirmationSubject = `Support Request Received - ${subject}`;
    const userConfirmationBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
          Support Request Confirmation
        </h2>
        
        <p style="color: #374151; line-height: 1.6;">
          Dear ${name},
        </p>
        
        <p style="color: #374151; line-height: 1.6;">
          Thank you for contacting AdvocateUs support. We have received your request and will get back to you within 24 hours.
        </p>
        
        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #111827; margin-top: 0;">Request Summary</h3>
          <p style="color: #374151; margin: 5px 0;"><strong>Subject:</strong> ${subject}</p>
          <p style="color: #374151; margin: 5px 0;"><strong>Issue Type:</strong> ${issueType}</p>
          <p style="color: #374151; margin: 5px 0;"><strong>Priority:</strong> ${priority.toUpperCase()}</p>
          <p style="color: #374151; margin: 5px 0;"><strong>Reference ID:</strong> ${Date.now()}</p>
        </div>
        
        <p style="color: #374151; line-height: 1.6;">
          If you have any urgent concerns, please don't hesitate to call us at ${process.env.REACT_APP_SUPPORT_PHONE || '+91 98765 43210'}.
        </p>
        
        <p style="color: #374151; line-height: 1.6;">
          Best regards,<br>
          The AdvocateUs Support Team
        </p>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px;">
            This is an automated confirmation email. Please do not reply to this message.
          </p>
        </div>
      </div>
    `;

    await sendEmail(email, userConfirmationSubject, userConfirmationBody);

    console.log('✅ User confirmation email sent successfully');

    res.status(200).json({
      message:
        'Support request submitted successfully. You will receive a confirmation email shortly.',
      referenceId: Date.now(),
    });
  } catch (error) {
    console.error('❌ Support request error at', new Date().toISOString());
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      command: error.command,
      stack: error.stack,
    });

    if (error.code === 'ESOCKET') {
      console.error(
        '❌ Network/connection issue detected. Check your internet connection and SMTP settings.'
      );
    }

    if (error.code) {
      console.error('❌ Error code:', error.code);
    }

    res.status(500).json({
      error:
        'Failed to submit support request. Please try again or contact support directly.',
      details:
        process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

export default router;

// apps/backend/utils/sendVerificationEmail.js
import nodemailer from 'nodemailer';

export async function sendVerificationEmail(email, token) {
  const transporter = nodemailer.createTransport({
    service: 'Gmail', // Or use Mailtrap / your SMTP
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const verificationUrl = `${process.env.FRONTEND_BASE_URL}/verify-email?token=${token}`;

  const mailOptions = {
    from: `"AdvocateUs Support" <${process.env.SMTP_EMAIL}>`,
    to: email,
    subject: 'Verify Your Email - AdvocateUs',
    html: `
      <h2>Welcome to AdvocateUs!</h2>
      <p>Click the link below to verify your email:</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>This link will expire in 15 minutes.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
}

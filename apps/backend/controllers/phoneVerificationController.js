import twilio from 'twilio';
import VerificationCode from '../models/PhoneVerificationModel.js';

// Initialize Twilio client
const accountSid = process.env.TWILIO_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const twilioClient = twilio(accountSid, authToken);

// Generate random 6-digit code
function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const sendVerificationCode = async (req, res) => {
  const { phoneNumber } = req.body;

  try {
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const code = generateVerificationCode();

    // Save or update the verification code
    await VerificationCode.findOneAndUpdate(
      { phoneNumber },
      { phoneNumber, code },
      { upsert: true, new: true }
    );

    // Send SMS via Twilio
    await twilioClient.messages.create({
      body: `Your verification code is: ${code}`,
      from: twilioPhoneNumber,
      to: phoneNumber,
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error sending verification code:', error);
    res.status(500).json({
      error: 'Failed to send verification code',
      details: error.message,
    });
  }
};

const verifyCode = async (req, res) => {
  const { phoneNumber, code } = req.body;

  try {
    const verificationCode = await VerificationCode.findOne({ phoneNumber });

    if (!verificationCode) {
      return res.status(400).json({
        error: 'No verification code found for this phone number',
      });
    }

    if (verificationCode.code !== code) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    // Delete the used code
    await VerificationCode.deleteOne({ phoneNumber });

    res.status(200).json({
      success: true,
      verified: true,
    });
  } catch (error) {
    console.error('Error verifying code:', error);
    res.status(500).json({
      error: 'Failed to verify code',
      details: error.message,
    });
  }
};

export default {
  sendVerificationCode,
  verifyCode,
};

// Send email OTP for email verification
import csrf from 'csurf';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { verifyEmailToken } from '../../controllers/client/authController.js';
import { upload } from '../../middlewares/legal/multer.middleware.js'; // Use centralized multer
import OTP from '../../models/OtpModel.js';
import User from '../../models/user.js'; // Import the User model
import Client from '../../models/user/Client.js';
import Firm from '../../models/user/Firm.js';
import Lawyer from '../../models/user/Lawyer.js';
import * as emailService from '../../services/emailService.js';
import { sendEmail } from '../../services/emailService.js';
import { generateOTP, generateToken } from '../../utils/otpUtils.js';

const router = express.Router(); // Ensure router is initialized before usage

// Email verification via OTP
router.post('/send-email-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    // Remove any existing OTP for this email
    await OTP.deleteMany({ email: normalizedEmail });

    // Generate new OTP
    const otp = generateOTP();
    const otpRecord = new OTP({
      email: normalizedEmail,
      otp,
      otpExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      attempts: 0,
      verified: false,
    });
    await otpRecord.save();

    // Send OTP email
    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="text-align: center; margin-bottom: 40px;">
          <h1 style="color: #262626; margin: 0; font-size: 28px; font-weight: 600;">AdvocateUs</h1>
        </div>
        <div style="color: #262626; line-height: 1.6; font-size: 16px;">
          <p style="margin-bottom: 24px;">Hi,</p>
          <p style="margin-bottom: 24px;">Please use the following code to verify your email address:</p>
          <div style="text-align: center; margin: 40px 0;">
            <div style="background-color: #f9f9f9; border-radius: 4px; padding: 20px; display: inline-block;">
              <span style="color: #262626; font-size: 32px; font-weight: 600; letter-spacing: 6px; font-family: monospace;">${otp}</span>
            </div>
          </div>
          <p style="margin-bottom: 24px;">This code will expire in 10 minutes.</p>
        </div>
        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #dbdbdb;">
          <p style="color: #8e8e8e; font-size: 14px; margin: 0;">from AdvocateUs</p>
        </div>
      </div>
    `;
    await sendEmail(
      normalizedEmail,
      'Your AdvocateUs email verification code',
      emailHtml
    );

    res.status(200).json({
      success: true,
      message: 'Verification code sent to your email.',
    });
  } catch (err) {
    console.error('Send email OTP error:', err);
    res.status(500).json({ message: 'Failed to send verification code.' });
  }
});

// Email OTP verification endpoint
router.post('/verify-email-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required.' });
    }

    // Find the OTP record
    const otpRecord = await OTP.findOne({
      email: email.toLowerCase(),
      verified: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res
        .status(400)
        .json({ message: 'Invalid or expired OTP. Please request a new one.' });
    }

    // Check if OTP has expired
    if (otpRecord.otpExpires < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res
        .status(400)
        .json({ message: 'OTP has expired. Please request a new one.' });
    }

    // Check if maximum attempts exceeded
    if (otpRecord.attempts >= 3) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        message:
          'Maximum verification attempts exceeded. Please request a new OTP.',
      });
    }

    // Verify OTP
    if (otpRecord.otp !== otp) {
      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();
      const remainingAttempts = 3 - otpRecord.attempts;
      return res.status(400).json({
        message: `Invalid OTP. ${remainingAttempts} attempts remaining.`,
      });
    }

    // OTP is valid - mark as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Try to set isEmailVerified: true on the user if they already exist
    const user = await User.findOneAndUpdate(
      {
        email: new RegExp(
          '^' + email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$',
          'i'
        ),
      }, // case-insensitive exact match
      { isEmailVerified: true },
      { new: true }
    );

    // If user doesn't exist yet (pre-signup verification), still return success
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'Email verified successfully for signup.',
      });
    }

    res
      .status(200)
      .json({ success: true, message: 'Email verified successfully.', user });
  } catch (err) {
    console.error('Email OTP verification error:', err);
    res
      .status(500)
      .json({ message: 'Server error during email verification.' });
  }
});

// Check if email exists endpoint - for login page "Please sign up first" feature
router.post('/check-email', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    console.log('[CHECK-EMAIL] Checking if email exists:', email);

    // Check if user exists in database (case-insensitive)
    const user = await User.findOne({
      email: new RegExp(
        '^' + email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$',
        'i'
      ),
    });

    const exists = !!user;
    console.log('[CHECK-EMAIL] Email exists:', exists);

    res.json({
      exists: exists,
      email: email.toLowerCase(),
    });
  } catch (err) {
    console.error('Check email error:', err);
    // On error, default to saying email exists to prevent enumeration attacks
    res.status(200).json({
      exists: true,
      email: email ? email.toLowerCase() : '',
    });
  }
});

const googleClient = new OAuth2Client(
  '993870144333-2po21j6mpn0vqnp84vmfgiujvekbkhon.apps.googleusercontent.com'
);

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  console.log('=== VERIFY TOKEN MIDDLEWARE ===');
  console.log(
    'Authorization header:',
    req.headers.authorization ? 'exists' : 'missing'
  );
  const token = req.headers.authorization?.split(' ')[1];
  console.log('Extracted token:', token ? 'exists' : 'missing');

  if (!token) {
    console.log('No token provided');
    return res.status(401).json({ message: 'No token provided.' });
  }

  try {
    console.log('Verifying JWT token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token decoded successfully:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT verification failed:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// Verify token route (using MongoDB)
router.get('/verify', verifyToken, async (req, res) => {
  console.log('=== BACKEND VERIFY ROUTE HIT ===');
  console.log('req.user:', req.user);
  try {
    // Find user by ID in MongoDB
    console.log('Looking for user with ID:', req.user._id);
    const user = await User.findById(req.user._id).select('-password'); // Exclude password
    console.log('Found user:', user ? 'yes' : 'no');

    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({ message: 'User not found.' });
    }

    console.log('Sending user data back to frontend');
    res.json({ user });
  } catch (err) {
    console.error('Token verification error:', err);
    res
      .status(500)
      .json({ message: 'Server error during token verification.' });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Auth service is running.' });
});

// CSRF Token endpoint - no CSRF protection needed for this endpoint
const csrfProtection = csrf({
  cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 3600 },
});
router.get('/csrf-token', csrfProtection, (req, res) => {
  res.json({ token: req.csrfToken() });
});

// Signup route (using MongoDB)
router.post(
  '/signup',
  upload.fields([
    { name: 'idProof', maxCount: 1 },
    { name: 'barIdFile', maxCount: 1 },
  ]),
  async (req, res) => {
    console.log('=== SIGNUP ROUTE HIT ===');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);

    try {
      // Default to client if userType is not provided (for Signup.jsx component)
      const userType = req.body.userType || 'client';
      console.log('=== USER TYPE DEBUG ===');
      console.log('userType:', userType);
      console.log('userType === "client":', userType === 'client');
      console.log('userType === "lawyer":', userType === 'lawyer');
      console.log('userType === "attorney":', userType === 'attorney');
      console.log('userType === "firm":', userType === 'firm');
      console.log('=======================');

      let user;

      if (userType === 'client') {
        // If email was verified via OTP pre-signup, honor it
        const wasEmailVerified = await OTP.exists({
          email: req.body.email.toLowerCase(),
          verified: true,
        });
        // Debug: Log what we're receiving
        console.log('Client signup request body:', {
          name: req.body.name,
          email: req.body.email,
          phone: req.body.phone,
          password: req.body.password ? '[HIDDEN]' : 'MISSING',
          userType: req.body.userType,
        });

        // Validate required fields
        if (
          !req.body.name ||
          !req.body.email ||
          !req.body.phone ||
          !req.body.password
        ) {
          console.log('Validation failed - missing fields:', {
            name: !req.body.name,
            email: !req.body.email,
            phone: !req.body.phone,
            password: !req.body.password,
          });
          return res
            .status(400)
            .json({ message: 'All required fields are missing for client.' });
        }

        // Clean phone number - remove any non-digit characters
        const cleanPhone = req.body.phone.replace(/\D/g, '');

        // Validate phone number format
        if (cleanPhone.length !== 10) {
          return res
            .status(400)
            .json({ message: 'Phone number must be exactly 10 digits.' });
        }

        // Split name into firstName and lastName
        const nameParts = req.body.name.trim().split(/\s+/);
        const firstName = nameParts[0];
        const lastName =
          nameParts.length > 1 ? nameParts.slice(1).join(' ') : firstName;

        user = new Client({
          email: req.body.email,
          password: req.body.password,
          role: 'client',
          firstName: firstName,
          lastName: lastName,
          fullName: req.body.name.trim(), // Add fullName field
          phone: cleanPhone,
          idProof:
            req.files && req.files.idProof
              ? req.files.idProof[0].filename
              : undefined,
          isEmailVerified: !!wasEmailVerified,
        });
      } else if (userType === 'lawyer' || userType === 'attorney') {
        console.log('Lawyer signup validation - checking fields:', {
          firstName: !!req.body.firstName,
          lastName: !!req.body.lastName,
          contact_phone: !!req.body.contact_phone,
          email: !!req.body.email,
          password: !!req.body.password,
          barNumber: !!req.body.barNumber,
          yearsOfExperience: !!req.body.yearsOfExperience,
          specialties: !!req.body.specialties,
        });

        if (
          !req.body.firstName ||
          !req.body.lastName ||
          !req.body.contact_phone ||
          !req.body.email ||
          !req.body.password ||
          !req.body.barNumber ||
          !req.body.yearsOfExperience ||
          !req.body.specialties
        ) {
          console.log('Lawyer validation failed - missing fields');
          return res
            .status(400)
            .json({ message: 'All required fields are missing for lawyer.' });
        }
        // If email was verified via OTP pre-signup, honor it
        const wasEmailVerified = await OTP.exists({
          email: req.body.email.toLowerCase(),
          verified: true,
        });
        user = new Lawyer({
          email: req.body.email,
          password: req.body.password,
          role: 'lawyer',
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          fullName: `${req.body.firstName} ${req.body.lastName}`.trim(), // Add fullName field
          contact_phone: req.body.contact_phone,
          barNumber: req.body.barNumber,
          yearsOfExperience: req.body.yearsOfExperience,
          specialties: JSON.parse(req.body.specialties),
          idProof:
            req.files && req.files.idProof
              ? req.files.idProof[0].filename
              : undefined,
          isEmailVerified: !!wasEmailVerified,
        });
        console.log('Lawyer user object created successfully');
      } else if (userType === 'firm') {
        if (
          !req.body.fullName ||
          !req.body.email ||
          !req.body.phone ||
          !req.body.password ||
          !req.body.firmName ||
          !req.body.firmAddress ||
          !req.body.regNumber ||
          !req.body.cityState ||
          !req.body.barId ||
          !req.body.years ||
          !req.body.specialization
        ) {
          return res
            .status(400)
            .json({ message: 'All required fields are missing for law firm.' });
        }
        // Split fullName into firstName and lastName for contact person
        const nameParts = (req.body.fullName || '').trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        // If email was verified via OTP pre-signup, honor it
        const wasEmailVerified = await OTP.exists({
          email: req.body.email.toLowerCase(),
          verified: true,
        });
        user = new Firm({
          email: req.body.email,
          password: req.body.password,
          role: 'firm',
          firstName,
          lastName,
          fullName: req.body.fullName.trim(), // Add fullName field
          contact_phone: req.body.phone,
          firmName: req.body.firmName,
          firmAddress: req.body.firmAddress,
          regNumber: req.body.regNumber,
          cityState: req.body.cityState,
          website: req.body.website,
          barNumber: req.body.barId,
          yearsOfExperience: req.body.years,
          specialties: [req.body.specialization],
          idProof:
            req.files && req.files.idProof
              ? req.files.idProof[0].filename
              : undefined,
          isEmailVerified: !!wasEmailVerified,
        });
      } else {
        return res.status(400).json({ message: 'Invalid user type.' });
      }

      await user.save();

      const token = jwt.sign(
        { _id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: { ...user.toJSON(), password: undefined },
      });
    } catch (err) {
      console.error('Signup error:', err);
      if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({ message: messages.join(', ') });
      }
      if (err.code === 11000) {
        // Duplicate key error (email already exists)
        return res.status(409).json({
          message:
            'Email already registered. Please use a different email or try logging in.',
        });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res
          .status(400)
          .json({ message: 'File size too large. Maximum size is 5MB.' });
      }
      res
        .status(500)
        .json({ message: 'Server error during signup. Please try again.' });
    }
  }
);

// Login route (using MongoDB)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('[LOGIN DEBUG] Attempting login for email:', email);

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    console.log('[LOGIN DEBUG] User found:', user ? 'Yes' : 'No');
    if (user) {
      console.log('[LOGIN DEBUG] User role:', user.role);
      console.log('[LOGIN DEBUG] User email:', user.email);
      console.log('[LOGIN DEBUG] Password hash exists:', !!user.password);
      console.log(
        '[LOGIN DEBUG] Password hash starts with $2b$:',
        user.password ? user.password.startsWith('$2b$') : 'No password'
      );
    }

    if (!user) {
      console.log('[LOGIN DEBUG] User not found in database');
      return res
        .status(401)
        .json({ message: 'User not registered. Please sign up!' });
    }

    // Compare password using the method defined in the User model
    console.log('[LOGIN DEBUG] Attempting password comparison...');
    console.log(
      '[LOGIN DEBUG] User stored password hash:',
      user.password ? user.password.substring(0, 20) + '...' : 'NULL'
    );
    console.log(
      '[LOGIN DEBUG] Login attempt password length:',
      password.length
    );
    console.log('[LOGIN DEBUG] Login attempt password:', password); // Remove this in production
    const isMatch = await user.comparePassword(password);
    console.log('[LOGIN DEBUG] Password match result:', isMatch);

    if (!isMatch) {
      console.log('[LOGIN DEBUG] Password does not match');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { ...user.toJSON(), password: undefined }, // Return user object without password
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      message: 'Server error during login.',
      error: err.message,
      stack: err.stack,
    });
  }
});

// Google OAuth endpoint (using MongoDB)// Replace your existing Google OAuth route in authRoutes.js with this:

router.post('/google', async (req, res) => {
  console.log('=== GOOGLE OAUTH REQUEST ===');
  console.log('Request body:', req.body);

  const { token, accountType } = req.body;

  try {
    if (!token) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience:
        '993870144333-2po21j6mpn0vqnp84vmfgiujvekbkhon.apps.googleusercontent.com',
    });

    const payload = ticket.getPayload();
    console.log('Google payload received for:', payload.email);

    // Find user by googleId or email
    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email: payload.email }],
    });

    if (!user) {
      console.log('Creating new user from Google OAuth...');

      // FIXED: Create specific user type based on accountType
      const userRole =
        accountType === 'lawyer' || accountType === 'attorney'
          ? 'lawyer'
          : accountType === 'lawfirm' || accountType === 'firm'
            ? 'firm'
            : 'client';

      if (userRole === 'client') {
        user = new Client({
          name: payload.name,
          email: payload.email,
          picture: payload.picture,
          role: 'client',
          googleId: payload.sub,
          phone: '', // Required field - will need to be updated later
          isEmailVerified: true, // Google users are pre-verified
          createdAt: new Date(),
        });
      } else if (userRole === 'lawyer') {
        const nameParts = (payload.name || '').split(' ');
        user = new Lawyer({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: payload.email,
          picture: payload.picture,
          role: 'lawyer',
          googleId: payload.sub,
          contact_phone: '', // Required - needs to be filled later
          barNumber: '', // Required - needs to be filled later
          yearsOfExperience: 0,
          specialties: [],
          isEmailVerified: true, // Google users are pre-verified
          createdAt: new Date(),
        });
      } else if (userRole === 'firm') {
        const nameParts = (payload.name || '').split(' ');
        user = new Firm({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: payload.email,
          picture: payload.picture,
          role: 'firm',
          googleId: payload.sub,
          contact_phone: '',
          firmName: '',
          firmAddress: '',
          regNumber: '',
          cityState: '',
          barNumber: '',
          yearsOfExperience: 0,
          specialties: [],
          isEmailVerified: true, // Google users are pre-verified
          createdAt: new Date(),
        });
      }

      await user.save();
      console.log('New user created with role:', userRole);
    } else {
      // Update existing user with Google ID if they signed up via email previously
      if (!user.googleId) {
        user.googleId = payload.sub;
        if (payload.picture && !user.picture) {
          user.picture = payload.picture;
        }
        // Set email as verified since Google has verified it
        user.isEmailVerified = true;
        await user.save();
      }
    }

    // FIXED: Use consistent JWT payload structure (_id instead of id)
    const authToken = jwt.sign(
      { _id: user._id, email: user.email, role: user.role }, // Use _id consistently
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(
      'Google OAuth successful for user:',
      user.email,
      'Role:',
      user.role
    );

    res.json({
      token: authToken,
      user: { ...user.toJSON(), password: undefined },
    });
  } catch (error) {
    console.error('Google auth error:', error);

    if (error.message?.includes('Token used too late')) {
      return res
        .status(401)
        .json({ message: 'Google token expired. Please try again.' });
    }

    res
      .status(500)
      .json({ message: 'Google authentication failed. Please try again.' });
  }
});
// Rate limiting middleware - More lenient settings
const passwordResetLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window (increased from 3)
  message: {
    message:
      'Too many password reset attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// Password reset token storage (in production, use Redis or a database)
const passwordResetTokens = new Map();

// Forgot password route - Step 1: Send OTP
router.post('/forgot-password', passwordResetLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      // Send a success response even if user not found to prevent email enumeration
      return res.status(200).json({
        success: true,
        message: 'If a user with that email exists, an OTP has been sent.',
      });
    }

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Remove any existing OTP for this email
    await OTP.deleteMany({ email });

    // Create new OTP record
    const otpRecord = new OTP({
      email,
      otp,
      otpExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      attempts: 0,
      verified: false,
    });

    await otpRecord.save();

    console.log(`🔐 Password Reset OTP for ${email}: ${otp}`);

    // Send OTP email
    try {
      const emailHtml = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #262626; margin: 0; font-size: 28px; font-weight: 600;">AdvocateUs</h1>
          </div>
          
          <div style="color: #262626; line-height: 1.6; font-size: 16px;">
            <p style="margin-bottom: 24px;">
              Hi,
            </p>
            
            <p style="margin-bottom: 24px;">
              Someone tried to reset the password for your AdvocateUs account.
            </p>
            
            <p style="margin-bottom: 32px;">
              If this was you, please use the following code to confirm your identity:
            </p>
            
            <div style="text-align: center; margin: 40px 0;">
              <div style="background-color: #f9f9f9; border-radius: 4px; padding: 20px; display: inline-block;">
                <span style="color: #262626; font-size: 32px; font-weight: 600; letter-spacing: 6px; font-family: monospace;">
                  ${otp}
                </span>
              </div>
            </div>
            
            <p style="margin-bottom: 24px;">
              If this wasn't you, please ignore this email to keep your account secure.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #dbdbdb;">
            <p style="color: #8e8e8e; font-size: 14px; margin: 0;">
              from AdvocateUs
            </p>
          </div>
        </div>
      `;

      await emailService.sendEmail(
        user.email,
        'Your AdvocateUs verification code',
        emailHtml
      );

      console.log(`✅ Password reset OTP sent successfully to: ${email}`);
    } catch (emailError) {
      console.error('❌ Failed to send password reset OTP:', emailError);
      // Continue execution - don't expose email errors to user for security
    }

    res.status(200).json({
      success: true,
      message: 'If a user with that email exists, an OTP has been sent.',
      next_step: 'verify_otp',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res
      .status(500)
      .json({ message: 'Server error during password reset request.' });
  }
});

// Verify OTP route - Step 2: Validate OTP
router.post('/verify-otp', passwordResetLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required.' });
    }

    // Find the OTP record
    const otpRecord = await OTP.findOne({
      email: email.toLowerCase(),
      verified: false,
    }).sort({ createdAt: -1 }); // Get the most recent OTP

    if (!otpRecord) {
      return res.status(400).json({
        message: 'Invalid or expired OTP. Please request a new one.',
      });
    }

    // Check if OTP has expired
    if (otpRecord.otpExpires < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        message: 'OTP has expired. Please request a new one.',
      });
    }

    // Check if maximum attempts exceeded
    if (otpRecord.attempts >= 3) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        message:
          'Maximum verification attempts exceeded. Please request a new OTP.',
      });
    }

    // Verify OTP
    if (otpRecord.otp !== otp) {
      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();

      const remainingAttempts = 3 - otpRecord.attempts;
      return res.status(400).json({
        message: `Invalid OTP. ${remainingAttempts} attempts remaining.`,
      });
    }

    // OTP is valid - mark as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Generate a temporary token for the password reset session
    const resetToken = generateToken();

    // Store the reset token in the user record temporarily
    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      console.log(
        `💾 Saving reset token for user: ${user.email} (ID: ${user._id})`
      );
      console.log(`🔑 Reset token: ${resetToken.substring(0, 10)}...`);

      // CRITICAL FIX: Clear any existing reset tokens for this user first
      console.log(`🧹 Clearing existing reset tokens for user: ${user.email}`);
      await User.updateOne(
        { _id: user._id },
        {
          $unset: {
            passwordResetToken: 1,
            passwordResetExpires: 1,
          },
        }
      );

      // Also clear any expired reset tokens from ALL users to prevent collisions
      console.log(`🧹 Clearing expired reset tokens from all users`);
      await User.updateMany(
        { passwordResetExpires: { $lt: new Date() } },
        {
          $unset: {
            passwordResetToken: 1,
            passwordResetExpires: 1,
          },
        }
      );

      // Now set the new reset token
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      // Save without running validators to avoid required field errors on legacy records
      await user.save({ validateBeforeSave: false });
      console.log(
        `✅ Reset token saved for: ${user.email}, expires: ${user.passwordResetExpires}`
      );

      // VERIFICATION: Double-check what was actually saved
      const verifyUser = await User.findById(user._id);
      console.log(`🔍 VERIFICATION - User after save:`);
      console.log(`   Email: ${verifyUser.email}`);
      console.log(
        `   Token: ${verifyUser.passwordResetToken ? verifyUser.passwordResetToken.substring(0, 10) + '...' : 'NULL'}`
      );
      console.log(`   Expires: ${verifyUser.passwordResetExpires}`);

      // Also check if any OTHER users have this same token
      const duplicateUsers = await User.find({
        passwordResetToken: resetToken,
        _id: { $ne: user._id },
      });
      if (duplicateUsers.length > 0) {
        console.log(`🚨 DUPLICATE TOKEN FOUND! Other users with same token:`);
        duplicateUsers.forEach((dupUser) => {
          console.log(`   - ${dupUser.email} (ID: ${dupUser._id})`);
        });
      }
    } else {
      console.log(`❌ User not found for email: ${email}`);
    }

    console.log(`✅ OTP verified successfully for: ${email}`);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully.',
      resetToken: resetToken,
      next_step: 'reset_password',
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ message: 'Server error during OTP verification.' });
  }
});

// Reset password route - Step 3: Set new password
router.post('/reset-password', passwordResetLimiter, async (req, res) => {
  try {
    const { token, password, email } = req.body;

    if (!token || !password) {
      return res
        .status(400)
        .json({ message: 'Token and new password are required.' });
    }

    // Password strength validation
    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 8 characters long.' });
    }

    // Find user with matching reset token
    console.log(
      `🔍 Looking for user with reset token: ${token.substring(0, 10)}...`
    );

    // First, let's see if ANY user has this token (regardless of expiration)
    const anyUserWithToken = await User.findOne({ passwordResetToken: token });
    console.log(
      `🔍 Any user with this token: ${anyUserWithToken ? `${anyUserWithToken.email} (expires: ${anyUserWithToken.passwordResetExpires})` : 'None'}`
    );

    // Let's also see ALL users that have ANY reset token set
    const allUsersWithTokens = await User.find({
      passwordResetToken: { $exists: true, $ne: null },
    }).select('email passwordResetToken passwordResetExpires');
    console.log(`🔍 All users with reset tokens in database:`);
    allUsersWithTokens.forEach((u) => {
      console.log(
        `   - ${u.email}: ${u.passwordResetToken ? u.passwordResetToken.substring(0, 10) + '...' : 'NULL'} (expires: ${u.passwordResetExpires})`
      );
    });

    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() }, // Token hasn't expired
    });

    if (!user) {
      console.log(
        `❌ No user found with reset token: ${token.substring(0, 10)}...`
      );
      console.log(`🕐 Current time: ${new Date()}`);
      if (anyUserWithToken) {
        console.log(
          `⚠️ Token exists but expired. User: ${anyUserWithToken.email}, Expires: ${anyUserWithToken.passwordResetExpires}`
        );
      }
      return res.status(400).json({
        message:
          'Invalid or expired reset token. Please restart the password reset process.',
      });
    }

    console.log(
      `🎯 Found user for reset token: ${user.email} (ID: ${user._id})`
    );
    console.log(
      `🔗 Token match - User: ${user.email}, Token expires: ${user.passwordResetExpires}`
    );

    // ADDITIONAL SAFEGUARD: Verify token expiration is properly set
    if (!user.passwordResetExpires) {
      console.log(
        `❌ Reset token found but no expiration set - clearing stale token`
      );
      await User.updateOne(
        { _id: user._id },
        {
          $unset: {
            passwordResetToken: 1,
            passwordResetExpires: 1,
          },
        }
      );
      return res.status(400).json({
        message:
          'Invalid or expired reset token. Please restart the password reset process.',
      });
    }

    // Update password - Use save() with validation disabled to trigger pre-save middleware
    console.log(`🔧 Before password update for user: ${user.email}`);
    console.log(
      `🔧 Old password hash starts with: ${user.password ? user.password.substring(0, 10) : 'NULL'}...`
    );
    console.log(`🔧 New password length: ${password.length}`);

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    // Save without running validators to avoid required field errors
    await user.save({ validateBeforeSave: false });

    console.log(`🔧 After password update for user: ${user.email}`);
    console.log(
      `🔧 New password hash starts with: ${user.password ? user.password.substring(0, 10) : 'NULL'}...`
    );
    console.log(
      `🔧 Password hash length: ${user.password ? user.password.length : 0}`
    );

    // Clean up: Remove all OTPs for this email (if any remain)
    await OTP.deleteMany({ email: user.email });

    console.log(`✅ Password reset successfully for: ${user.email}`);

    res.json({
      success: true,
      message:
        'Password has been reset successfully. You can now login with your new password.',
    });
  } catch (err) {
    console.error('Password reset error:', err);
    res.status(500).json({ message: 'Error resetting password.' });
  }
});

// Resend OTP route - Helper endpoint
router.post('/resend-otp', passwordResetLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If a user with that email exists, a new OTP has been sent.',
      });
    }

    // Remove any existing OTP for this email
    await OTP.deleteMany({ email });

    // Generate new OTP
    const otp = generateOTP();

    const otpRecord = new OTP({
      email,
      otp,
      otpExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      attempts: 0,
      verified: false,
    });

    await otpRecord.save();

    // Send new OTP email (reusing the same template from forgot-password)
    try {
      const emailHtml = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #262626; margin: 0; font-size: 28px; font-weight: 600;">AdvocateUs</h1>
          </div>
          
          <div style="color: #262626; line-height: 1.6; font-size: 16px;">
            <p style="margin-bottom: 24px;">
              Hi,
            </p>
            
            <p style="margin-bottom: 24px;">
              You requested a new verification code for your AdvocateUs account.
            </p>
            
            <p style="margin-bottom: 32px;">
              Please use the following code to confirm your identity:
            </p>
            
            <div style="text-align: center; margin: 40px 0;">
              <div style="background-color: #f9f9f9; border-radius: 4px; padding: 20px; display: inline-block;">
                <span style="color: #262626; font-size: 32px; font-weight: 600; letter-spacing: 6px; font-family: monospace;">
                  ${otp}
                </span>
              </div>
            </div>
            
            <p style="margin-bottom: 24px;">
              This new code replaces any previous verification code. If this wasn't you, please ignore this email.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #dbdbdb;">
            <p style="color: #8e8e8e; font-size: 14px; margin: 0;">
              from AdvocateUs
            </p>
          </div>
        </div>
      `;

      await emailService.sendEmail(
        user.email,
        'Your new AdvocateUs verification code',
        emailHtml
      );

      console.log(`✅ New OTP sent successfully to: ${email}`);
    } catch (emailError) {
      console.error('❌ Failed to send new OTP:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'A new OTP has been sent to your email.',
      next_step: 'verify_otp',
    });
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ message: 'Server error while resending OTP.' });
  }
});

// Protect routes middleware (uses verifyToken)
router.use(verifyToken);

// Get current user profile (protected route)
router.get('/me', async (req, res) => {
  try {
    console.log('=== /me ENDPOINT DEBUG ===');
    console.log('User ID from token:', req.user._id);

    // User is available on req.user from verifyToken middleware
    // Fetch fresh user data from DB if needed, excluding password
    let user = await User.findById(req.user._id).select('-password');

    if (!user) {
      console.log('❌ User not found');
      return res.status(404).json({ message: 'User not found.' });
    }

    console.log('✅ User found:', {
      _id: user._id,
      role: user.role,
      firmId: user.firmId,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    // If user is an employee and has a firmId, populate the firm information
    if (user.role === 'employee' && user.firmId) {
      console.log(
        '🔄 User is employee with firmId, fetching firm data for:',
        user.firmId
      );
      const firm = await Firm.findById(user.firmId).select(
        'firmName firstName lastName'
      );

      if (firm) {
        console.log('✅ Firm found:', {
          _id: firm._id,
          firmName: firm.firmName,
          firstName: firm.firstName,
          lastName: firm.lastName,
        });
        user = user.toObject(); // Convert Mongoose document to plain JavaScript object
        user.firmId = {
          _id: firm._id,
          firmName: firm.firmName,
          firstName: firm.firstName,
          lastName: firm.lastName,
        };
        console.log('✅ Updated user.firmId with firm data:', user.firmId);
      } else {
        console.log('❌ Firm not found for ID:', user.firmId);
      }
    } else {
      console.log(
        'ℹ️ User is not employee or has no firmId. Role:',
        user.role,
        'firmId:',
        user.firmId
      );
    }

    console.log('📤 Sending user data:', {
      _id: user._id,
      role: user.role,
      firmId: user.firmId,
      firstName: user.firstName,
      lastName: user.lastName,
    });
    console.log('=== END /me DEBUG ===');

    res.json({ user });
  } catch (err) {
    console.error('❌ Get user profile error:', err);
    res.status(500).json({ message: 'Server error fetching user profile.' });
  }
});

// Update user profile (protected route)
router.patch('/me', upload.single('profilePic'), async (req, res) => {
  try {
    const userId = req.user._id; // Changed from req.user.id to req.user._id
    const updates = { ...req.body };

    console.log('=== PROFILE UPDATE DEBUG ===');
    console.log('User ID:', userId);
    console.log('Request body:', req.body);
    console.log('Updates object:', updates);

    // If ID proof is uploaded, add its filename to updates
    if (req.file) {
      updates.idProof = req.file.filename;
    }

    // Handle password change separately for hashing
    if (updates.password) {
      // Mongoose pre-save middleware will hash the new password
      // We don't need to manually hash it here before updating
    }

    // Normalize weeklyAvailability if provided (may come as JSON string or nested fields)
    if (updates.weeklyAvailability) {
      let raw = updates.weeklyAvailability;
      try {
        if (typeof raw === 'string') {
          raw = JSON.parse(raw);
        }
      } catch (e) {}

      const toBool = (v) => {
        if (typeof v === 'boolean') return v;
        if (typeof v === 'string') {
          const s = v.trim().toLowerCase();
          if (s === 'true' || s === '1') return true;
          if (s === 'false' || s === '0') return false;
        }
        if (typeof v === 'number') return v === 1;
        return !!v;
      };

      const normalizeDay = (dayObj) => {
        // If boolean provided, wrap into object
        if (typeof dayObj === 'boolean') {
          return { available: dayObj, startTime: null, endTime: null };
        }
        if (typeof dayObj === 'string' || typeof dayObj === 'number') {
          return { available: toBool(dayObj), startTime: null, endTime: null };
        }
        if (dayObj && typeof dayObj === 'object') {
          const available = toBool(dayObj.available ?? dayObj.isAvailable ?? dayObj.enabled ?? false);
          const startTime = typeof dayObj.startTime === 'string' ? dayObj.startTime : null;
          const endTime = typeof dayObj.endTime === 'string' ? dayObj.endTime : null;
          return { available, startTime, endTime };
        }
        return { available: false, startTime: null, endTime: null };
      };

      const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      if (raw && typeof raw === 'object') {
        const normalized = {};
        for (const day of days) {
          const value = raw[day] ?? raw[day];
          normalized[day] = normalizeDay(value);
        }
        updates.weeklyAvailability = normalized;
      }
    }

    // First, get the user to determine their role
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    console.log('Existing user role:', existingUser.role);
    console.log('Updates to apply:', updates);

    // Use the appropriate model based on role for updates
    let user;
    if (existingUser.role === 'client') {
      user = await Client.findByIdAndUpdate(userId, updates, {
        new: true,
        runValidators: true,
      }).select('-password');
    } else if (existingUser.role === 'lawyer') {
      if (updates.weeklyAvailability && typeof updates.weeklyAvailability === 'object') {
      }
      user = await Lawyer.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    } else if (existingUser.role === 'firm') {
      user = await Firm.findByIdAndUpdate(userId, updates, {
        new: true,
        runValidators: true,
      }).select('-password');
    } else {
      // For other roles, use the base User model
      user = await User.findByIdAndUpdate(userId, updates, {
        new: true,
        runValidators: true,
      }).select('-password');
    }

    console.log('Updated user:', user ? 'Success' : 'Failed');
    if (user) {
      console.log('Updated user data:', {
        consultationFee: user.consultationFee,
        location: user.location,
        availability: user.availability
      });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'Profile updated successfully.', user });
  } catch (err) {
    console.error('Update user profile error:', err);
    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ message: 'File size too large. Maximum size is 5MB.' });
    }
    res.status(500).json({
      message: 'Server error updating user profile.',
      error: err.message,
      stack: err.stack,
    });
  }
});

router.get('/verify-email/:token', verifyEmailToken); // NEW route

export default router;

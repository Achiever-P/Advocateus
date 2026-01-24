import jwt from 'jsonwebtoken';
import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Lawyer from '../../models/user/Lawyer.js';
import Firm from '../../models/user/Firm.js';
import { sendVerificationEmail } from '../../utils/sendVerificationEmail.js'; // ✅ add this

// Bar Council ID validation function
const validateBarCouncilId = (barId) => {
  if (!barId || typeof barId !== 'string' || barId.trim() === '') {
    return { isValid: false, error: 'Bar Council ID is required' };
  }

  const trimmedBarId = barId.trim();

  // Basic length validation
  if (trimmedBarId.length < 3) {
    return {
      isValid: false,
      error: 'Bar Council ID must be at least 3 characters',
    };
  }
  if (trimmedBarId.length > 25) {
    return {
      isValid: false,
      error: 'Bar Council ID cannot exceed 25 characters',
    };
  }

  // Check for valid characters (letters, numbers, hyphens, underscores, periods, forward slashes)
  if (!/^[A-Za-z0-9\-_\.\/]+$/.test(trimmedBarId)) {
    return {
      isValid: false,
      error:
        'Bar Council ID can only contain letters, numbers, hyphens, underscores, periods, and forward slashes',
    };
  }

  // Check for consecutive special characters
  if (/[\-_\.\/]{2,}/.test(trimmedBarId)) {
    return {
      isValid: false,
      error: 'Bar Council ID cannot contain consecutive special characters',
    };
  }

  // Check for special characters at the beginning or end
  if (/^[\-_\.\/]/.test(trimmedBarId) || /[\-_\.\/]$/.test(trimmedBarId)) {
    return {
      isValid: false,
      error: 'Bar Council ID cannot start or end with special characters',
    };
  }

  // More flexible validation - allow common patterns
  // Pattern 1: State/Region prefix (2-3 letters) + numbers (e.g., NY12345, CA2023-001)
  const statePattern = /^[A-Z]{2,3}[0-9]{3,8}(?:[\-_]?[0-9]{1,4})?$/;

  // Pattern 2: Year prefix + numbers (e.g., 2023-001, 2024/12345)
  const yearPattern = /^[0-9]{4}[\-_\/]?[0-9]{1,6}$/;

  // Pattern 3: Letters + numbers + optional suffix (e.g., BAR2023-001, LAW2024/123)
  const mixedPattern = /^[A-Za-z]{2,6}[0-9]{2,6}(?:[\-_\/]?[0-9]{1,4})?$/;

  // Pattern 4: Simple alphanumeric with length 6-15 (e.g., ABC123, LAW2024)
  const simplePattern = /^[A-Za-z0-9]{6,15}$/;

  // Pattern 5: More flexible pattern for various jurisdictions
  const flexiblePattern = /^[A-Za-z0-9][A-Za-z0-9\-_\.\/]*[A-Za-z0-9]$/;

  // If none of the common patterns match, use flexible pattern
  const isValidFormat =
    statePattern.test(trimmedBarId) ||
    yearPattern.test(trimmedBarId) ||
    mixedPattern.test(trimmedBarId) ||
    simplePattern.test(trimmedBarId) ||
    flexiblePattern.test(trimmedBarId);

  if (!isValidFormat) {
    return {
      isValid: false,
      error:
        'Bar Council ID format appears invalid. Please check your Bar Council ID format.',
    };
  }

  return { isValid: true };
};

export const signup = async (req, res) => {
  try {
    const { userType } = req.body;
    let user;

    if (userType === 'client') {
      if (
        !(req.body.fullName || req.body.name) ||
        !req.body.email ||
        !req.body.phone ||
        !req.body.password
      ) {
        return res
          .status(400)
          .json({ message: 'All required fields are missing for client.' });
      }
      user = new Client({
        email: req.body.email,
        password: req.body.password,
        role: 'client',
        name: req.body.fullName || req.body.name,
        phone: req.body.phone,
        idProof:
          req.files && req.files.idProof
            ? req.files.idProof[0].filename
            : undefined,
      });
    } else if (userType === 'lawyer') {
      if (
        !req.body.firstName ||
        !req.body.lastName ||
        !req.body.phone ||
        !req.body.email ||
        !req.body.password ||
        !req.body.barId ||
        !req.body.years ||
        !req.body.specialization
      ) {
        return res
          .status(400)
          .json({ message: 'All required fields are missing for lawyer.' });
      }

      // Validate Bar Council ID
      const barIdValidation = validateBarCouncilId(req.body.barId);
      if (!barIdValidation.isValid) {
        return res.status(400).json({ message: barIdValidation.error });
      }

      user = new Lawyer({
        email: req.body.email,
        password: req.body.password,
        role: 'lawyer',
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        contact_phone: req.body.phone,
        barNumber: req.body.barId,
        yearsOfExperience: req.body.years,
        specialties: [req.body.specialization],
        idProof:
          req.files && req.files.idProof
            ? req.files.idProof[0].filename
            : undefined,
      });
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

      // Validate Bar Council ID
      const barIdValidation = validateBarCouncilId(req.body.barId);
      if (!barIdValidation.isValid) {
        return res.status(400).json({ message: barIdValidation.error });
      }

      const nameParts = (req.body.fullName || '').trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      user = new Firm({
        email: req.body.email,
        password: req.body.password,
        role: 'firm',
        firstName,
        lastName,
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
      });
    } else {
      return res.status(400).json({ message: 'Invalid user type.' });
    }

    await user.save();

    // ✅ Send verification email
    await sendVerificationEmail(user);

    const token = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { ...user.toJSON(), password: undefined },
      message: 'Signup successful. Please verify your email.',
    });
  } catch (err) {
    console.error('Signup error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ message: 'File size too large. Maximum size is 5MB.' });
    }
    res
      .status(500)
      .json({ message: 'Server error during signup.', error: err.message });
  }
};

export const verifyEmailToken = async (req, res) => {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isEmailVerified)
      return res.status(400).json({ message: 'Email already verified' });

    user.isEmailVerified = true;
    await user.save();

    res.status(200).json({ message: 'Email verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Invalid or expired token' });
  }
};

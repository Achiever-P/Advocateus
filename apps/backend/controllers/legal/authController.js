// controllers/authController.js

import { OAuth2Client } from 'google-auth-library';
import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Firm from '../../models/user/Firm.js';
import Lawyer from '../../models/user/Lawyer.js';

// Google OAuth client
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Facebook token verification function
const verifyFacebookToken = async (accessToken) => {
  try {
    const response = await fetch(
      `https://graph.facebook.com/me?access_token=${accessToken}&fields=id,name,email,picture`
    );
    const data = await response.json();

    if (data.error) {
      throw new Error('Invalid Facebook token');
    }

    return data;
  } catch (error) {
    console.error('Facebook token verification failed:', error);
    throw new Error('Invalid Facebook token');
  }
};

// Input validation helper
const validateInput = (data, requiredFields) => {
  for (const field of requiredFields) {
    if (
      !data[field] ||
      typeof data[field] !== 'string' ||
      data[field].trim() === ''
    ) {
      return {
        isValid: false,
        error: `${field} is required and must be a non-empty string`,
      };
    }
  }
  return { isValid: true };
};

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

// Verify Google token
const verifyGoogleToken = async (credential) => {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  } catch (error) {
    console.error('Google token verification failed:', error);
    throw new Error('Invalid Google token');
  }
};

// Google OAuth signup
export const googleSignup = async (req, res) => {
  try {
    const { credential, role } = req.body;

    if (!credential || !role) {
      return res
        .status(400)
        .json({ message: 'Credential and role are required' });
    }

    // Verify Google token
    const payload = await verifyGoogleToken(credential);

    const { email, name, picture, given_name, family_name } = payload;

    // Check if user already exists
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: 'User with this email already exists' });
    }

    let user;
    let googleData = { name, email, picture };

    if (role === 'client') {
      // Create client user with Google data
      // Note: phone will be null for Google OAuth clients - they'll need to provide it later
      user = new Client({
        email: email,
        role: 'client',
        name: name,
        profileImage: picture,
        phone: null, // Will be set when they complete their profile
        // No password for Google OAuth users
        googleId: payload.sub, // Store Google ID for future reference
      });
    } else if (role === 'lawyer') {
      // For lawyers, we need to create a temporary user and redirect to Step 2
      user = new Lawyer({
        email: email,
        role: 'lawyer',
        firstName: given_name || name.split(' ')[0] || '',
        lastName: family_name || name.split(' ').slice(1).join(' ') || '',
        profileImage: picture,
        googleId: payload.sub,
        // Mark as incomplete - will be completed in Step 2
        profileComplete: false,
        // Make required fields optional for Google OAuth users
        contact_phone: null,
        barNumber: null,
        yearsOfExperience: null,
        specialties: [],
      });
    } else if (role === 'lawfirm') {
      // For firms, we need to create a temporary user and redirect to Step 2
      user = new Firm({
        email: email,
        role: 'firm',
        firstName: given_name || name.split(' ')[0] || '',
        lastName: family_name || name.split(' ').slice(1).join(' ') || '',
        profileImage: picture,
        googleId: payload.sub,
        // Mark as incomplete - will be completed in Step 2
        profileComplete: false,
        // Make required fields optional for Google OAuth users
        contact_phone: null,
        firmName: null,
        firmAddress: null,
        regNumber: null,
        cityState: null,
        barNumber: null,
        yearsOfExperience: null,
        specialties: [],
        idProof:
          req.files && req.files.idProof
            ? req.files.idProof[0].filename
            : undefined,
        barIdFile:
          req.files && req.files.barIdFile
            ? req.files.barIdFile[0].filename
            : undefined,
      });
    } else {
      return res.status(400).json({ message: 'Invalid role' });
    }

    await user.save();

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response object
    const userResponse = {
      _id: user._id,
      email: user.email,
      role: user.role,
      name: user.name || `${user.firstName} ${user.lastName}`.trim(),
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    };

    // Set cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    if (role === 'client') {
      // Client: Return user data for immediate login
      res.status(201).json({
        message: 'Client registered successfully with Google',
        user: userResponse,
        accessToken,
        refreshToken,
      });
    } else {
      // Lawyer/Firm: Return data for Step 2 completion
      res.status(201).json({
        message: 'Google signup successful. Complete your profile.',
        userId: user._id,
        googleData,
        profileComplete: false,
      });
    }
  } catch (error) {
    console.error('Google signup error:', error);
    res
      .status(500)
      .json({ message: 'Internal server error during Google signup' });
  }
};

// Google OAuth login
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: 'Credential is required' });
    }

    // Verify Google token
    const payload = await verifyGoogleToken(credential);
    const { email, sub: googleId } = payload;

    // Find user by email or Google ID
    let user = await User.findOne({
      $or: [{ email: email }, { googleId: googleId }],
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: 'User not found. Please sign up first.' });
    }

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response object
    const userResponse = {
      _id: user._id,
      email: user.email,
      role: user.role,
      name: user.name || `${user.firstName} ${user.lastName}`.trim(),
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    };

    // Set cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: 'Login successful',
      user: userResponse,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Google login error:', error);
    res
      .status(500)
      .json({ message: 'Internal server error during Google login' });
  }
};

// Register new user
export const register = async (req, res) => {
  console.log('=== REGISTER DEBUG ===');
  console.log('req.body:', Object.keys(req.body));
  console.log('req.file:', req.file);
  console.log('req.files:', req.files);
  console.log('userType:', req.body.userType);
  console.log('===================');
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

      // Split name into firstName and lastName
      const fullName = req.body.fullName || req.body.name;
      const nameParts = fullName.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName =
        nameParts.length > 1 ? nameParts.slice(1).join(' ') : firstName;

      user = new Client({
        email: req.body.email,
        password: req.body.password,
        role: 'client',
        firstName: firstName,
        lastName: lastName,
        phone: req.body.phone,
        idProof:
          req.files && req.files.idProof
            ? req.files.idProof[0].filename
            : undefined,
      });
    } else if (userType === 'attorney' || userType === 'lawyer') {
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

      // Split fullName into firstName and lastName for contact person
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

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response object
    const userResponse = {
      _id: user._id,
      email: user.email,
      role: user.role,
      contact_phone: user.contact_phone,
      createdAt: user.createdAt,
      // Add more fields as needed
    };

    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error('Registration error:', err);
    res
      .status(500)
      .json({ error: 'Registration failed', details: err.message });
  }
};

// Login user and issue JWT
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user) {
      return res
        .status(401)
        .json({ message: 'User not registered. Please sign up!' });
    }

    // Check if user is active and not deleted
    if (!user.isActive || user.isDeleted) {
      return res
        .status(401)
        .json({ message: 'Account is deactivated or deleted' });
    }

    // Check if user is a Google OAuth user (has googleId but no password)
    if (user.googleId && !user.password) {
      return res.status(400).json({
        message:
          'This account was created with Google OAuth. Please use "Sign in with Google" instead of email/password.',
        isGoogleUser: true,
      });
    }

    // Check if password is correct
    const isPasswordValid = await user.comparePassword(password.trim());
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    console.log('[Login] User authenticated successfully:', user.email);

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response object
    const userResponse = {
      _id: user._id,
      email: user.email,
      role: user.role,
      name:
        user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      profileImage: user.profileImage,
      contact_phone: user.contact_phone,
      createdAt: user.createdAt,
    };

    // Add type-specific fields to response
    if (user.role === 'lawyer') {
      userResponse.barNumber = user.barNumber;
      userResponse.yearsOfExperience = user.yearsOfExperience;
      userResponse.specialties = user.specialties;
    } else if (user.role === 'firm') {
      userResponse.firmName = user.firmName;
      userResponse.firmAddress = user.firmAddress;
      userResponse.specialties = user.specialties;
    }

    res.status(200).json({
      message: 'Login successful',
      user: userResponse,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error during login' });
  }
};

// Logout user
export const logout = async (req, res) => {
  try {
    // Clear refresh token from user
    await User.findByIdAndUpdate(
      req.user.id,
      { $unset: { refreshToken: 1 } },
      { new: true }
    );

    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Logout failed', details: err.message });
  }
};

// Get user profile (protected route)
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Build response including employeeId
    const userResponse = {

      _id:              user._id,
      employeeId:       user.employeeId,
      firstName:        user.firstName,
      lastName:         user.lastName,
      fullName:         user.fullName,
      displayName:      user.displayName,
      email:            user.email,
      userType:         user.userType,
      role:             user.role,
      contact_phone:    user.contact_phone,
      phone:            user.phone,
      avatar:           user.avatar,
      bio:              user.bio,
      address:          user.address,
      isEmailVerified:  user.isEmailVerified,
      isActive:         user.isActive,
      createdAt:        user.createdAt,
      updatedAt:        user.updatedAt
    };

    // Add type-specific fields to response
    if (user.userType === 'attorney' || user.role === 'lawyer') {
      userResponse.barNumber         = user.barNumber;
      userResponse.yearsOfExperience = user.yearsOfExperience;
      userResponse.practiceAreas     = user.practiceAreas;
      userResponse.specialties       = user.specialties;
      userResponse.specialization    = user.specialization;
      userResponse.consultationFee   = user.consultationFee;
      userResponse.location          = user.location;
      userResponse.availability      = user.availability;
      userResponse.language          = user.language;
      userResponse.testimonials      = user.testimonials;

    } else if (user.userType === 'firm') {
      userResponse.firmName = user.firmName;
      userResponse.firmSize = user.firmSize;
      userResponse.firmStructure = user.firmStructure;
      userResponse.foundedYear = user.foundedYear;
      userResponse.jurisdictions = user.jurisdictions;
      userResponse.mainOfficeLocation = user.mainOfficeLocation;
      userResponse.firmDescription = user.firmDescription;
      userResponse.billingInfo = user.billingInfo;
      userResponse.specialties = user.specialties;
    } else if (user.userType === 'admin') {
      userResponse.adminBarNumber = user.adminBarNumber;
      userResponse.adminPosition = user.adminPosition;
      userResponse.adminEmail = user.adminEmail;
      userResponse.firmName = user.firmName;
      userResponse.firmSize = user.firmSize;
      userResponse.specialties = user.specialties;
    }

    res.status(200).json({
      message: 'Profile retrieved successfully',
      user: userResponse,
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res
      .status(500)
      .json({ error: 'Failed to fetch profile', details: err.message });
  }
};

// List all users (admin only)
export const listAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken');

    const usersResponse = users.map((user) => ({
      _id: user._id,
      employeeId: user.employeeId,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      displayName: user.displayName,
      email: user.email,
      userType: user.userType,
      role: user.role,
      contact_phone: user.contact_phone,
      avatar: user.avatar,
      isActive: user.isActive,
      isDeleted: user.isDeleted,
      createdAt: user.createdAt,
    }));

    res.status(200).json({
      message: 'Users retrieved successfully',
      users: usersResponse,
      count: usersResponse.length,
    });
  } catch (err) {
    console.error('List users error:', err);
    res
      .status(500)
      .json({ error: 'Failed to fetch users', details: err.message });
  }
};

// Facebook OAuth signup
export const facebookSignup = async (req, res) => {
  try {
    const { accessToken, role } = req.body;

    if (!accessToken) {
      return res
        .status(400)
        .json({ error: 'Facebook access token is required' });
    }

    // Verify Facebook token
    const facebookUser = await verifyFacebookToken(accessToken);

    if (!facebookUser.email) {
      return res.status(400).json({ error: 'Email is required from Facebook' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: facebookUser.email });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: 'User with this email already exists' });
    }

    // Determine the user type and role
    const userRole = role || 'client';
    const userType = role || 'client';

    // Create base user data
    const userData = {
      firstName: facebookUser.name?.split(' ')[0] || '',
      lastName: facebookUser.name?.split(' ').slice(1).join(' ') || '',
      fullName: facebookUser.name,
      displayName: facebookUser.name,
      email: facebookUser.email,
      avatar: facebookUser.picture?.data?.url,
      userType: userType,
      role: userRole,
      isEmailVerified: true,
      isActive: true,
      facebookId: facebookUser.id,
      authProvider: 'facebook',
    };

    // Import role-specific models
    let UserModel = User;
    if (userRole === 'client') {
      const { default: Client } = await import('../../models/user/Client.js');
      UserModel = Client;
      // For clients, set profileComplete to false so they can add phone later
      userData.profileComplete = false;
    } else if (userRole === 'lawyer') {
      const { default: Lawyer } = await import('../../models/user/Lawyer.js');
      UserModel = Lawyer;
      // For lawyers, set profileComplete to false so they can complete profile later
      userData.profileComplete = false;
    } else if (userRole === 'firm') {
      const { default: Firm } = await import('../../models/user/Firm.js');
      UserModel = Firm;
      // For firms, set profileComplete to false so they can complete profile later
      userData.profileComplete = false;
    }

    // Create new user with the appropriate model
    const newUser = new UserModel(userData);
    await newUser.save();

    // Generate JWT token
    const token = newUser.generateAuthToken();

    res.status(201).json({
      message: 'Facebook signup successful',
      token,
      user: {
        _id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        fullName: newUser.fullName,
        displayName: newUser.displayName,
        email: newUser.email,
        userType: newUser.userType,
        role: newUser.role,
        avatar: newUser.avatar,
        isEmailVerified: newUser.isEmailVerified,
        isActive: newUser.isActive,
        profileComplete: newUser.profileComplete,
      },
    });
  } catch (error) {
    console.error('Facebook signup error:', error);
    res
      .status(500)
      .json({ error: 'Facebook signup failed', details: error.message });
  }
};

// Facebook OAuth login
export const facebookLogin = async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res
        .status(400)
        .json({ error: 'Facebook access token is required' });
    }

    // Verify Facebook token
    const facebookUser = await verifyFacebookToken(accessToken);

    if (!facebookUser.email) {
      return res.status(400).json({ error: 'Email is required from Facebook' });
    }

    // Find user by email
    // Find user by email
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user) {
      return res
        .status(404)
        .json({ message: 'User not found. Please sign up first.' });
    }

    // Update Facebook ID and avatar if not set
    let updated = false;
    if (!user.facebookId) {
      user.facebookId = facebookUser.id;
      user.authProvider = 'facebook';
      updated = true;
    }

    // Update avatar if available and different
    if (
      facebookUser.picture?.data?.url &&
      user.avatar !== facebookUser.picture.data.url
    ) {
      user.avatar = facebookUser.picture.data.url;
      updated = true;
    }

    // Save if any updates were made
    if (updated) {
      await user.save();
    }

    // Generate JWT token
    const token = user.generateAuthToken();

    res.status(200).json({
      message: 'Facebook login successful',
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        displayName: user.displayName,
        email: user.email,
        userType: user.userType,
        role: user.role,
        avatar: user.avatar,
        isEmailVerified: user.isEmailVerified,
        isActive: user.isActive,
        profileComplete: user.profileComplete,
      },
    });
  } catch (error) {
    console.error('Facebook login error:', error);
    res
      .status(500)
      .json({ error: 'Facebook login failed', details: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const allowedFields = [
      'phone', 'contact_phone', 'address', 'bio',
      'specialization', 'yearsOfExperience', 'consultationFee',
      'location', 'availability', 'language', 'testimonials'
    ];

    const filteredUpdateData = {};
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key) && updateData[key] !== undefined) {
        filteredUpdateData[key] = updateData[key];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      filteredUpdateData,
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userResponse = {
      _id:              updatedUser._id,
      employeeId:       updatedUser.employeeId,
      firstName:        updatedUser.firstName,
      lastName:         updatedUser.lastName,
      fullName:         updatedUser.fullName,
      displayName:      updatedUser.displayName,
      email:            updatedUser.email,
      userType:         updatedUser.userType,
      role:             updatedUser.role,
      contact_phone:    updatedUser.contact_phone,
      phone:            updatedUser.phone,
      avatar:           updatedUser.avatar,
      bio:              updatedUser.bio,
      address:          updatedUser.address,
      isEmailVerified:  updatedUser.isEmailVerified,
      isActive:         updatedUser.isActive,
      createdAt:        updatedUser.createdAt,
      updatedAt:        updatedUser.updatedAt
    };

    if (updatedUser.userType === 'attorney' || updatedUser.role === 'lawyer') {
      userResponse.barNumber         = updatedUser.barNumber;
      userResponse.yearsOfExperience = updatedUser.yearsOfExperience;
      userResponse.practiceAreas     = updatedUser.practiceAreas;
      userResponse.specialties       = updatedUser.specialties;
      userResponse.specialization    = updatedUser.specialization;
      userResponse.consultationFee   = updatedUser.consultationFee;
      userResponse.location          = updatedUser.location;
      userResponse.availability      = updatedUser.availability;
      userResponse.language          = updatedUser.language;
      userResponse.testimonials      = updatedUser.testimonials;
    }

    res.json({ 
      message: 'Profile updated successfully',
      user: userResponse
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      error: 'Failed to update profile', 
      details: error.message 
    });
  }
};

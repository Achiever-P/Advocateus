import jwt from 'jsonwebtoken';
import LawFirm from '../../models/legal/LawFirm.js';
import Notification from '../../models/legal/Notification.js';
import User from '../../models/user.js';
import Firm from '../../models/user/Firm.js';

// Create a new law firm
export const createLawFirm = async (req, res) => {
  try {
    // 1. Create the law firm (with all required fields)
    const lawFirm = await LawFirm.create({
      name: req.body.firmName,
      // Add more fields if LawFirm model is extended in the future
    });

    // 2. Create the admin user for the law firm (Firm discriminator)
    const {
      email,
      password,
      adminName,
      firstName,
      lastName,
      contact_phone,
      firmName,
      firmAddress,
      regNumber,
      cityState,
      website,
      barNumber,
      yearsOfExperience,
      specialties,
      phone,
    } = req.body;
    if (
      !email ||
      !password ||
      !adminName ||
      !firstName ||
      !lastName ||
      !contact_phone ||
      !firmName ||
      !firmAddress ||
      !regNumber ||
      !cityState ||
      !barNumber ||
      !yearsOfExperience ||
      !specialties ||
      !phone
    ) {
      return res.status(400).json({
        error: 'All required fields must be provided for law firm admin user.',
      });
    }
    const existingUser = await Firm.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: 'A user with this email already exists.' });
    }
    const adminUser = await Firm.create({
      email,
      password,
      role: 'firm',
      lawFirm: lawFirm._id,
      isEmailVerified: false,
      isActive: true,
      isDeleted: false,
      firstName,
      lastName,
      contact_phone,
      firmName,
      firmAddress,
      regNumber,
      cityState,
      website,
      barNumber,
      yearsOfExperience: yearsOfExperience,
      specialties: specialties,
      name: adminName,
      phone: phone,
    });

    // 3. Add the admin user to the law firm's members
    lawFirm.members.push(adminUser._id);
    await lawFirm.save();

    // 4. Generate JWT token
    const token = jwt.sign(
      { id: adminUser._id, role: adminUser.role, lawFirm: lawFirm._id },
      process.env.JWT_SECRET || 'your_secret_key',
      { expiresIn: '24h' }
    );

    // 5. Return token and user (like client/lawyer signup)
    return res
      .status(201)
      .json({ success: true, user: adminUser, token, lawFirm });
  } catch (err) {
    res.status(400).json({
      error: err.message || 'Failed to create law firm and admin user',
    });
  }
};

// Update law firm details
export const updateLawFirm = async (req, res) => {
  try {
    const updatedFirm = await LawFirm.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedFirm);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update law firm' });
  }
};

// GET law firm by ID
export const getLawFirmById = async (req, res) => {
  try {
    const lawFirm = await LawFirm.findById(req.params.id);
    if (!lawFirm) return res.status(404).json({ error: 'Law firm not found' });
    res.json(lawFirm);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Invite users to law firm
export const inviteUserToFirm = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.body.userId, {
      lawFirm: req.params.id,
    });
    // Create invite notification for the user
    await Notification.create({
      lawyerId: req.body.userId,
      title: 'Law Firm Invitation',
      message: `You have been invited to join a law firm. Please accept or reject the invitation.`,
      type: 'invite',
      status: 'pending',
      isUrgent: true,
    });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: 'Failed to invite user' });
  }
};

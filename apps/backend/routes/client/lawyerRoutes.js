import express from 'express';
import Employee from '../../models/user/Employee.js';
import Lawyer from '../../models/user/Lawyer.js';
import onlineLawyers from '../../utils/legal/onlineLawyers.js';
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';

import moment from 'moment';
import * as lawyerController from '../../controllers/client/lawyerController.js';

const router = express.Router();

// ============================
// Get single lawyer by ID
// ============================
router.get('/:id', async (req, res) => {
  try {
    // Try to find in both Employee and Lawyer models
    const [employee, lawyer] = await Promise.all([
      Employee.findById(req.params.id).lean(),
      Lawyer.findById(req.params.id).lean()
    ]);

    const foundUser = employee || lawyer;
    if (!foundUser) {
      return res.status(404).json({ message: 'Lawyer not found' });
    }


    const lawyerData = {
      id: foundUser._id,
      name: `${foundUser.firstName || ''} ${foundUser.lastName || ''}`.trim(),
      specialties: foundUser.specialties || [],
      rating: foundUser.rating || 4.5,
      reviewsCount: foundUser.reviewsCount || 0,
      yearsOfExperience: foundUser.yearsOfExperience || 0,
      consultationFee: foundUser.consultationFee || 0,
      profileImage: foundUser.profileImage || foundUser.avatar || '/default-avatar.png',
      email: foundUser.email,
      phone: foundUser.contact_phone || '',
      barNumber: foundUser.barNumber || '',
      firmId: foundUser.firmId || null,
      isOnline: onlineLawyers.has(foundUser._id.toString()),
      // Professional details
      location: foundUser.location,
      availability: foundUser.availability,
      specialization: foundUser.specialization,
      language: foundUser.language,
      bio: foundUser.bio,
      testimonials: foundUser.testimonials

    };

    res.json(lawyerData);
  } catch (err) {
    console.error('Error fetching single lawyer:', err);
    res
      .status(500)
      .json({ message: 'Failed to fetch lawyer', error: err.message });
  }
});

// ============================
// Get lawyer availability (by date → day_of_week) - FIXED
// ============================
router.get('/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) {
      return res
        .status(400)
        .json({ message: 'Date query param is required (YYYY-MM-DD)' });
    }

    const availability = await LawyerAvailability.findOne({
      lawyerId: id,
      date,
    }).lean();

    if (
      !availability ||
      !availability.slots ||
      availability.slots.length === 0
    ) {
      return res.json({ lawyerId: id, slots: [] });
    }

    const formattedSlots = availability.slots.map((slotString) => {
      const [time, type] = slotString.split('|');
      return { start: time, mode: type, original: slotString };
    });

    res.json({
      lawyerId: id,
      slots: formattedSlots,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to fetch availability', error: err.message });
  }
});

// ============================
// Get all lawyers (employees + lawyers)
// ============================
router.get('/', async (req, res) => {
  try {

    // Fetch both employees and lawyers
    const [employees, lawyers] = await Promise.all([
      Employee.find({}).lean(),
      Lawyer.find({}).lean()
    ]);

    // Map employees
    const mappedEmployees = employees.map(employee => ({

      id: employee._id,
      name: `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
      specialties: employee.specialties || [],
      rating: employee.rating || 4.5,
      reviewsCount: employee.reviewsCount || 0,
      yearsOfExperience: employee.yearsOfExperience || 0,
      consultationFee: employee.consultationFee || 0,
      profileImage:
        employee.profileImage || employee.avatar || '/default-avatar.png',
      email: employee.email,
      phone: employee.contact_phone || '',
      barNumber: employee.barNumber || '',
      firmId: employee.firmId || null,
      isOnline: onlineLawyers.has(employee._id.toString()),
      // Professional details
      location: employee.location,
      availability: employee.availability,
      specialization: employee.specialization,
      language: employee.language,
      bio: employee.bio,
      testimonials: employee.testimonials,
      weeklyAvailability: employee.weeklyAvailability || undefined
    }));

    // Map lawyers
    const mappedLawyers = lawyers.map(lawyer => {
      console.log('Mapping lawyer:', {
        id: lawyer._id,
        name: `${lawyer.firstName || ''} ${lawyer.lastName || ''}`.trim(),
        consultationFee: lawyer.consultationFee,
        location: lawyer.location,
        availability: lawyer.availability
      });
      
      return {
        id: lawyer._id,
        name: `${lawyer.firstName || ''} ${lawyer.lastName || ''}`.trim(),
        specialties: lawyer.specialties || [],
        rating: lawyer.rating || 4.5,
        reviewsCount: lawyer.reviewsCount || 0,
        yearsOfExperience: lawyer.yearsOfExperience || 0,
        consultationFee: lawyer.consultationFee || 0,
        profileImage: lawyer.profileImage || lawyer.avatar || '/default-avatar.png',
        email: lawyer.email,
        phone: lawyer.contact_phone || '',
        barNumber: lawyer.barNumber || '',
        firmId: lawyer.firmId || null,
        isOnline: onlineLawyers.has(lawyer._id.toString()),
        // Professional details
        location: lawyer.location,
        availability: lawyer.availability,
        specialization: lawyer.specialization,
        language: lawyer.language,
        bio: lawyer.bio,
        testimonials: lawyer.testimonials,
        weeklyAvailability: lawyer.weeklyAvailability || undefined
      };
    });

    // Combine both arrays
    const allLawyers = [...mappedEmployees, ...mappedLawyers];

    res.json({ lawyers: allLawyers, total: allLawyers.length });
  } catch (err) {
    console.error('Error fetching lawyers:', err);

    res.status(500).json({ message: 'Failed to fetch lawyers', error: err.message });

  }
});

// ============================
// Book appointment
// ============================
router.post('/appointments/book', lawyerController.bookAppointment);

export default router;

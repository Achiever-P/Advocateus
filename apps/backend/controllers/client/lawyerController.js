// controllers/client/lawyerController.js
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';
import Appointment from '../../models/Appointment.js';
import User from '../../models/user.js';
import moment from 'moment';

// ✅ Book Appointment
export async function bookAppointment(req, res) {
  try {
    // accept camelCase & snake_case from frontend
    const lawyerId = req.body.lawyerId || req.body.lawyer_id;
    const clientId = req.user?._id?.toString() || req.body.clientId;
    const date = req.body.date;
    const time = req.body.time || req.body.slot; // "10:00"
    const typeInput = req.body.type; // "in-person" or "inperson"
    const original = req.body.original; // optional "HH:mm|in-person"
    const notes = req.body.notes || '';

    if (
      !lawyerId ||
      !date ||
      (!original && (!time || !typeInput)) ||
      !clientId
    ) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Normalize date -> weekday
    const m = moment(date, ['YYYY-MM-DD', 'DD-MM-YYYY'], true);
    if (!m.isValid()) {
      return res.status(400).json({ message: 'Invalid date format' });
    }
    const dayOfWeek = m.day(); // 0..6

    // Find availability for that weekday
    const availability = await LawyerAvailability.findOne({
      lawyer_id: lawyerId,
      day_of_week: dayOfWeek,
    });

    if (!availability || !Array.isArray(availability.available_slots)) {
      return res
        .status(404)
        .json({ message: 'No availability found for this date' });
    }

    // Build the exact slot key as stored in DB
    const normalizeType = (s) => {
      if (!s) return s;
      return s.toLowerCase() === 'inperson' ? 'in-person' : s;
    };

    let requestedSlot = original; // prefer exact if provided
    if (!requestedSlot) {
      requestedSlot = `${time}|${normalizeType(typeInput)}`; // e.g. "10:00|in-person"
    }

    // Ensure the slot exists
    if (!availability.available_slots.includes(requestedSlot)) {
      return res.status(400).json({ message: 'Selected slot not available' });
    }

    // Prevent double booking
    const [slotTime, slotType] = requestedSlot.split('|');
    const existing = await Appointment.findOne({
      lawyerId,
      date: m.format('YYYY-MM-DD'),
      time: slotTime,
      type: slotType,
    });
    if (existing) {
      return res.status(400).json({ message: 'Slot already booked' });
    }

    // Create appointment (pending)
    const newAppointment = new Appointment({
      lawyerId,
      clientId,
      date: m.format('YYYY-MM-DD'),
      time: slotTime,
      type: slotType, // "video" or "in-person"
      notes,
      status: 'pending',
    });
    await newAppointment.save();

    // Remove slot from availability
    availability.available_slots = availability.available_slots.filter(
      (s) => s !== requestedSlot
    );
    await availability.save();

    return res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: newAppointment,
    });
  } catch (err) {
    console.error('Error booking appointment:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}
// ✅ Fetch Lawyer Availability
export async function getLawyerAvailability(req, res) {
  try {
    const { lawyerId } = req.params;
    const { date } = req.query;

    if (!lawyerId || !date) {
      return res.status(400).json({ message: 'Missing lawyerId or date' });
    }

    // find availability for that lawyer + date
    const availability = await LawyerAvailability.findOne({ lawyerId, date });

    if (!availability) {
      return res.status(200).json({ slots: [] }); // return empty instead of error
    }

    return res.status(200).json({ slots: availability.slots });
  } catch (err) {
    console.error('Error fetching availability:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

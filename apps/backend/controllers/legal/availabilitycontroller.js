// src/controllers/availabilityController.js
import dayjs from 'dayjs';
import tz from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import Appointment from '../../models/Appointment.js';
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';

dayjs.extend(utc);
dayjs.extend(tz);

// Helper: build JS Date from date string, time string, and timezone
const makeDateTime = (dateISO, timeStr, timeZone) =>
  dayjs.tz(`${dateISO}T${timeStr}`, timeZone).toDate();

/**
 * GET /availability/:lawyerId?date=YYYY-MM-DD
 * Returns: { slots: [ { start: "HH:mm", end: "HH:mm", mode: "video" }, … ] }
 */
export const getAvailability = async (req, res) => {
  const { lawyerId } = req.params;
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ message: 'Missing ?date=YYYY-MM-DD' });
  }
  // Validate lawyerId is a valid ObjectId to avoid cast exception
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(String(lawyerId));
  if (!isValidObjectId) {
    return res.status(400).json({ message: 'Invalid lawyerId' });
  }

  try {
    // 1) Load availability template for that weekday
    const dayOfWeek = dayjs(date).day(); // 0=Sunday…6=Saturday
    const availDoc = await LawyerAvailability.findOne({
      lawyer_id: lawyerId,
      day_of_week: dayOfWeek,
    });
    if (!availDoc) {
      return res.json({ slots: [] });
    }

    // 2) Fetch existing appointments that overlap that date
    const dayStart = new Date(`${date}T00:00:00Z`);
    const dayEnd = new Date(`${date}T23:59:59Z`);
    const busy = await Appointment.find({
      lawyer_id: lawyerId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { start_datetime: { $lt: dayEnd }, end_datetime: { $gt: dayStart } },
      ],
    }).select('start_datetime end_datetime mode');

    // 3) Build free slots by subtracting busy from template
    const freeSlots = availDoc.available_slots
      .map((slotStr) => {
        // slotStr e.g. "10:00|video" or just "10:00"
        const [time, mode] = slotStr.split('|');
        const effectiveMode = mode || 'in-person'; // Default to 'in-person' if mode is missing

        // assume 30m default
        const start = makeDateTime(date, time, availDoc.timezone || 'UTC');
        const end = dayjs(start).add(30, 'minute').toDate();

        // check overlap
        const isBusy = busy.some(
          (appt) => appt.start_datetime < end && appt.end_datetime > start
        );
        return isBusy
          ? null
          : {
              start: time,
              end: dayjs(end).format('HH:mm'),
              mode: effectiveMode,
            };
      })
      .filter(Boolean);

    return res.json({ slots: freeSlots });
  } catch (err) {
    console.error('getAvailability error:', err);
    return res.status(500).json({ message: 'Failed to load availability' });
  }
};

export const setAvailability = async (req, res) => {
  const { lawyer_id, day_of_week, available_slots, timezone } = req.body;
  // Upsert so you can call multiple times:
  const doc = await LawyerAvailability.findOneAndUpdate(
    { lawyer_id, day_of_week },
    { available_slots, timezone, lawyer_id },
    { upsert: true, new: true }
  );
  res.json({ success: true, availability: doc });
};

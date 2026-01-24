// src/controllers/calendarEventController.js

import Joi from 'joi';
import { v4 as uuidv4 } from 'uuid';
import EventModel from '../models/modal.Event.js';

// Validation: client only needs to send title, date, plus optional fields
const createSchema = Joi.object({
  title: Joi.string().required(),
  date: Joi.date().required(),
  case_id: Joi.string().optional(),
  type: Joi.string()
    .valid('court', 'meeting', 'appointment', 'personal', 'event', 'task')
    .optional(),
  participants: Joi.array().items(Joi.string()).optional(),
  repeat: Joi.string().valid('none', 'daily', 'weekly', 'monthly').optional(),
  reminder_time: Joi.string().optional(),
  language: Joi.string().optional(),
  notes: Joi.string().allow('').optional(),
  // Add new fields for calendar events/tasks
  startTime: Joi.string().optional(),
  endTime: Joi.string().optional(),
  description: Joi.string().allow('').optional(),
  location: Joi.string().allow('').optional(),
});

const updateSchema = createSchema
  .fork(
    [
      'title',
      'date',
      'case_id',
      'type',
      'participants',
      'repeat',
      'reminder_time',
      'language',
      'notes',
    ],
    (field) => field.optional()
  )
  .min(1);

/**
 * Create a new event
 * POST /calendar/events
 */
export const createEvent = async (req, res) => {
  const { error, value } = createSchema.validate(req.body);
  if (error)
    return res.status(400).json({ success: false, error: error.details });

  try {
    const ev = new EventModel({
      event_id: uuidv4(),
      // fall back to req.user.id if employeeId isn't set
      user_id: req.user.employeeId ?? req.user.id,
      ...value, // This will now include startTime, endTime, description, location, type, etc.
    });
    await ev.save();
    return res.status(201).json({ success: true, data: ev });
  } catch (err) {
    console.error('createEvent error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Failed to create event' });
  }
};

/**
 * List events
 * GET /calendar/events
 */
export const getEvent = async (req, res) => {
  try {
    // Filter by employeeId
    const filter = { user_id: req.user.employeeId };
    const events = await EventModel.find(filter).sort({ date: 1 });
    return res.json({ success: true, data: events });
  } catch (err) {
    console.error('getEvent error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Failed to fetch events' });
  }
};

/**
 * Update an event
 * PUT /calendar/events/:id
 */
export const updateEvent = async (req, res) => {
  const { error, value } = updateSchema.validate(req.body);
  if (error)
    return res.status(400).json({ success: false, error: error.details });

  try {
    const filter = {
      event_id: req.params.id,
      user_id: req.user.employeeId,
    };
    const ev = await EventModel.findOneAndUpdate(filter, value, { new: true });
    if (!ev) {
      return res
        .status(404)
        .json({ success: false, message: 'Not found or access denied' });
    }
    return res.json({ success: true, data: ev });
  } catch (err) {
    console.error('updateEvent error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Failed to update event' });
  }
};

/**
 * Delete an event
 * DELETE /calendar/events/:id
 */
export const deleteEvent = async (req, res) => {
  try {
    const filter = {
      event_id: req.params.id,
      user_id: req.user.employeeId,
    };
    const ev = await EventModel.findOneAndDelete(filter);
    if (!ev) {
      return res
        .status(404)
        .json({ success: false, message: 'Not found or access denied' });
    }
    return res.json({ success: true, data: ev });
  } catch (err) {
    console.error('deleteEvent error:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Failed to delete event' });
  }
};

import { OAuth2Client } from 'google-auth-library';
import { google } from 'googleapis';
import Causelist from '../models/legal/Causelist.js';
import { ApiError } from '../utils/legal/ApiError.js';
import { asyncHandler } from '../utils/legal/asyncHandler.js';

// Google OAuth2 setup
const oauth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  'http://localhost:5001/api/v1/auth/google/callback'
);
const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

/**
 * Helper to parse a "HH:mm" hearing_time into an ISO string on a given date.
 * Falls back gracefully if hearing_time is missing or malformed.
 */
function buildDateTime(dateObj, hearingTime) {
  if (!hearingTime || !/^\d{2}:\d{2}$/.test(hearingTime)) {
    return dateObj.toISOString();
  }
  const [hh, mm] = hearingTime.split(':').map(Number);
  const dt = new Date(dateObj);
  dt.setHours(hh, mm, 0, 0);
  return dt.toISOString();
}

// 1) Fetch causelists (with optional filters)
export const getCauselists = asyncHandler(async (req, res) => {
  const { role, _id: userId } = req.user;
  const { court_name, case_number, startDate, endDate } = req.query;

  const query = {};
  if (role !== 'admin') {
    query.assigned_to = userId;
  }
  if (court_name) query.court_name = court_name;
  if (case_number) query.case_number = case_number;
  if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  const causelists = await Causelist.find(query)
    .populate('assigned_to', 'name contact_email')
    .sort({ date: 1 });

  res.status(200).json({
    success: true,
    data: causelists,
    message: 'Causelists fetched successfully',
  });
});

// 2) Quick period view: today, tomorrow, this-week, next-week, custom
export const getCauselistsByPeriod = asyncHandler(async (req, res) => {
  const { period } = req.params;
  const { role, _id: userId } = req.user;

  const query = {};
  if (role !== 'admin') {
    query.assigned_to = userId;
  }

  const now = new Date();
  let startDate, endDate;

  switch (period) {
    case 'today':
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
      break;

    case 'tomorrow': {
      const t = new Date();
      t.setDate(t.getDate() + 1);
      startDate = new Date(t.setHours(0, 0, 0, 0));
      endDate = new Date(t.setHours(23, 59, 59, 999));
      break;
    }

    case 'this-week': {
      const first = new Date(now);
      first.setDate(first.getDate() - first.getDay());
      first.setHours(0, 0, 0, 0);
      startDate = first;
      const last = new Date(first);
      last.setDate(first.getDate() + 6);
      last.setHours(23, 59, 59, 999);
      endDate = last;
      break;
    }

    case 'next-week': {
      const first = new Date(now);
      first.setDate(first.getDate() + (7 - first.getDay()));
      first.setHours(0, 0, 0, 0);
      startDate = first;
      const last = new Date(first);
      last.setDate(first.getDate() + 6);
      last.setHours(23, 59, 59, 999);
      endDate = last;
      break;
    }

    case 'custom': {
      const { startDate: qsStart, endDate: qsEnd } = req.query;
      if (!qsStart || !qsEnd) {
        throw new ApiError(
          400,
          'Must supply both startDate and endDate for custom period'
        );
      }
      startDate = new Date(qsStart);
      endDate = new Date(qsEnd);
      endDate.setHours(23, 59, 59, 999);
      break;
    }

    default:
      throw new ApiError(400, 'Invalid period specified');
  }

  // apply date filter
  query.date = { $gte: startDate, $lte: endDate };

  const causelists = await Causelist.find(query)
    .populate('assigned_to', 'name contact_email')
    .sort({ date: 1 });

  res.status(200).json({
    success: true,
    data: causelists,
    message: `Causelists for ${period} fetched successfully`,
  });
});

// 3) Create new causelist
export const createCauselist = asyncHandler(async (req, res) => {
  const { role, _id: userId } = req.user;
  if (!['lawyer', 'admin'].includes(role)) {
    throw new ApiError(403, 'Only lawyers and admins can create causelists');
  }

  const causelist = await Causelist.create({
    ...req.body,
    assigned_to: userId,
    lawfirm_id: null,
  });

  res.status(201).json({
    success: true,
    data: causelist,
    message: 'Causelist created successfully',
  });
});

// 4) Update status or add a comment
export const updateCauselist = asyncHandler(async (req, res) => {
  const { causelistId } = req.params;
  const { status, comment } = req.body;
  const { _id: userId, role } = req.user;

  const cl = await Causelist.findById(causelistId);
  if (!cl) throw new ApiError(404, 'Causelist not found');
  if (cl.assigned_to.toString() !== userId.toString() && role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this causelist');
  }

  if (status) cl.status = status;
  if (comment) cl.comments.push({ text: comment, addedBy: userId });

  await cl.save();

  res.status(200).json({
    success: true,
    data: cl,
    message: 'Causelist updated successfully',
  });
});

// 5) Sync a causelist entry to Google Calendar
export const syncCauselistWithCalendar = asyncHandler(async (req, res) => {
  const { causelistId } = req.params;
  const { _id: userId, calendar_credentials } = req.user;

  const cl = await Causelist.findById(causelistId).populate('assigned_to');
  if (!cl) throw new ApiError(404, 'Causelist not found');
  if (
    cl.assigned_to._id.toString() !== userId.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not authorized to sync this causelist');
  }
  if (!calendar_credentials?.accessToken) {
    throw new ApiError(
      400,
      'Google Calendar credentials not found for this user'
    );
  }

  // set tokens
  oauth2Client.setCredentials({
    access_token: calendar_credentials.accessToken,
    refresh_token: calendar_credentials.refreshToken,
    expiry_date: calendar_credentials.expiry_date,
  });

  // build event
  const event = {
    summary: `Hearing: ${cl.case_title}`,
    description: [
      `Court: ${cl.court_name}`,
      `Case Number: ${cl.case_number}`,
      `Petitioner: ${cl.petitioner}`,
      `Respondent: ${cl.respondent}`,
    ].join('\n'),
    start: {
      dateTime: buildDateTime(cl.date, cl.hearing_time),
      timeZone: req.user.timezone || 'Asia/Kolkata',
    },
    end: {
      // default to 1-hour duration
      dateTime: new Date(
        new Date(buildDateTime(cl.date, cl.hearing_time)).getTime() +
          60 * 60 * 1000
      ).toISOString(),
      timeZone: req.user.timezone || 'Asia/Kolkata',
    },
  };

  try {
    // attempt to insert; will auto-refresh if expired
    const calendarEvent = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    cl.calendar_event_id = calendarEvent.data.id;
    await cl.save();

    res.status(200).json({
      success: true,
      data: cl,
      message: 'Causelist synced with Google Calendar',
    });
  } catch (err) {
    // If token expired, try refreshing once
    if (err.code === 401 || /invalid_grant/i.test(err.message)) {
      await oauth2Client.refreshAccessToken();
      const retry = await calendar.events.insert({
        calendarId: 'primary',
        resource: event,
      });
      cl.calendar_event_id = retry.data.id;
      await cl.save();
      return res.status(200).json({
        success: true,
        data: cl,
        message: 'Causelist synced on retry after token refresh',
      });
    }
    // otherwise bubble up
    throw new ApiError(502, `Google Calendar error: ${err.message}`);
  }
});

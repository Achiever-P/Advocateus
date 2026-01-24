// src/routes/calendarRoutes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';
import CalendarEvent from '../models/client/CalendarEvent.js';
import User from '../models/user.js';
import {
  createCalendarEvent,
  deleteCalendarEvent as gDeleteEvent,
  updateCalendarEvent as gUpdateEvent,
} from '../services/googleCalendarService.js';

const router = express.Router();

// 1) All calendar routes require a valid JWT
router.use(verifyJwt);

// Normalize incoming timezone names to IANA canonical ones Google expects
function normalizeTimeZone(tz) {
  if (!tz || typeof tz !== 'string') return 'Asia/Kolkata';
  // Common Windows/legacy aliases map
  const map = {
    'Asia/Calcutta': 'Asia/Kolkata',
    'Asia/Katmandu': 'Asia/Kathmandu',
    'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  };
  const trimmed = tz.trim();
  return map[trimmed] || trimmed;
}

function formatInTimeZone(date, tz) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .formatToParts(date)
      .reduce((acc, p) => {
        acc[p.type] = p.value;
        return acc;
      }, {});
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  } catch {
    // Fallback to naive slice if Intl fails
    return new Date(date).toISOString().slice(0, 16);
  }
}

/**
 * GET /api/calendar/events
 * • Clients, Lawyers & Admins see their own events
 */
router.get(
  '/events',
  requireRoles('client', 'lawyer', 'admin', 'employee', 'firm'),
  async (req, res) => {
    try {
      // Always default to own events; add firm scoping if available
      const firmId =
        req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);
      const filter = { user_id: String(req.user._id) };
      if (firmId) filter.firmId = firmId;
      const events = await CalendarEvent.find(filter).sort({ date: 1 });
      return res.json(events);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch events' });
    }
  }
);

/**
 * GET /api/calendar/events/all
 * • Only Lawyers & Admins get a global view
 */
router.get(
  '/events/all',
  // Restrict global view strictly to admin/firm
  requireRoles('admin', 'firm'),
  async (req, res) => {
    try {
      // Admins can see everything; firms only within their firm
      const firmId =
        req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);
      const filter =
        req.user.role === 'admin'
          ? {}
          : firmId
            ? { firmId }
            : { user_id: String(req.user._id) };
      const events = await CalendarEvent.find(filter).sort({ date: 1 });
      return res.json(events);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch all events' });
    }
  }
);

/**
 * POST /api/calendar/events
 * • Clients, Lawyers & Admins can create their own events
 */
router.post(
  '/events',
  requireRoles('client', 'lawyer', 'attorney', 'admin', 'firm', 'employee'),
  async (req, res) => {
    try {
      console.log('[Calendar Events][CREATE] Entry:', {
        path: req.originalUrl,
        tzHeader: req.headers['x-timezone'],
        user: String(req.user?._id || ''),
        role: req.user?.role,
      });
      const {
        event_id,
        title,
        date,
        type,
        location,
        description,
        startTime,
        endTime,
      } = req.body;
      const firmId =
        req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);
      const event = new CalendarEvent({
        event_id,
        title,
        date,
        type,
        location,
        description,
        startTime,
        endTime,
        user_id: String(req.user._id),
        firmId: firmId || null,
      });
      await event.save();

      // If user linked Google Calendar, also push to Google
      try {
        const user = await User.findById(req.user._id).lean();
        const linked = !!user?.calendar_linked;
        const provider = user?.calendar_provider;
        const creds = user?.calendar_credentials || {};
        const hasAccess = !!creds.access_token;
        const hasRefresh = !!creds.refresh_token;
        console.log('[Calendar Sync][CREATE] user:', String(req.user._id), {
          linked,
          provider,
          hasAccess,
          hasRefresh,
        });
        if (linked && provider === 'google' && (hasAccess || hasRefresh)) {
          // Build Google event resource pinned to client timezone
          const tzHeader = req.headers['x-timezone'];
          const tzCandidate =
            typeof tzHeader === 'string' && tzHeader.length > 0
              ? tzHeader
              : user?.timezone || 'Asia/Kolkata';
          const tz = normalizeTimeZone(tzCandidate);
          const pad = (n) => String(n).padStart(2, '0');
          const addMinutesLocal = (ymdhm, mins) => {
            const y = parseInt(ymdhm.slice(0, 4), 10);
            const mo = parseInt(ymdhm.slice(5, 7), 10);
            const d = parseInt(ymdhm.slice(8, 10), 10);
            const H = parseInt(ymdhm.slice(11, 13), 10);
            const M = parseInt(ymdhm.slice(14, 16), 10);
            let tot = H * 60 + M + mins;
            let newD = d,
              newH = Math.floor(
                (((tot % (24 * 60)) + 24 * 60) % (24 * 60)) / 60
              ),
              newM = (((tot % (24 * 60)) + 24 * 60) % (24 * 60)) % 60;
            if (tot >= 24 * 60) newD += Math.floor(tot / (24 * 60));
            if (tot < 0) newD += Math.floor((tot - 24 * 60 + 1) / (24 * 60));
            return `${y}-${pad(mo)}-${pad(newD)}T${pad(newH)}:${pad(newM)}`;
          };
          let startObj;
          let endObj;
          if (startTime) {
            const startStr =
              typeof startTime === 'string'
                ? startTime.slice(0, 16)
                : formatInTimeZone(new Date(startTime), tz);
            const endStr = endTime
              ? typeof endTime === 'string'
                ? endTime.slice(0, 16)
                : formatInTimeZone(new Date(endTime), tz)
              : addMinutesLocal(startStr, 30);
            startObj = { dateTime: `${startStr}:00`, timeZone: tz };
            endObj = { dateTime: `${endStr}:00`, timeZone: tz };
          } else {
            const dateStr =
              typeof date === 'string'
                ? date.slice(0, 10)
                : new Date(date).toISOString().slice(0, 10);
            // next day in UTC to avoid drift for all-day
            const ms =
              Date.UTC(
                parseInt(dateStr.slice(0, 4), 10),
                parseInt(dateStr.slice(5, 7), 10) - 1,
                parseInt(dateStr.slice(8, 10), 10)
              ) +
              24 * 60 * 60 * 1000;
            const next = new Date(ms);
            const endDateStr = `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
            startObj = { date: dateStr };
            endObj = { date: endDateStr };
          }
          const resource = {
            summary: title,
            description,
            location: location || undefined,
            start: startObj,
            end: endObj,
          };
          console.log(
            '[Calendar Sync][CREATE] Inserting Google event with resource:',
            {
              summary: resource.summary,
              hasDescription: !!resource.description,
              location: resource.location,
              tz,
              start: resource.start,
              end: resource.end,
            }
          );
          const gEvent = await createCalendarEvent(
            user.calendar_credentials,
            resource
          );
          if (gEvent?.id) {
            event.google_event_id = gEvent.id;
            await event.save();
            console.log(
              '[Calendar Sync][CREATE] Google event created:',
              gEvent.id
            );
          } else {
            console.warn('[Calendar Sync][CREATE] No Google event id returned');
          }
        } else {
          console.log('[Calendar Sync][CREATE] Skipping Google sync:', {
            linked,
            provider,
            hasAccess,
            hasRefresh,
          });
        }
      } catch (e) {
        const details = e?.response?.data || e?.errors || e?.message;
        console.warn(
          '[Calendar Sync][CREATE] Failed to create Google event:',
          details
        );
      }
      return res.status(201).json(event);
    } catch (err) {
      console.error('Error creating event:', err);
      return res.status(500).json({ error: 'Failed to create event' });
    }
  }
);

/**
 * PUT /api/calendar/events/:event_id
 * • Owners (Clients/Lawyers) and Admins only
 */
router.put(
  '/events/:event_id',
  requireRoles('client', 'lawyer', 'attorney', 'admin', 'firm', 'employee'),
  async (req, res) => {
    try {
      console.log('[Calendar Events][UPDATE] Entry:', {
        path: req.originalUrl,
        tzHeader: req.headers['x-timezone'],
        user: String(req.user?._id || ''),
        role: req.user?.role,
      });
      const { event_id } = req.params;
      const event = await CalendarEvent.findOne({ event_id });
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      const firmId =
        req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);
      // enforce ownership for non-admins and firm scoping
      if (
        req.user.role !== 'admin' &&
        (String(event.user_id) !== String(req.user._id) ||
          (event.firmId && firmId && String(event.firmId) !== String(firmId)))
      ) {
        return res
          .status(403)
          .json({ error: 'Forbidden: cannot edit this event' });
      }
      Object.assign(event, req.body);
      await event.save();

      // If linked to Google, try to update remote event
      try {
        const user = await User.findById(req.user._id).lean();
        const linked = !!user?.calendar_linked;
        const provider = user?.calendar_provider;
        const creds = user?.calendar_credentials || {};
        const hasAccess = !!creds.access_token;
        const hasRefresh = !!creds.refresh_token;
        console.log('[Calendar Sync][UPDATE] user:', String(req.user._id), {
          linked,
          provider,
          hasAccess,
          hasRefresh,
          hasGoogleId: !!event.google_event_id,
        });
        if (
          linked &&
          provider === 'google' &&
          (hasAccess || hasRefresh) &&
          event.google_event_id
        ) {
          const tzHeader = req.headers['x-timezone'];
          const tzCandidate =
            typeof tzHeader === 'string' && tzHeader.length > 0
              ? tzHeader
              : user?.timezone || 'Asia/Kolkata';
          const tz = normalizeTimeZone(tzCandidate);
          const pad = (n) => String(n).padStart(2, '0');
          const addMinutesLocal = (ymdhm, mins) => {
            const y = parseInt(ymdhm.slice(0, 4), 10);
            const mo = parseInt(ymdhm.slice(5, 7), 10);
            const d = parseInt(ymdhm.slice(8, 10), 10);
            const H = parseInt(ymdhm.slice(11, 13), 10);
            const M = parseInt(ymdhm.slice(14, 16), 10);
            let tot = H * 60 + M + mins;
            let newD = d,
              newH = Math.floor(
                (((tot % (24 * 60)) + 24 * 60) % (24 * 60)) / 60
              ),
              newM = (((tot % (24 * 60)) + 24 * 60) % (24 * 60)) % 60;
            if (tot >= 24 * 60) newD += Math.floor(tot / (24 * 60));
            if (tot < 0) newD += Math.floor((tot - 24 * 60 + 1) / (24 * 60));
            return `${y}-${pad(mo)}-${pad(newD)}T${pad(newH)}:${pad(newM)}`;
          };
          let startObj;
          let endObj;
          const reqStart =
            typeof req.body.startTime === 'string'
              ? req.body.startTime.slice(0, 16)
              : null;
          const reqEnd =
            typeof req.body.endTime === 'string'
              ? req.body.endTime.slice(0, 16)
              : null;
          if (event.startTime || reqStart) {
            const startStr =
              reqStart || formatInTimeZone(new Date(event.startTime), tz);
            const endStr = reqEnd
              ? reqEnd
              : event.endTime
                ? formatInTimeZone(new Date(event.endTime), tz)
                : addMinutesLocal(startStr, 30);
            startObj = { dateTime: `${startStr}:00`, timeZone: tz };
            endObj = { dateTime: `${endStr}:00`, timeZone: tz };
          } else {
            const dateStr =
              typeof event.date === 'string'
                ? event.date.slice(0, 10)
                : new Date(event.date).toISOString().slice(0, 10);
            const ms =
              Date.UTC(
                parseInt(dateStr.slice(0, 4), 10),
                parseInt(dateStr.slice(5, 7), 10) - 1,
                parseInt(dateStr.slice(8, 10), 10)
              ) +
              24 * 60 * 60 * 1000;
            const next = new Date(ms);
            const endDateStr = `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
            startObj = { date: dateStr };
            endObj = { date: endDateStr };
          }
          const patch = {
            summary: event.title,
            description: event.description,
            location: event.location || undefined,
            start: startObj,
            end: endObj,
          };
          console.log(
            '[Calendar Sync][UPDATE] Patching Google event:',
            event.google_event_id,
            {
              summary: patch.summary,
              hasDescription: !!patch.description,
              location: patch.location,
              tz,
              start: patch.start,
              end: patch.end,
            }
          );
          await gUpdateEvent(
            event.google_event_id,
            patch,
            user.calendar_credentials
          );
        } else {
          console.log('[Calendar Sync][UPDATE] Skipping Google sync:', {
            linked,
            provider,
            hasAccess,
            hasRefresh,
            hasGoogleId: !!event.google_event_id,
          });
        }
      } catch (e) {
        const details = e?.response?.data || e?.errors || e?.message;
        console.warn(
          '[Calendar Sync][UPDATE] Failed to update Google event:',
          details
        );
      }
      return res.json(event);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update event' });
    }
  }
);

/**
 * DELETE /api/calendar/events/:event_id
 * • Owners (Clients/Lawyers) and Admins only
 */
router.delete(
  '/events/:event_id',
  requireRoles('client', 'lawyer', 'attorney', 'admin', 'firm', 'employee'),
  async (req, res) => {
    try {
      console.log('[Calendar Events][DELETE] Entry:', {
        path: req.originalUrl,
        user: String(req.user?._id || ''),
        role: req.user?.role,
      });
      const { event_id } = req.params;
      const event = await CalendarEvent.findOne({ event_id });
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      const firmId =
        req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);
      if (
        req.user.role !== 'admin' &&
        (String(event.user_id) !== String(req.user._id) ||
          (event.firmId && firmId && String(event.firmId) !== String(firmId)))
      ) {
        return res
          .status(403)
          .json({ error: 'Forbidden: cannot delete this event' });
      }
      // Attempt Google delete first if linked and event has a google_event_id
      try {
        const user = await User.findById(req.user._id).lean();
        const linked = !!user?.calendar_linked;
        const provider = user?.calendar_provider;
        const creds = user?.calendar_credentials || {};
        const hasAccess = !!creds.access_token;
        const hasRefresh = !!creds.refresh_token;
        console.log('[Calendar Sync][DELETE] user:', String(req.user._id), {
          linked,
          provider,
          hasAccess,
          hasRefresh,
          hasGoogleId: !!event.google_event_id,
        });
        if (
          linked &&
          provider === 'google' &&
          (hasAccess || hasRefresh) &&
          event.google_event_id
        ) {
          console.log(
            '[Calendar Sync][DELETE] Deleting Google event:',
            event.google_event_id
          );
          await gDeleteEvent(event.google_event_id, user.calendar_credentials);
        } else {
          console.log('[Calendar Sync][DELETE] Skipping Google delete:', {
            linked,
            provider,
            hasAccess,
            hasRefresh,
            hasGoogleId: !!event.google_event_id,
          });
        }
      } catch (e) {
        const details = e?.response?.data || e?.errors || e?.message;
        console.warn(
          '[Calendar Sync][DELETE] Failed to delete Google event:',
          details
        );
      }
      await event.remove();
      return res.json({ message: 'Event deleted' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete event' });
    }
  }
);

export default router;

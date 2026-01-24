// services/calendarSync.js
import { google } from 'googleapis';
import { createOAuthClient } from './googleCalendarService.disabled.js';

/**
 * Pushes a single event to the user's Google Calendar.
 */
export async function syncWithGoogleEvent(event) {
  const { calendar_credentials /* whatever fields you need */ } = event.user;
  const auth = createOAuthClient(calendar_credentials);
  const calendar = google.calendar({ version: 'v3', auth });

  // Map your Event model to Google’s event schema:
  const resource = {
    summary: event.title,
    description: event.description,
    start: event.start, // { dateTime, timeZone }
    end: event.end,
  };

  const res = await calendar.events.insert({
    calendarId: 'primary',
    resource,
  });

  return res.data;
}

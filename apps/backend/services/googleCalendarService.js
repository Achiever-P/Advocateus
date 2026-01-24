import { google } from 'googleapis';

function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CALENDAR_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CALENDAR_CLIENT_SECRET ||
      process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALENDAR_REDIRECT_URI || process.env.GOOGLE_REDIRECT_URI
  );
}

function setCredentialsFromUser(oauth2Client, user) {
  const creds = user?.calendarCredentials || {};
  const { accessToken, refreshToken, expiryDate } = creds;
  const tokens = {};
  if (accessToken) tokens.access_token = accessToken;
  if (refreshToken) tokens.refresh_token = refreshToken;
  if (expiryDate) tokens.expiry_date = expiryDate;
  oauth2Client.setCredentials(tokens);
}

function getCalendarClientForUser(user) {
  const oauth2Client = getOAuthClient();
  setCredentialsFromUser(oauth2Client, user);
  return google.calendar({ version: 'v3', auth: oauth2Client });
}

export async function createCalendarEventForUser(user, resource) {
  const calendar = getCalendarClientForUser(user);
  const res = await calendar.events.insert({
    calendarId: 'primary',
    resource,
  });
  return res.data; // contains id, htmlLink, etc.
}

export async function updateCalendarEventForUser(user, eventId, patch) {
  const calendar = getCalendarClientForUser(user);
  const res = await calendar.events.patch({
    calendarId: 'primary',
    eventId,
    resource: patch,
  });
  return res.data;
}

export async function deleteCalendarEventForUser(user, eventId) {
  const calendar = getCalendarClientForUser(user);
  await calendar.events.delete({
    calendarId: 'primary',
    eventId,
  });
  return true;
}

// --- Credential-based helpers used by appointment controller ---
function buildOAuthClientFromCredentials(credentials) {
  const oauth2Client = getOAuthClient();
  if (credentials) {
    const tokens = {};
    if (credentials.access_token)
      tokens.access_token = credentials.access_token;
    if (credentials.refresh_token)
      tokens.refresh_token = credentials.refresh_token;
    if (credentials.expiry_date) tokens.expiry_date = credentials.expiry_date;
    oauth2Client.setCredentials(tokens);
  }
  return oauth2Client;
}

export async function createCalendarEvent(credentials, resource) {
  const auth = buildOAuthClientFromCredentials(credentials);
  const calendar = google.calendar({ version: 'v3', auth });
  const res = await calendar.events.insert({
    calendarId: 'primary',
    resource,
  });
  return res.data;
}

export async function updateCalendarEvent(eventId, patch, credentials) {
  const auth = buildOAuthClientFromCredentials(credentials);
  const calendar = google.calendar({ version: 'v3', auth });
  const res = await calendar.events.patch({
    calendarId: 'primary',
    eventId,
    resource: patch,
  });
  return res.data;
}

export async function deleteCalendarEvent(eventId, credentials) {
  const auth = buildOAuthClientFromCredentials(credentials);
  const calendar = google.calendar({ version: 'v3', auth });
  await calendar.events.delete({
    calendarId: 'primary',
    eventId,
  });
  return true;
}

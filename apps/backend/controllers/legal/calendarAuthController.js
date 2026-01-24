// controllers/calendarAuthController.js
import {
  createOAuthClient,
  SCOPES,
} from '../services/googleCalendarService.disabled.js';

// You’ll need a short‐lived in‐memory or session store for state.
// Here we’re just using a simple Map for demo—swap in Redis or your session middleware in prod.
const oauthStateStore = new Map();

/**
 * GET /calendar/connect
 * Generates a Google OAuth consent URL and returns it as JSON.
 */
export const generateAuthURL = async (req, res) => {
  try {
    const oauth2Client = createOAuthClient();
    // Generate a random state to guard against CSRF
    const state = Math.random().toString(36).substring(2, 15);
    oauthStateStore.set(state, true);

    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent', // force refresh_token on repeated grants
      state,
    });

    return res.json({ url });
  } catch (err) {
    console.error('generateAuthURL error:', err);
    return res.status(500).json({ error: 'Failed to generate auth URL' });
  }
};

/**
 * GET /calendar/callback
 * Handles Google’s redirect, exchanges code for tokens, and saves them to req.user.
 */
export const handleCallback = async (req, res) => {
  try {
    const { code, state } = req.query;

    // 1) Validate state
    if (!state || !oauthStateStore.has(state)) {
      return res.status(400).json({ error: 'Invalid or missing OAuth state' });
    }
    oauthStateStore.delete(state);

    // 2) Exchange code for tokens
    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    // 3) Persist tokens to the user record
    //     (Assumes `req.user` is populated by your auth middleware)
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    user.calendar_credentials = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiryDate: tokens.expiry_date,
    };
    await user.save();

    // 4) Redirect back to your front-end
    return res.redirect(
      `${process.env.FRONTEND_URL}/settings?calendar=connected`
    );
  } catch (err) {
    console.error('handleCallback error:', err);
    return res.status(500).json({ error: 'Failed to complete OAuth flow' });
  }
};

# Facebook Login Setup Guide

## Prerequisites

1. **HTTPS Required**: Facebook Login only works on HTTPS or localhost
2. **Facebook Developer Account**: You need a Facebook Developer account
3. **Facebook App**: You need to create a Facebook App

## Step 1: Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "My Apps" → "Create App"
3. Choose "Consumer" as the app type
4. Fill in your app details
5. Note down your **App ID** and **App Secret**

## Step 2: Configure Your Facebook App

### Basic Settings

1. In your Facebook App dashboard, go to "Settings" → "Basic"
2. Add your domain to "App Domains"
3. Add your site URL to "Privacy Policy URL" (required)

### Facebook Login Product

1. Go to "Products" → "Facebook Login" → "Settings"
2. Add your OAuth redirect URIs:
   - `http://localhost:3000` (for development)
   - `https://yourdomain.com` (for production)
3. Save changes

## Step 3: Environment Variables

Create a `.env` file in your frontend directory:

```env
REACT_APP_FACEBOOK_APP_ID=your_facebook_app_id_here
```

## Step 4: Backend Configuration

Add these environment variables to your backend `.env`:

```env
FACEBOOK_APP_ID=your_facebook_app_id_here
FACEBOOK_APP_SECRET=your_facebook_app_secret_here
```

## Step 5: Run with HTTPS (Development)

For local development, run your React app with HTTPS:

### Windows (PowerShell):

```powershell
$env:HTTPS="true"; npm start
```

### Windows (Command Prompt):

```cmd
set HTTPS=true&&npm start
```

### macOS/Linux:

```bash
HTTPS=true npm start
```

## Step 6: Test Facebook Login

1. Start your backend server
2. Start your frontend with HTTPS
3. Navigate to your login/signup page
4. Click "Continue with Facebook"
5. Complete the Facebook login flow

## Troubleshooting

### Common Issues:

1. **"FB.login can no longer be called from http pages"**
   - Solution: Use HTTPS or localhost

2. **"Facebook App ID not configured"**
   - Solution: Set `REACT_APP_FACEBOOK_APP_ID` in your `.env` file

3. **"Invalid Facebook token"**
   - Solution: Check your Facebook App configuration and ensure the app is in "Live" mode

4. **"User not found"**
   - Solution: The user needs to sign up first, or the backend needs to handle auto-signup

### Facebook App Status:

- **Development Mode**: Only you and test users can use the app
- **Live Mode**: Anyone can use the app (requires Facebook review for public apps)

## Security Notes

1. Never expose your Facebook App Secret in frontend code
2. Always verify tokens on the backend
3. Use HTTPS in production
4. Implement proper error handling

## Production Deployment

1. Set your Facebook App to "Live" mode
2. Add your production domain to Facebook App settings
3. Update environment variables for production
4. Ensure HTTPS is enabled on your production server

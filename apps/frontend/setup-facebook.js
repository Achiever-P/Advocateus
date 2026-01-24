#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Facebook Login Setup Helper');
console.log('==============================\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExists = fs.existsSync(envPath);

if (!envExists) {
  console.log('📝 Creating .env file...');
  const envContent = `# Facebook OAuth Configuration
REACT_APP_FACEBOOK_APP_ID=your_facebook_app_id_here

# API Configuration
REACT_APP_API_URL=http://localhost:5001/api

# Google OAuth Configuration (if not already set)
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id_here
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created successfully!');
} else {
  console.log('✅ .env file already exists');
}

console.log('\n📋 Next Steps:');
console.log('1. Create a Facebook App at https://developers.facebook.com/');
console.log('2. Get your Facebook App ID');
console.log('3. Update REACT_APP_FACEBOOK_APP_ID in your .env file');
console.log('4. Run your app with HTTPS: set HTTPS=true&&npm start');
console.log('5. Test Facebook login on your login/signup pages');

console.log('\n📖 For detailed instructions, see: FACEBOOK_SETUP.md');
console.log('\n�� Happy coding!');

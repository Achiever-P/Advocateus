import React from 'react';
import { GoogleLogin as GoogleOAuthLogin } from '@react-oauth/google';

const GoogleLogin = ({
  onSuccess,
  onError,
  isLoading,
  setIsLoading,
  width = '100%',
  text = 'signup_with',
  size = 'large',
}) => {
  return (
    <div style={{ width: width }}>
      <GoogleOAuthLogin
        onSuccess={onSuccess}
        onError={onError}
        disabled={isLoading}
        size={size}
        text={text}
        theme="outline"
        width="100%"
      />
    </div>
  );
};

export default GoogleLogin;

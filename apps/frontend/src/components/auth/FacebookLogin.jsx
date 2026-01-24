import React, { useEffect, useState } from 'react';
import { FaFacebook } from 'react-icons/fa';

const FacebookLogin = ({ onSuccess, onError, isLoading, setIsLoading }) => {
  const [isFacebookSDKLoaded, setIsFacebookSDKLoaded] = useState(false);
  const [initError, setInitError] = useState('');

  useEffect(() => {
    // Load Facebook SDK
    const loadFacebookSDK = () => {
      // Check if we're on HTTPS (required for Facebook Login)
      if (
        window.location.protocol !== 'https:' &&
        window.location.hostname !== 'localhost'
      ) {
        setInitError(
          'Facebook Login requires HTTPS. Please run your app on HTTPS or localhost.'
        );
        // Attempt to redirect to HTTPS
        if (window.location.protocol === 'http:') {
          window.location.href = window.location.href.replace(
            'http:',
            'https:'
          );
        }
        return;
      }

      // Check if Facebook App ID is configured
      const appId = process.env.REACT_APP_FACEBOOK_APP_ID;
      if (!appId) {
        setInitError(
          'Facebook App ID not configured. Please set REACT_APP_FACEBOOK_APP_ID in your environment variables.'
        );
        return;
      }

      if (window.FB) {
        setIsFacebookSDKLoaded(true);
        return;
      }

      // Initialize Facebook SDK
      window.fbAsyncInit = function () {
        window.FB.init({
          appId: appId,
          cookie: true,
          xfbml: true,
          version: 'v18.0',
        });

        // Check if initialization was successful
        window.FB.getLoginStatus((response) => {
          if (response.status === 'unknown') {
            setIsFacebookSDKLoaded(true);
          } else {
            setIsFacebookSDKLoaded(true);
          }
        });
      };

      // Load Facebook SDK script
      (function (d, s, id) {
        var js,
          fjs = d.getElementsByTagName(s)[0];
        if (d.getElementById(id)) return;
        js = d.createElement(s);
        js.id = id;
        js.src = 'https://connect.facebook.net/en_US/sdk.js';
        js.async = true;
        js.defer = true;
        fjs.parentNode.insertBefore(js, fjs);
      })(document, 'script', 'facebook-jssdk');
    };

    loadFacebookSDK();
  }, []);

  const handleFacebookLogin = () => {
    if (initError) {
      onError(initError);
      return;
    }

    if (!window.FB || !isFacebookSDKLoaded) {
      onError(
        'Facebook SDK not loaded. Please refresh the page and try again.'
      );
      return;
    }

    setIsLoading(true);

    window.FB.login(
      (response) => {
        if (response.authResponse) {
          // Get user info
          window.FB.api(
            '/me',
            { fields: 'id,name,email,picture' },
            (userInfo) => {
              if (userInfo && !userInfo.error) {
                onSuccess({
                  accessToken: response.authResponse.accessToken,
                  userID: response.authResponse.userID,
                  name: userInfo.name,
                  email: userInfo.email,
                  picture: userInfo.picture?.data?.url,
                });
              } else {
                onError('Failed to get user information from Facebook');
                setIsLoading(false);
              }
            }
          );
        } else {
          if (response.status === 'not_authorized') {
            onError('Facebook login was cancelled or not authorized');
          } else {
            onError('Facebook login failed. Please try again.');
          }
          setIsLoading(false);
        }
      },
      { scope: 'email,public_profile' }
    );
  };

  // Show error message if initialization failed
  if (initError) {
    return (
      <button
        type="button"
        disabled={true}
        style={{
          width: '100%',
          height: '40px',
          backgroundColor: '#f5f5f5',
          color: '#999',
          border: '1px solid #ddd',
          borderRadius: '4px',
          fontSize: '14px',
          fontWeight: '500',
          fontFamily: 'Roboto, Arial, sans-serif',
          cursor: 'not-allowed',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        <FaFacebook style={{ fontSize: '18px', color: '#999' }} />
        Facebook Login Unavailable
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleFacebookLogin}
      disabled={!isFacebookSDKLoaded || isLoading}
      style={{
        width: '100%',
        height: '40px',
        backgroundColor: '#ffffff',
        color: '#3b5998',
        border: '1px solid #dadce0',
        borderRadius: '4px',
        fontSize: '14px',
        fontWeight: '500',
        fontFamily: 'Roboto, Arial, sans-serif',
        cursor: isLoading ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        transition: 'all 0.2s ease',
        opacity: isLoading ? 0.6 : 1,
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        outline: 'none',
      }}
      onMouseEnter={(e) => {
        if (!isLoading && isFacebookSDKLoaded) {
          e.target.style.backgroundColor = '#f8f9fa';
          e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isLoading && isFacebookSDKLoaded) {
          e.target.style.backgroundColor = '#ffffff';
          e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
        }
      }}
    >
      <FaFacebook
        style={{
          fontSize: '18px',
          color: '#1877f2',
        }}
      />
      {isLoading ? 'Signing in...' : 'Continue with Facebook'}
    </button>
  );
};

export default FacebookLogin;

import crypto from 'crypto';

/**
 * Generate a random 6-digit OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Generate a secure random token for session management
 * @returns {string} Random token
 */
export const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

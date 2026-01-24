/**
 * Form validation utility functions
 */

// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return 'Email is required';
  if (!emailRegex.test(email)) return 'Please enter a valid email address';
  return '';
};

// Password validation
export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';

  // Check for at least one uppercase letter, one lowercase letter, one number, and one special character
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(
    password
  );

  if (!hasUppercase)
    return 'Password must contain at least one uppercase letter';
  if (!hasLowercase)
    return 'Password must contain at least one lowercase letter';
  if (!hasNumber) return 'Password must contain at least one number';
  if (!hasSpecialChar)
    return 'Password must contain at least one special character';

  return '';
};

// Name validation
export const validateName = (name) => {
  if (!name) return 'Name is required';
  if (name.length < 2) return 'Name must be at least 2 characters';
  return '';
};

// Phone number validation
export const validatePhone = (phone) => {
  const phoneRegex = /^\d{10}$/;
  if (!phone) return 'Phone number is required';
  if (!phoneRegex.test(phone))
    return 'Please enter a valid 10-digit phone number';
  return '';
};

// Date validation
export const validateDate = (date) => {
  if (!date) return 'Date is required';

  const selectedDate = new Date(date);
  const today = new Date();

  if (selectedDate < today) return 'Please select a future date';
  return '';
};

// Time validation
export const validateTime = (time, date) => {
  if (!time) return 'Time is required';

  const selectedDateTime = new Date(`${date}T${time}`);
  const now = new Date();

  if (selectedDateTime < now) return 'Please select a future time';
  return '';
};

// Credit card validation
export const validateCreditCard = (cardNumber) => {
  // Remove all non-digit characters
  const digits = cardNumber.replace(/\D/g, '');

  if (!digits) return 'Card number is required';
  if (digits.length < 13 || digits.length > 19)
    return 'Card number must be between 13 and 19 digits';

  // Luhn algorithm for card number validation
  let sum = 0;
  let doubleUp = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i));

    if (doubleUp) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    doubleUp = !doubleUp;
  }

  if (sum % 10 !== 0) return 'Please enter a valid card number';
  return '';
};

// CVV validation
export const validateCVV = (cvv) => {
  const cvvRegex = /^\d{3,4}$/;
  if (!cvv) return 'CVV is required';
  if (!cvvRegex.test(cvv)) return 'Please enter a valid CVV (3 or 4 digits)';
  return '';
};

// Expiry date validation
export const validateExpiry = (expiry) => {
  const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
  if (!expiry) return 'Expiry date is required';
  if (!expiryRegex.test(expiry))
    return 'Please enter a valid expiry date (MM/YY)';

  const [month, year] = expiry.split('/');
  const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1, 1);
  const today = new Date();

  if (expiryDate < today) return 'Card has expired';
  return '';
};

// ZIP code validation
export const validateZip = (zip) => {
  const zipRegex = /^\d{5}(-\d{4})?$/;
  if (!zip) return 'ZIP code is required';
  if (!zipRegex.test(zip)) return 'Please enter a valid ZIP code';
  return '';
};

// Form validation - validate multiple fields at once
export const validateForm = (formData, validations) => {
  const errors = {};
  let isValid = true;

  Object.keys(validations).forEach((field) => {
    const value = formData[field];
    const validation = validations[field];
    const error = validation(value, formData);

    if (error) {
      errors[field] = error;
      isValid = false;
    }
  });

  return { isValid, errors };
};

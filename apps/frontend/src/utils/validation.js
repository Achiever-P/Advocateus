// Validation utility for authentication forms

// Email validation regex
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password validation regex - requires at least one uppercase, one lowercase, one number, and one special character
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

// Phone validation regex - allows digits, spaces, dashes, and plus sign
export const PHONE_REGEX = /^[\+]?[0-9\s\-\(\)]+$/;

// Validation functions
export const validateEmail = (email) => {
  if (!email || email.trim() === '') {
    return 'Email is required';
  }
  if (!EMAIL_REGEX.test(email)) {
    return 'Please enter a valid email address';
  }
  return '';
};

export const validatePassword = (password) => {
  if (!password || password.trim() === '') {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
  }
  return '';
};

export const validateConfirmPassword = (confirmPassword, password) => {
  if (!confirmPassword || confirmPassword.trim() === '') {
    return 'Please confirm your password';
  }
  if (!password || password.trim() === '') {
    return 'Please enter your password first';
  }
  if (confirmPassword.trim() !== password.trim()) {
    console.log('Password mismatch debug:', { password, confirmPassword });
    return 'Passwords do not match';
  }
  return '';
};

export const validatePhone = (phone) => {
  if (!phone || phone.trim() === '') {
    return 'Phone number is required';
  }
  if (!PHONE_REGEX.test(phone)) {
    return 'Please enter a valid phone number';
  }
  // Remove all non-digits for length check
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 10) {
    return 'Phone number must have at least 10 digits';
  }
  if (digitsOnly.length > 15) {
    return 'Phone number cannot exceed 15 digits';
  }
  return '';
};

export const validateRequired = (value, fieldName) => {
  if (!value || value.trim() === '') {
    return `${fieldName} is required`;
  }
  return '';
};

export const validateName = (name, fieldName = 'Name') => {
  const requiredError = validateRequired(name, fieldName);
  if (requiredError) return requiredError;

  if (name.length < 2) {
    return `${fieldName} must be at least 2 characters long`;
  }
  if (name.length > 50) {
    return `${fieldName} cannot exceed 50 characters`;
  }
  // Check for valid characters (letters, spaces, hyphens, apostrophes)
  if (!/^[a-zA-Z\s\-']+$/.test(name)) {
    return `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`;
  }
  return '';
};

// Additional validation functions for new field types
export const validateBarId = (barId) => {
  // Bar Council ID validation - supports various real-world formats
  // Examples of valid formats:
  // - NY12345, CA2023-001 (State/Region + numbers)
  // - 2023-001, 2024/12345 (Year + numbers)
  // - BAR2023-001, LAW2024/123 (Letters + numbers + suffix)
  // - ABC123, LAW2024 (Simple alphanumeric)
  // - Any format that starts/ends with alphanumeric and contains valid characters

  if (!barId || barId.trim() === '') {
    return 'Bar Council ID is required';
  }

  const trimmedBarId = barId.trim();

  // Basic length validation
  if (trimmedBarId.length < 3) {
    return 'Bar Council ID must be at least 3 characters';
  }
  if (trimmedBarId.length > 25) {
    return 'Bar Council ID cannot exceed 25 characters';
  }

  // Check for valid characters (letters, numbers, hyphens, underscores, periods, forward slashes)
  if (!/^[A-Za-z0-9\-_\.\/]+$/.test(trimmedBarId)) {
    return 'Bar Council ID can only contain letters, numbers, hyphens, underscores, periods, and forward slashes';
  }

  // Check for consecutive special characters
  if (/[\-_\.\/]{2,}/.test(trimmedBarId)) {
    return 'Bar Council ID cannot contain consecutive special characters';
  }

  // Check for special characters at the beginning or end
  if (/^[\-_\.\/]/.test(trimmedBarId) || /[\-_\.\/]$/.test(trimmedBarId)) {
    return 'Bar Council ID cannot start or end with special characters';
  }

  // More flexible validation - allow common patterns
  // Pattern 1: State/Region prefix (2-3 letters) + numbers (e.g., NY12345, CA2023-001)
  const statePattern = /^[A-Z]{2,3}[0-9]{3,8}(?:[\-_]?[0-9]{1,4})?$/;

  // Pattern 2: Year prefix + numbers (e.g., 2023-001, 2024/12345)
  const yearPattern = /^[0-9]{4}[\-_\/]?[0-9]{1,6}$/;

  // Pattern 3: Letters + numbers + optional suffix (e.g., BAR2023-001, LAW2024/123)
  const mixedPattern = /^[A-Za-z]{2,6}[0-9]{2,6}(?:[\-_\/]?[0-9]{1,4})?$/;

  // Pattern 4: Simple alphanumeric with length 6-15 (e.g., ABC123, LAW2024)
  const simplePattern = /^[A-Za-z0-9]{6,15}$/;

  // Pattern 5: More flexible pattern for various jurisdictions
  const flexiblePattern = /^[A-Za-z0-9][A-Za-z0-9\-_\.\/]*[A-Za-z0-9]$/;

  // If none of the common patterns match, use flexible pattern
  const isValidFormat =
    statePattern.test(trimmedBarId) ||
    yearPattern.test(trimmedBarId) ||
    mixedPattern.test(trimmedBarId) ||
    simplePattern.test(trimmedBarId) ||
    flexiblePattern.test(trimmedBarId);

  if (!isValidFormat) {
    return 'Bar Council ID format appears invalid. Please check your Bar Council ID format.';
  }

  return '';
};

export const validateYearsOfExperience = (years) => {
  if (!years || years.trim() === '') {
    return 'Years of experience is required';
  }
  const numYears = parseInt(years);
  if (isNaN(numYears) || numYears < 0) {
    return 'Please enter a valid number of years';
  }
  if (numYears > 50) {
    return 'Years of experience cannot exceed 50';
  }
  return '';
};

export const validateSpecialization = (specialization) => {
  if (!specialization || specialization.trim() === '') {
    return 'Specialization is required';
  }
  return '';
};

export const validateFirmName = (firmName) => {
  if (!firmName || firmName.trim() === '') {
    return 'Firm name is required';
  }
  if (firmName.length < 2) {
    return 'Firm name must be at least 2 characters';
  }
  if (firmName.length > 100) {
    return 'Firm name cannot exceed 100 characters';
  }
  return '';
};

export const validateFirmAddress = (address) => {
  if (!address || address.trim() === '') {
    return 'Firm address is required';
  }
  if (address.length < 10) {
    return 'Firm address must be at least 10 characters';
  }
  if (address.length > 200) {
    return 'Firm address cannot exceed 200 characters';
  }
  return '';
};

export const validateRegistrationNumber = (regNumber) => {
  if (!regNumber || regNumber.trim() === '') {
    return 'Registration number is required';
  }
  if (regNumber.length < 3) {
    return 'Registration number must be at least 3 characters';
  }
  if (regNumber.length > 20) {
    return 'Registration number cannot exceed 20 characters';
  }
  return '';
};

export const validateCityState = (cityState) => {
  if (!cityState || cityState.trim() === '') {
    return 'City/State is required';
  }
  if (cityState.length < 2) {
    return 'City/State must be at least 2 characters';
  }
  if (cityState.length > 50) {
    return 'City/State cannot exceed 50 characters';
  }
  return '';
};

export const validateWebsite = (website) => {
  if (!website || website.trim() === '') {
    return ''; // Optional field
  }
  // Basic URL validation
  const urlRegex =
    /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
  if (!urlRegex.test(website)) {
    return 'Please enter a valid website URL';
  }
  return '';
};

export const validateOtp = (otp) => {
  if (!otp || otp.trim() === '') {
    return 'OTP is required';
  }
  if (otp.length !== 6) {
    return 'OTP must be exactly 6 digits';
  }
  if (!/^\d{6}$/.test(otp)) {
    return 'OTP must contain only digits';
  }
  return '';
};

// Comprehensive form validation
export const validateForm = (formData, validationRules) => {
  const errors = {};

  Object.keys(validationRules).forEach((field) => {
    const value = formData[field];
    const rules = validationRules[field];

    // Safety check: ensure rules object exists
    if (!rules) {
      return;
    }

    // Required validation (handle both string and boolean values)
    if (rules.required) {
      if (typeof value === 'boolean') {
        // For checkbox fields, only validate if explicitly required
        if (rules.required && !value) {
          errors[field] = rules.requiredMessage || `${field} is required`;
          return;
        }
      } else {
        // For text fields
        if (!value || value.trim() === '') {
          errors[field] = rules.requiredMessage || `${field} is required`;
          return;
        }
      }
    }

    // Skip other validations if field is empty and not required
    if (typeof value === 'boolean') {
      // For checkbox fields, skip other validations
      return;
    }
    if (!value && !rules.required) {
      return;
    }

    // Email validation
    if (rules.email) {
      const emailError = validateEmail(value);
      if (emailError) {
        errors[field] = emailError;
        return;
      }
    }

    // Password validation
    if (rules.password) {
      const passwordError = validatePassword(value);
      if (passwordError) {
        errors[field] = passwordError;
        return;
      }
    }

    // Confirm password validation
    if (rules.confirmPassword) {
      const confirmPasswordError = validateConfirmPassword(
        value,
        formData[rules.confirmPassword]
      );
      if (confirmPasswordError) {
        errors[field] = confirmPasswordError;
        return;
      }
    }

    // Phone validation
    if (rules.phone) {
      const phoneError = validatePhone(value);
      if (phoneError) {
        errors[field] = phoneError;
        return;
      }
    }

    // Name validation
    if (rules.name) {
      const nameError = validateName(value, rules.nameField || field);
      if (nameError) {
        errors[field] = nameError;
        return;
      }
    }

    // Min length validation
    if (rules.minLength && value.length < rules.minLength) {
      errors[field] =
        rules.minLengthMessage ||
        `${field} must be at least ${rules.minLength} characters`;
      return;
    }

    // Max length validation
    if (rules.maxLength && value.length > rules.maxLength) {
      errors[field] =
        rules.maxLengthMessage ||
        `${field} cannot exceed ${rules.maxLength} characters`;
      return;
    }

    // Custom validation
    if (rules.custom && typeof rules.custom === 'function') {
      const customError = rules.custom(value, formData);
      if (customError) {
        errors[field] = customError;
        return;
      }
    }
  });

  return errors;
};

// Validation rules for different forms
export const LOGIN_VALIDATION_RULES = {
  email: { required: true, email: true },
  password: { required: true },
  rememberMe: { required: false }, // Optional checkbox field
};

export const CLIENT_REGISTRATION_VALIDATION_RULES = {
  fullName: { required: true, name: true, nameField: 'Full Name' },
  email: { required: true, email: true },
  phone: { required: true, phone: true },
  password: { required: true, password: true },
  confirmPassword: {
    required: true,
    confirmPassword: true,
    confirmPassword: 'password',
  },
};

export const LAWYER_REGISTRATION_VALIDATION_RULES = {
  fullName: { required: true, name: true, nameField: 'Full Name' },
  email: { required: true, email: true },
  phone: { required: true, phone: true },
  password: { required: true, password: true },
  confirmPassword: {
    required: true,
    confirmPassword: true,
    confirmPassword: 'password',
  },
};

export const LAW_FIRM_REGISTRATION_VALIDATION_RULES = {
  fullName: {
    required: true,
    name: true,
    nameField: "Contact Person's Full Name",
  },
  email: { required: true, email: true },
  phone: { required: true, phone: true },
  password: { required: true, password: true },
  confirmPassword: {
    required: true,
    confirmPassword: true,
    confirmPassword: 'password',
  },
};

export const RESET_PASSWORD_VALIDATION_RULES = {
  password: { required: true, password: true },
  confirmPassword: {
    required: true,
    confirmPassword: true,
    confirmPassword: 'password',
  },
};

export const FORGOT_PASSWORD_VALIDATION_RULES = {
  email: { required: true, email: true },
};

// Validation rules for additional forms
export const LAWYER_STEP2_VALIDATION_RULES = {
  barId: { required: true, custom: validateBarId },
  years: { required: true, custom: validateYearsOfExperience },
  specialization: { required: true, custom: validateSpecialization },
  cityState: { required: true, custom: validateCityState },
};

export const LAW_FIRM_STEP2_VALIDATION_RULES = {
  firmName: { required: true, custom: validateFirmName },
  firmAddress: { required: true, custom: validateFirmAddress },
  regNumber: { required: true, custom: validateRegistrationNumber },
  cityState: { required: true, custom: validateCityState },
  website: { required: false, custom: validateWebsite },
};

export const LAW_FIRM_STEP3_VALIDATION_RULES = {
  barId: { required: true, custom: validateBarId },
  years: { required: true, custom: validateYearsOfExperience },
  specialization: { required: true, custom: validateSpecialization },
};

// Validation rules for main signup forms
export const ADMIN_SIGNUP_VALIDATION_RULES = {
  firstName: { required: true, name: true, nameField: 'First Name' },
  lastName: { required: true, name: true, nameField: 'Last Name' },
  email: { required: true, email: true },
  password: { required: true, password: true },
  confirmPassword: {
    required: true,
    confirmPassword: true,
    confirmPassword: 'password',
  },
  userType: { required: true },
  adminBarNumber: { required: true, custom: validateBarId },
  adminPosition: { required: false },
  adminEmail: { required: false, email: true },
  firmName: { required: true, custom: validateFirmName },
  firmStructure: { required: false },
  firmSize: { required: true },
  foundedYear: { required: false },
  jurisdictions: { required: false },
  mainOfficeLocation: { required: false, custom: validateCityState },
  specialties: { required: true },
  firmDescription: { required: false },
  billingInfo: { required: false },
  barNumber: { required: true, custom: validateBarId },
  practiceAreas: { required: true },
  yearsOfExperience: { required: true, custom: validateYearsOfExperience },
  bio: { required: false },
};

export const ATTORNEY_SIGNUP_VALIDATION_RULES = {
  firstName: { required: true, name: true, nameField: 'First Name' },
  lastName: { required: true, name: true, nameField: 'Last Name' },
  email: { required: true, email: true },
  password: { required: true, password: true },
  confirmPassword: {
    required: true,
    confirmPassword: true,
    confirmPassword: 'password',
  },
  userType: { required: true },
  barNumber: { required: true, custom: validateBarId },
  yearsOfExperience: { required: true, custom: validateYearsOfExperience },
  practiceAreas: { required: true },
  bio: { required: false },
  firmName: { required: true, custom: validateFirmName },
  firmSize: { required: true },
  foundedYear: { required: false },
  mainOfficeLocation: { required: false, custom: validateCityState },
  specialties: { required: true },
};

export const OTP_VALIDATION_RULES = {
  otp: { required: true, custom: validateOtp },
};

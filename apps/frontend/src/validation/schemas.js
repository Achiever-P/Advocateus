import * as yup from 'yup';

// Common validation patterns
const passwordPattern = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/;
const phonePattern = /^\+?[1-9]\d{1,14}$/;

// Login form validation schema
export const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: yup.string().required('Password is required'),
  rememberMe: yup.boolean(),
});

// Registration form validation schema
export const registrationSchema = yup.object().shape({
  name: yup
    .string()
    .required('Full name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  phone: yup
    .string()
    .matches(phonePattern, 'Please enter a valid phone number')
    .required('Phone number is required'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .matches(
      passwordPattern,
      'Password must contain at least one uppercase letter, one number, and one special character'
    ),
  agreeTerms: yup
    .boolean()
    .oneOf([true], 'You must agree to the terms and conditions'),
});

// Profile update validation schema
export const profileUpdateSchema = yup.object().shape({
  name: yup
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  phone: yup
    .string()
    .matches(phonePattern, 'Please enter a valid phone number'),
  currentPassword: yup.string().when('newPassword', {
    is: (val) => val && val.length > 0,
    then: yup
      .string()
      .required('Current password is required to set a new password'),
  }),
  newPassword: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(
      passwordPattern,
      'Password must contain at least one uppercase letter, one number, and one special character'
    ),
  confirmNewPassword: yup.string().when('newPassword', {
    is: (val) => val && val.length > 0,
    then: yup
      .string()
      .oneOf([yup.ref('newPassword')], 'Passwords must match')
      .required('Please confirm your new password'),
  }),
});

// Case form validation schema
export const caseSchema = yup.object().shape({
  title: yup
    .string()
    .required('Case title is required')
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title must not exceed 200 characters'),
  description: yup
    .string()
    .required('Case description is required')
    .min(20, 'Description must be at least 20 characters'),
  caseType: yup.string().required('Case type is required'),
  priority: yup.string().required('Priority level is required'),
  documents: yup.array().of(
    yup.object().shape({
      name: yup.string().required(),
      type: yup.string().required(),
      size: yup.number().max(10485760, 'File size must not exceed 10MB'),
    })
  ),
});

// Appointment booking validation schema
export const appointmentSchema = yup.object().shape({
  caseType: yup.string().required('Case type is required'),
  description: yup
    .string()
    .required('Description is required')
    .min(20, 'Description must be at least 20 characters'),
  preferredDate: yup
    .date()
    .min(new Date(), 'Appointment date must be in the future')
    .required('Preferred date is required'),
  preferredTime: yup.string().required('Preferred time is required'),
  duration: yup
    .number()
    .min(30, 'Minimum duration is 30 minutes')
    .max(180, 'Maximum duration is 3 hours')
    .required('Duration is required'),
});

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/client/AuthContext';
import CityStateDropdown from '../../components/common/CityStateDropdown';
import ProgressBarComponent from '../../components/common/ProgressBar';
import {
  ADMIN_SIGNUP_VALIDATION_RULES,
  validateForm,
} from '../utils/validation';

// Legal practice areas
const LEGAL_PRACTICE_AREAS = [
  'Family Law',
  'Criminal Defense',
  'Personal Injury',
  'Estate Planning',
  'Corporate Law',
  'Intellectual Property',
  'Immigration',
  'Tax Law',
  'Real Estate',
  'Labor & Employment',
  'Bankruptcy',
  'Civil Litigation',
];

// Firm size options
const FIRM_SIZE_OPTIONS = [
  { value: '', label: 'Select size' },
  { value: '1', label: 'Solo Practitioner' },
  { value: '2-5', label: '2-5 attorneys' },
  { value: '6-10', label: '6-10 attorneys' },
  { value: '11-20', label: '11-20 attorneys' },
  { value: '21-50', label: '21-50 attorneys' },
  { value: '51-100', label: '51-100 attorneys' },
  { value: '101+', label: '101+ attorneys' },
];

// US states for jurisdiction selection
const US_STATES = [
  'Alabama',
  'Alaska',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'Florida',
  'Georgia',
  'Hawaii',
  'Idaho',
  'Illinois',
  'Indiana',
  'Iowa',
  'Kansas',
  'Kentucky',
  'Louisiana',
  'Maine',
  'Maryland',
  'Massachusetts',
  'Michigan',
  'Minnesota',
  'Mississippi',
  'Missouri',
  'Montana',
  'Nebraska',
  'Nevada',
  'New Hampshire',
  'New Jersey',
  'New Mexico',
  'New York',
  'North Carolina',
  'North Dakota',
  'Ohio',
  'Oklahoma',
  'Oregon',
  'Pennsylvania',
  'Rhode Island',
  'South Carolina',
  'South Dakota',
  'Tennessee',
  'Texas',
  'Utah',
  'Vermont',
  'Virginia',
  'Washington',
  'West Virginia',
  'Wisconsin',
  'Wyoming',
];

// Simplified firm sizes for checkbox groups
const FIRM_SIZES_SIMPLE = ['Solo', '2-5', '6-10', '11-50', '51-100', '100+'];

// Progress bar steps configuration
const SIGNUP_STEPS = ['Basic Information', 'Firm Details'];

const Signup = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Form configuration
  const formConfig = {
    validation: {
      firstName: { required: true, message: 'First name is required' },
      lastName: { required: true, message: 'Last name is required' },
      email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Valid email is required',
      },
      password: {
        required: true,
        minLength: 8,
        message: 'Password must be at least 8 characters',
      },
      confirmPassword: {
        validate: (value, formData) => value === formData.password,
        message: 'Passwords do not match',
      },
      adminBarNumber: { required: true, message: 'Bar Registration Number is required' },
      barNumber: { required: true, message: 'Bar Registration Number is required' },
      firmName: { required: true, message: 'Firm name is required' },
      firmSize: { required: true, message: 'Firm size is required' },
      practiceAreas: {
        validate: (value) => value.length > 0,
        message: 'Select at least one practice area',
      },
      specialties: {
        validate: (value) => value.length > 0,
        message: 'Select at least one specialty',
      },
      yearsOfExperience: {
        required: true,
        message: 'Years of experience is required',
      },
    },
  };

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'admin',
    barNumber: '',
    adminBarNumber: '',
    adminPosition: '',
    adminEmail: '',
    practiceAreas: [],
    yearsOfExperience: '',
    bio: '',
    firmName: '',
    firmStructure: '',
    firmSize: '',
    foundedYear: '',
    jurisdictions: '',
    specialties: [],
    mainOfficeLocation: '',
    firmDescription: '',
    billingInfo: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);

  // Handle form changes
  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;

      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));

      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: '' }));
      }
    },
    [errors]
  );

  // Handle checkbox array changes
  const handleArrayChange = useCallback(
    (e, field) => {
      const { value, checked } = e.target;

      setFormData((prev) => {
        const currentArray = prev[field] || [];
        return {
          ...prev,
          [field]: checked
            ? [...currentArray, value]
            : currentArray.filter((item) => item !== value),
        };
      });

      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    },
    [errors]
  );

  // Validate form fields
  const validateFields = useCallback(
    (fields) => {
      const newErrors = {};

      // Create a subset of validation rules for the fields being validated
      const fieldValidationRules = {};
      fields.forEach((field) => {
        if (ADMIN_SIGNUP_VALIDATION_RULES[field]) {
          fieldValidationRules[field] = ADMIN_SIGNUP_VALIDATION_RULES[field];
        }
      });

      // Use the validateForm function from utils/validation
      const validationErrors = validateForm(formData, fieldValidationRules);

      return validationErrors;
    },
    [formData]
  );

  // Handle next step
  const handleNextStep = useCallback(() => {
    const basicFields = [
      'firstName',
      'lastName',
      'email',
      'password',
      'confirmPassword',
      'userType',
    ];
    const validationErrors = validateFields(basicFields);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (formData.userType !== 'admin' || step === 2) {
      setStep(2);
    } else {
      handleSubmit();
    }
  }, [step, formData.userType, validateFields]);

  // Handle form submission
  const handleSubmit = useCallback(
    async (e) => {
      e?.preventDefault();
      setIsSubmitting(true);

      try {
        let validationErrors = {};
        const basicFields = [
          'firstName',
          'lastName',
          'email',
          'password',
          'confirmPassword',
          'userType',
        ];

        if (step === 1) {
          validationErrors = validateFields(basicFields);
        } else {
          const typeFields = {
            admin: [
              'adminBarNumber',
              'adminPosition',
              'firmName',
              'firmSize',
              'specialties',
            ],
            attorney: ['barNumber', 'yearsOfExperience', 'practiceAreas'],
            firm: ['firmName', 'firmSize', 'specialties'],
          }[formData.userType];

          validationErrors = validateFields(typeFields);
        }

        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors);
          setIsSubmitting(false);
          return;
        }

        await register(formData);
        navigate('/profile');
      } catch (error) {
        setErrors({ submit: error.message });
      } finally {
        setIsSubmitting(false);
      }
    },
    [step, formData, validateFields, register, navigate]
  );

  // Animation variants
  const formVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, x: 50, transition: { duration: 0.5 } },
  };

  // Form sections
  const renderBasicInfo = () => (
    <>
      <div className="form-row">
        <FormField
          label="First Name"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          error={errors.firstName}
          required
        />
        <FormField
          label="Last Name"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          error={errors.lastName}
          required
        />
      </div>

      <FormField
        label="Email Address"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        required
      />

      <FormField
        label="Password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        required
        icon={
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        }
      />

      <FormField
        label="Confirm Password"
        name="confirmPassword"
        type={showPassword ? 'text' : 'password'}
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        required
      />

      <div className="form-group user-type-selection">
        <p className="selection-label">I am a:</p>
        <div className="selection-options">
          {[
            { value: 'attorney', label: 'Solo Attorney', icon: 'attorney' },
            { value: 'firm', label: 'Law Firm', icon: 'firm' },
            { value: 'admin', label: 'Law Firm Admin', icon: 'admin' },
          ].map((option) => (
            <UserTypeOption
              key={option.value}
              value={option.value}
              label={option.label}
              icon={option.icon}
              checked={formData.userType === option.value}
              onChange={handleChange}
            />
          ))}
        </div>
      </div>
    </>
  );

  const renderAdminInfo = () => (
    <>
      <h2 className="form-section-title">Firm Administrator Information</h2>
      <div className="form-row">
        <FormField
          label="Your Bar Registration Number"
          name="adminBarNumber"
          value={formData.adminBarNumber}
          onChange={handleChange}
          error={errors.adminBarNumber}
          required
          placeholder="Required for verification"
        />

        <FormSelect
          label="Your Position"
          name="adminPosition"
          value={formData.adminPosition}
          onChange={handleChange}
          options={[
            { value: '', label: 'Select your position' },
            { value: 'Managing Partner', label: 'Managing Partner' },
            {
              value: 'Administrative Partner',
              label: 'Administrative Partner',
            },
            { value: 'Firm Administrator', label: 'Firm Administrator' },
            { value: 'Operations Manager', label: 'Operations Manager' },
            { value: 'Other', label: 'Other' },
          ]}
        />
      </div>

      <FormField
        label="Administrative Email"
        name="adminEmail"
        type="email"
        value={formData.adminEmail}
        onChange={handleChange}
        placeholder="Firm administrative contact email"
      />

      <h2 className="form-section-title">Firm Information</h2>
      <FormField
        label="Firm Legal Name"
        name="firmName"
        value={formData.firmName}
        onChange={handleChange}
        error={errors.firmName}
        required
        placeholder="As registered with state bar"
      />

      <div className="form-row">
        <FormSelect
          label="Firm Structure"
          name="firmStructure"
          value={formData.firmStructure}
          onChange={handleChange}
          options={[
            { value: '', label: 'Select structure' },
            { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
            { value: 'Partnership', label: 'Partnership' },
            { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
            { value: 'PC', label: 'Professional Corporation (PC)' },
            { value: 'LLC', label: 'Limited Liability Company (LLC)' },
          ]}
        />

        <FormSelect
          label="Number of Attorneys"
          name="firmSize"
          value={formData.firmSize}
          onChange={handleChange}
          error={errors.firmSize}
          required
          options={FIRM_SIZE_OPTIONS}
        />
      </div>

      <div className="form-row">
        <FormField
          label="Year Established"
          name="foundedYear"
          type="number"
          min="1800"
          max={new Date().getFullYear()}
          value={formData.foundedYear}
          onChange={handleChange}
        />

        <FormField
          label="Primary Jurisdiction(s)"
          name="jurisdictions"
          value={formData.jurisdictions}
          onChange={handleChange}
          placeholder="States/countries where licensed"
        />
      </div>

      <FormField
        label="Main Office Address"
        name="mainOfficeLocation"
        value={formData.mainOfficeLocation}
        onChange={handleChange}
        placeholder="Street address, City, State, ZIP"
      />

      <CheckboxGroup
        label="Firm Practice Areas"
        hint="Select all that apply (used for client matching)"
        name="specialties"
        options={LEGAL_PRACTICE_AREAS}
        selected={formData.specialties}
        onChange={(e) => handleArrayChange(e, 'specialties')}
        error={errors.specialties}
        columns={3}
      />

      <FormField
        label="Firm Overview"
        name="firmDescription"
        type="textarea"
        rows={5}
        value={formData.firmDescription}
        onChange={handleChange}
        placeholder="Brief description of your firm's history, philosophy, and notable achievements..."
      />

      <FormField
        label="Billing Information"
        name="billingInfo"
        type="textarea"
        rows={3}
        value={formData.billingInfo}
        onChange={handleChange}
        placeholder="Standard billing rates, payment terms, etc."
      />
    </>
  );

  const renderAttorneyInfo = () => (
    <>
      <div className="form-row">
        <FormField
          label="Bar Registration Number"
          name="barNumber"
          value={formData.barNumber}
          onChange={handleChange}
          error={errors.barNumber}
          required
        />

        <FormField
          label="Years of Experience"
          name="yearsOfExperience"
          type="number"
          min="0"
          max="70"
          value={formData.yearsOfExperience}
          onChange={handleChange}
          error={errors.yearsOfExperience}
          required
        />
      </div>

      <CheckboxGroup
        label="Practice Areas"
        name="practiceAreas"
        options={LEGAL_PRACTICE_AREAS}
        selected={formData.practiceAreas}
        onChange={(e) => handleArrayChange(e, 'practiceAreas')}
        error={errors.practiceAreas}
      />

      <FormField
        label="Professional Bio"
        name="bio"
        type="textarea"
        rows={4}
        value={formData.bio}
        onChange={handleChange}
        placeholder="Tell potential clients about your background and expertise..."
      />
    </>
  );

  const renderFirmInfo = () => (
    <>
      <FormField
        label="Firm Name"
        name="firmName"
        value={formData.firmName}
        onChange={handleChange}
        error={errors.firmName}
        required
      />

      <div className="form-row">
        <FormSelect
          label="Firm Size"
          name="firmSize"
          value={formData.firmSize}
          onChange={handleChange}
          error={errors.firmSize}
          required
          options={FIRM_SIZE_OPTIONS}
        />

        <FormField
          label="Founded Year"
          name="foundedYear"
          type="number"
          min="1800"
          max={new Date().getFullYear()}
          value={formData.foundedYear}
          onChange={handleChange}
        />
      </div>

      <FormField
        label="Main Office Location"
        name="mainOfficeLocation"
        value={formData.mainOfficeLocation}
        onChange={handleChange}
        placeholder="City, State"
      />

      <CheckboxGroup
        label="Firm Specialties"
        name="specialties"
        options={LEGAL_PRACTICE_AREAS}
        selected={formData.specialties}
        onChange={(e) => handleArrayChange(e, 'specialties')}
        error={errors.specialties}
      />
    </>
  );

  return (
    <div className="auth-page signup-page with-progress">
      <ProgressBarComponent
        steps={SIGNUP_STEPS}
        currentStep={step}
        title="Admin Signup"
        showPercentage={false}
      />
      <motion.div
        className="auth-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="auth-content">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h1>Create Your Account</h1>
            <p className="auth-subtitle">
              {step === 1
                ? 'Join AdvocateUs to connect with top legal professionals'
                : `Complete your ${formData.userType} profile`}
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.form
              key={step}
              variants={formVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="auth-form"
              onSubmit={
                step === 2 || formData.userType === 'admin'
                  ? handleSubmit
                  : handleNextStep
              }
            >
              {step === 1 ? (
                renderBasicInfo()
              ) : (
                <>
                  {formData.userType === 'admin' && renderAdminInfo()}
                  {formData.userType === 'attorney' && renderAttorneyInfo()}
                  {formData.userType === 'firm' && renderFirmInfo()}
                </>
              )}

              {errors.submit && (
                <div className="error-message error-banner">
                  {errors.submit}
                </div>
              )}

              <div className="form-buttons">
                {step === 2 && (
                  <motion.button
                    type="button"
                    className="btn btn-secondary"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep(1)}
                  >
                    Back
                  </motion.button>
                )}

                <motion.button
                  type={step === 1 ? 'button' : 'submit'}
                  className="btn btn-primary"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting}
                  onClick={step === 1 ? handleNextStep : null}
                >
                  {isSubmitting && <span className="spinner"></span>}
                  {step === 1 ? 'Continue' : 'Create Account'}
                </motion.button>
              </div>
            </motion.form>
          </AnimatePresence>

          <div className="auth-redirect">
            <p>
              Already have an account? <Link to="/login">Log In</Link>
            </p>
          </div>
        </div>

        <div className="auth-image">
          <div className="overlay">
            <h2>Your Journey to Justice Starts Here</h2>
            <p>
              Join thousands of clients who have found the perfect legal
              representation through AdvocateUs
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Reusable Form Components
const FormField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder = '',
  icon = null,
  ...props
}) => {
  const isCityStateDropdown =
    name === 'cityState' || name === 'mainOfficeLocation';

  if (isCityStateDropdown) {
    return (
      <div className={`form-group ${error ? 'has-error' : ''}`}>
        <label htmlFor={name}>
          {label}
          {required && <span className="required">*</span>}
        </label>
        <CityStateDropdown
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          error={error}
          placeholder={placeholder}
        />
        {error && <span className="error-message">{error}</span>}
      </div>
    );
  }

  return (
    <div className={`form-group ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>
        {label}
        {required && <span className="required">*</span>}
      </label>
      {type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          {...props}
        />
      ) : (
        <div className="input-with-icon">
          <input
            type={type}
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            {...props}
          />
          {icon}
        </div>
      )}
      {error && <span className="error-message">{error}</span>}
    </div>
  );
};

const FormSelect = ({
  label,
  name,
  value,
  onChange,
  options,
  error,
  required = false,
}) => (
  <div className={`form-group ${error ? 'has-error' : ''}`}>
    <label htmlFor={name}>
      {label}
      {required && <span className="required">*</span>}
    </label>
    <select id={name} name={name} value={value} onChange={onChange}>
      {options.map((option) => (
        <option key={option.value || option} value={option.value || option}>
          {option.label || option}
        </option>
      ))}
    </select>
    {error && <span className="error-message">{error}</span>}
  </div>
);

const CheckboxGroup = ({
  label,
  name,
  options,
  selected = [],
  onChange,
  error,
  hint = '',
  columns = 2,
}) => (
  <div className={`form-group checkbox-group ${error ? 'has-error' : ''}`}>
    <label>{label}</label>
    {hint && <p className="form-hint">{hint}</p>}
    <div className={`checkbox-grid cols-${columns}`}>
      {options.map((option) => (
        <label key={option} className="checkbox-label">
          <input
            type="checkbox"
            name={name}
            value={option}
            checked={selected.includes(option)}
            onChange={onChange}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
    {error && <span className="error-message">{error}</span>}
  </div>
);

const UserTypeOption = ({ value, label, icon, checked, onChange }) => {
  const icons = {
    attorney: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    firm: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    admin: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="8.5" cy="7" r="4" />
        <line x1="20" y1="8" x2="20" y2="14" />
        <line x1="23" y1="11" x2="17" y2="11" />
      </svg>
    ),
  };

  return (
    <motion.label
      className={`selection-option ${checked ? 'selected' : ''}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <input
        type="radio"
        name="userType"
        value={value}
        checked={checked}
        a
        onChange={onChange}
      />
      <div className="option-content">
        <div className={`option-icon ${icon}-icon`}>{icons[icon]}</div>
        <span>{label}</span>
      </div>
    </motion.label>
  );
};

export default Signup;

import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import {
  LAW_FIRM_STEP2_VALIDATION_RULES,
  validateForm,
} from '../../utils/validation';

const SignupLawFirmStep2 = ({
  formData = {}, // ← Changed
  setFormData, // ← Changed
  onNext,
  onBack,
  errors: parentErrors = {},
  setErrors: parentSetErrors,
  isSubmitting,
}) => {
  // Internal error state for this component
  const [localErrors, setLocalErrors] = useState({});

  // Use parent errors if available, otherwise use local errors
  const errors = parentSetErrors ? parentErrors : localErrors;
  const setErrors = parentSetErrors || setLocalErrors;

  const fieldLabels = {
    firmName: 'Firm Name',
    firmAddress: 'Firm Address',
    regNumber: 'Firm Registration Number',
    cityState: 'City / State',
    website: 'Website / LinkedIn',
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;

    let fieldError = '';

    // Custom validation for website
    if (name === 'website' && value && !/^https?:\/\//i.test(value)) {
      fieldError = `${fieldLabels[name]} must start with http:// or https://`;
    } else if (
      value.trim() === '' &&
      LAW_FIRM_STEP2_VALIDATION_RULES[name]?.required
    ) {
      // Check if field is required and empty
      fieldError = `${fieldLabels[name]} is required`;
    }

    // Set or clear error for this field
    if (fieldError) {
      setErrors((prev) => ({
        ...prev,
        [name]: fieldError,
      }));
    } else {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateForm(
      formData,
      LAW_FIRM_STEP2_VALIDATION_RULES
    );

    const formattedErrors = {};
    for (const key in validationErrors) {
      formattedErrors[key] = `${fieldLabels[key]} is required`;
    }

    // Extra website validation
    if (formData.website && !/^https?:\/\//i.test(formData.website)) {
      formattedErrors.website = `${fieldLabels.website} must start with http:// or https://`;
    }

    if (Object.keys(formattedErrors).length > 0) {
      setErrors(formattedErrors);
      return;
    }

    setErrors({});
    onNext();
  };

  return (
    <div>
      <p
        className="signup-desc"
        style={{
          textAlign: 'center',
          marginBottom: 24,
          color: '#3b4252',
          fontWeight: 500,
        }}
      >
        Please provide your law firm's details. This information will appear on
        your professional profile.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-main">
        {/* Firm Name */}
        <div>
          <label className="signup-label-main">
            Firm Name <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.firmName ? 'signup-input-error' : ''}`}
            type="text"
            name="firmName"
            value={formData.firmName || ''}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter your law firm name"
          />
          {errors.firmName && (
            <div className="signup-error-main">{errors.firmName}</div>
          )}
        </div>

        {/* Firm Address */}
        <div>
          <label className="signup-label-main">
            Firm Address <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.firmAddress ? 'signup-input-error' : ''}`}
            type="text"
            name="firmAddress"
            value={formData.firmAddress || ''}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Complete address with city and postal code"
          />
          {errors.firmAddress && (
            <div className="signup-error-main">{errors.firmAddress}</div>
          )}
        </div>

        {/* Registration Number */}
        <div>
          <label className="signup-label-main">
            Firm Registration Number <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.regNumber ? 'signup-input-error' : ''}`}
            type="text"
            name="regNumber"
            value={formData.regNumber || ''}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Official registration number"
          />
          {errors.regNumber && (
            <div className="signup-error-main">{errors.regNumber}</div>
          )}
        </div>

        {/* City / State */}
        <div>
          <label className="signup-label-main">
            City / State <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.cityState ? 'signup-input-error' : ''}`}
            type="text"
            name="cityState"
            value={formData.cityState || ''}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="City, State (e.g., Mumbai, Maharashtra)"
          />
          {errors.cityState && (
            <div className="signup-error-main">{errors.cityState}</div>
          )}
        </div>

        {/* Website */}
        <div>
          <label className="signup-label-main">
            Website / LinkedIn (optional)
          </label>
          <input
            className={`signup-input-main ${errors.website ? 'signup-input-error' : ''}`}
            type="text"
            name="website"
            value={formData.website || ''}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="https://www.yourfirm.com or LinkedIn profile"
          />
          {errors.website && (
            <div className="signup-error-main">{errors.website}</div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 20,
          }}
        >
          <button type="button" onClick={onBack} className="btn btn-secondary">
            Back
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Validating...' : 'Next'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignupLawFirmStep2;

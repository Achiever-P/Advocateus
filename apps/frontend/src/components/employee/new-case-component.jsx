import axios from 'axios';
import { useCallback, useState } from 'react';
import {
  FiArrowLeft,
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiFileText,
  FiMapPin,
  FiUser,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import styled, { createGlobalStyle, keyframes } from 'styled-components';
const BACKEND_URL = process.env.REACT_APP_API_URL;

// Global styles
const GlobalStyles = createGlobalStyle`
  :root {    
    --error: #ef4444;
    --success: #10b981;
    --warning: #f59e0b;
    --text: #1f2937;
    --gray-dark: #d1d5db;
    --white: #ffffff;

    --radius-sm: 0.25rem;
    --radius: 0.375rem;
    --radius-md: 0.5rem;

    --primary: #1a365d;
    --primary-light: #2c4f7c;
    --primary-dark: #0f2942;
    --secondary: #9c4221;
    --secondary-light: #c05621;
    --accent: #d69e2e;
    --accent-light: #ecc94b;

    --light: #f7fafc;
    --dark: #1a202c;
    --text: #2d3748;
    --text-light: #4a5568;
    --text-lighter: #718096;
    --success: #38a169;
    --error: #e53e3e;
    --gray-light: #edf2f7;
    --gray-medium: #e2e8f0;
    --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
    --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    --shadow-md: 0 8px 16px rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
    --transition: all 0.3s ease;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    line-height: 1.5;
    color: var(--text);
    background-color: #f9fafb;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .page {
    padding: 1rem;
    min-height: calc(100vh - 80px);
    max-width: 1600px;
    margin: 0 auto;

    @media (min-width: 768px) {
      padding: 2rem;
    }
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.625rem 1.25rem;
    border: none;
    border-radius: var(--radius);
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: var(--transition);
    text-decoration: none;
    color: white;
    background-color: var(--primary);
    box-shadow: var(--shadow-sm);
    gap: 0.5rem;
    white-space: nowrap;

    &:hover {
      background-color: var(--primary-dark);
      transform: translateY(-1px);
      box-shadow: var(--shadow);
    }

    &:active {
      transform: translateY(0);
    }

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none !important;
    }

    &.btn-primary {
      background-color: var(--secondary);

      &:hover {
        background-color: var(--secondary-light);
      }
    }

    &.btn-outline {
      background-color: transparent;
      border: 1px solid var(--gray-medium);
      color: var(--text);

      &:hover {
        background-color: var(--gray-light);
        color: var(--text);
      }
    }

    &.btn-back {
      background-color: transparent;
      color: var(--primary);
      padding: 0.5rem 1rem;
      font-weight: 500;
      gap: 0.5rem;
      box-shadow: none;

      &:hover {
        background-color: var(--gray-light);
        color: var(--primary-dark);
      }
    }
  }
`;

// Animations
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideInUp = keyframes`
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
`;

// Styled components
const FormWrapper = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 1.5rem;
  background-color: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  animation: ${fadeIn} 0.4s ease forwards;

  @media (min-width: 768px) {
    padding: 2.5rem;
  }
`;

const FormHeader = styled.div`
  margin-bottom: 2rem;
  text-align: center;
  position: relative;
`;

const BackButton = styled.button`
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: var(--primary);
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
  padding: 0.5rem 0;

  &:hover {
    color: var(--primary-dark);
  }

  @media (max-width: 768px) {
    position: relative;
    margin-bottom: 1rem;
    justify-content: center;
    width: 100%;
  }
`;

const FormTitle = styled.h2`
  margin-bottom: 0.5rem;
  color: var(--primary);
  font-size: 1.5rem;
  font-weight: 600;

  @media (min-width: 768px) {
    font-size: 1.75rem;
  }
`;

const FormSubtitle = styled.p`
  color: var(--text-light);
  font-size: 0.875rem;

  @media (min-width: 768px) {
    font-size: 1rem;
  }
`;

const FormProgress = styled.div`
  display: flex;
  justify-content: space-between;
  position: relative;
  margin-bottom: 2.5rem;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 2px;
    background-color: var(--gray-medium);
    z-index: 1;
    transform: translateY(-50%);
  }
`;

const ProgressStep = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;

  ${({ $active }) =>
    $active &&
    `
    span {
      background-color: var(--primary);
      color: white;
      border-color: var(--primary);
    }
    p {
      color: var(--primary);
      font-weight: 500;
    }
  `}

  ${({ $completed }) =>
    $completed &&
    `
    span {
      background-color: var(--success);
      color: white;
      border-color: var(--success);
    }
  `}
`;

const ProgressCircle = styled.span`
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background-color: white;
  border: 2px solid var(--gray-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-light);
  margin-bottom: 0.5rem;
  transition: var(--transition);

  @media (min-width: 768px) {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 0.875rem;
  }
`;

const ProgressLabel = styled.p`
  font-size: 0.75rem;
  color: var(--text-light);
  transition: var(--transition);
  text-align: center;

  @media (min-width: 768px) {
    font-size: 0.875rem;
  }
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  @media (min-width: 768px) {
    gap: 1.75rem;
  }
`;

const FormSection = styled.div`
  animation: ${slideInUp} 0.4s ease forwards;
  animation-delay: ${({ $delay }) => $delay || '0ms'};
`;

const SectionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  @media (min-width: 768px) {
    font-size: 1.125rem;
  }
`;

const FormRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  @media (min-width: 768px) {
    flex-direction: row;
    gap: 1.5rem;
  }
`;

const FormGroup = styled.div`
  flex: 1;
  position: relative;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text);

  ${({ $required }) =>
    $required &&
    `
    &::after {
      content: '*';
      color: var(--error);
      margin-left: 0.25rem;
    }
  `}
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem
    ${({ $hasIcon }) => ($hasIcon ? '2.5rem' : '1rem')};
  border: 1px solid var(--gray-medium);
  border-radius: var(--radius);
  font-size: 0.875rem;
  transition: var(--transition);
  background-color: ${({ $hasIcon }) =>
    $hasIcon ? 'var(--gray-light)' : 'white'};

  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &::placeholder {
    color: var(--text-light);
    opacity: 0.6;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--gray-medium);
  border-radius: var(--radius);
  font-size: 0.875rem;
  transition: var(--transition);
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;

  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--gray-medium);
  border-radius: var(--radius);
  font-size: 0.875rem;
  transition: var(--transition);
  resize: vertical;
  min-height: 120px;
  line-height: 1.5;

  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &::placeholder {
    color: var(--text-light);
    opacity: 0.6;
  }
`;

const InputIcon = styled.span`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
`;

const ErrorMessage = styled.div`
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--error);
  border-radius: var(--radius);
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-left: 3px solid var(--error);
`;

const FormActions = styled.div`
  display: flex;
  flex-direction: column-reverse;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--gray-medium);

  @media (min-width: 576px) {
    flex-direction: row;
    justify-content: space-between;
  }
`;

const Spinner = styled.span`
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
  margin-right: 0.5rem;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const NewCase = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    caseNumber: '',
    client: '', // ← renamed from petitioner
    caseType: '',
    description: '',
    filingDate: '',
    courtName: '',
    judge: '',
    priority: 'medium',
    assignedTo: '',
    status: 'open',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  const generateCaseNumber = useCallback(() => {
    const prefix = formData.caseType
      ? formData.caseType.slice(0, 3).toUpperCase()
      : 'CAS';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${randomNum}-${new Date().getFullYear()}`;
  }, [formData.caseType]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  }, []);

  const validateStep = useCallback(
    (step) => {
      switch (step) {
        case 1:
          if (!formData.title.trim()) {
            setError('Case title is required');
            return false;
          }
          if (!formData.client.trim()) {
            setError('Client name is required');
            return false;
          }
          return true;
        case 2:
          if (!formData.caseType) {
            setError('Please select a case type');
            return false;
          }
          return true;
        case 3:
          return true;
        default:
          return true;
      }
    },
    [formData.title, formData.client, formData.caseType]
  );

  const nextStep = useCallback(
    (e) => {
      e?.preventDefault();
      if (!validateStep(currentStep)) return;
      setError('');
      setCurrentStep((s) => Math.min(s + 1, 3));
    },
    [currentStep, validateStep]
  );

  const prevStep = useCallback((e) => {
    e?.preventDefault();
    setError('');
    setCurrentStep((s) => Math.max(s - 1, 1));
  }, []);

  const handleGoBack = useCallback(() => navigate(-1), [navigate]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (![1, 2, 3].every(validateStep)) return;

      setIsSubmitting(true);
      setError('');
      try {
        const finalCaseData = {
          ...formData,
          caseNumber: formData.caseNumber || generateCaseNumber(),
          createdAt: new Date().toISOString(),
          history: [
            {
              date: new Date().toISOString(),
              event: 'Case Created',
              details: 'Case was created in the system',
            },
          ],
        };
        const { data: saved } = await axios.post(
          `${BACKEND_URL}/cases`,
          finalCaseData
        );
        navigate(`/cases/${saved.caseNumber}`, {
          state: {
            caseData: saved,
            success: true,
            message: `Case "${saved.title}" created successfully`,
          },
        });
      } catch (err) {
        setError(
          err.response?.data?.error || err.message || 'Failed to create case'
        );
        console.error('Error creating case:', err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, generateCaseNumber, navigate, validateStep]
  );

  return (
    <>
      <GlobalStyles />
      <div className="page">
        <FormWrapper>
          <FormHeader>
            <BackButton onClick={handleGoBack}>
              <FiArrowLeft size={18} /> Back
            </BackButton>
            <FormTitle>Create New Case</FormTitle>
            <FormSubtitle>
              Enter the details for your new legal case
            </FormSubtitle>
          </FormHeader>

          <FormProgress>
            <ProgressStep
              $active={currentStep === 1}
              $completed={currentStep > 1}
            >
              <ProgressCircle>1</ProgressCircle>
              <ProgressLabel>Case Details</ProgressLabel>
            </ProgressStep>
            <ProgressStep
              $active={currentStep === 2}
              $completed={currentStep > 2}
            >
              <ProgressCircle>2</ProgressCircle>
              <ProgressLabel>Case Type</ProgressLabel>
            </ProgressStep>
            <ProgressStep
              $active={currentStep === 3}
              $completed={currentStep > 3}
            >
              <ProgressCircle>3</ProgressCircle>
              <ProgressLabel>Additional Info</ProgressLabel>
            </ProgressStep>
          </FormProgress>

          {error && (
            <ErrorMessage>
              <FiX size={18} /> {error}
            </ErrorMessage>
          )}

          <StyledForm onSubmit={handleSubmit}>
            {currentStep === 1 && (
              <FormSection $delay="100ms">
                <SectionTitle>
                  <FiFileText size={20} /> Basic Information
                </SectionTitle>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="title" $required>
                      Case Title
                    </Label>
                    <div style={{ position: 'relative' }}>
                      <InputIcon>
                        <FiFileText size={18} />
                      </InputIcon>
                      <Input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter case title"
                        $hasIcon
                      />
                    </div>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="caseNumber">Case Number</Label>
                    <Input
                      id="caseNumber"
                      name="caseNumber"
                      value={formData.caseNumber}
                      onChange={handleChange}
                      placeholder="Optional case number"
                    />
                  </FormGroup>
                </FormRow>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="client" $required>
                      Client Name
                    </Label>
                    <div style={{ position: 'relative' }}>
                      <InputIcon>
                        <FiUser size={18} />
                      </InputIcon>
                      <Input
                        id="client"
                        name="client"
                        value={formData.client}
                        onChange={handleChange}
                        placeholder="Enter client name"
                        $hasIcon
                      />
                    </div>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="filingDate">Filing Date</Label>
                    <div style={{ position: 'relative' }}>
                      <InputIcon>
                        <FiCalendar size={18} />
                      </InputIcon>
                      <Input
                        type="date"
                        id="filingDate"
                        name="filingDate"
                        value={formData.filingDate}
                        onChange={handleChange}
                        $hasIcon
                      />
                    </div>
                  </FormGroup>
                </FormRow>
              </FormSection>
            )}

            {currentStep === 2 && (
              <FormSection $delay="200ms">
                <SectionTitle>
                  <FiBriefcase size={20} /> Case Classification
                </SectionTitle>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="caseType" $required>
                      Case Type
                    </Label>
                    <Select
                      id="caseType"
                      name="caseType"
                      value={formData.caseType}
                      onChange={handleChange}
                    >
                      <option value="">Select a case type</option>
                      <option value="criminal">Criminal Defense</option>
                      <option value="civil">Civil Litigation</option>
                      <option value="family">Family Law</option>
                      <option value="corporate">Corporate Law</option>
                      <option value="estate">Estate Planning</option>
                      <option value="immigration">Immigration</option>
                      <option value="intellectual">
                        Intellectual Property
                      </option>
                      <option value="tax">Tax Law</option>
                      <option value="other">Other</option>
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="priority">Priority Level</Label>
                    <Select
                      id="priority"
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                      <option value="urgent">Urgent</option>
                    </Select>
                  </FormGroup>
                </FormRow>
                <FormGroup>
                  <Label htmlFor="description">Case Description</Label>
                  <TextArea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Provide a brief description of the case…"
                  />
                </FormGroup>
              </FormSection>
            )}

            {currentStep === 3 && (
              <FormSection $delay="300ms">
                <SectionTitle>
                  <FiMapPin size={20} /> Additional Details
                </SectionTitle>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="courtName">Court Location</Label>
                    <Input
                      id="courtName"
                      name="courtName"
                      value={formData.courtName}
                      onChange={handleChange}
                      placeholder="Enter court location"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="judge">Presiding Judge</Label>
                    <div style={{ position: 'relative' }}>
                      <InputIcon>
                        <FiAward size={18} />
                      </InputIcon>
                      <Input
                        id="judge"
                        name="judge"
                        value={formData.judge}
                        onChange={handleChange}
                        placeholder="Judge’s name"
                        $hasIcon
                      />
                    </div>
                  </FormGroup>
                </FormRow>
                <FormGroup>
                  <Label htmlFor="assignedTo">Assigned Attorney</Label>
                  <div style={{ position: 'relative' }}>
                    <InputIcon>
                      <FiUsers size={18} />
                    </InputIcon>
                    <Input
                      id="assignedTo"
                      name="assignedTo"
                      value={formData.assignedTo}
                      onChange={handleChange}
                      placeholder="Assign to attorney"
                      $hasIcon
                    />
                  </div>
                </FormGroup>
              </FormSection>
            )}

            <FormActions>
              <div>
                {currentStep > 1 && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={prevStep}
                    disabled={isSubmitting}
                  >
                    Back
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {currentStep < 3 ? (
                  <button type="button" className="btn" onClick={nextStep}>
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner /> Creating Case…
                      </>
                    ) : (
                      'Create Case'
                    )}
                  </button>
                )}
              </div>
            </FormActions>
          </StyledForm>
        </FormWrapper>
      </div>
    </>
  );
};

export default NewCase;

// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import styled, { createGlobalStyle, keyframes } from 'styled-components';
// import {
//   FiChevronDown,
//   FiCalendar,
//   FiUser,
//   FiBriefcase,
//   FiFileText,
//   FiMapPin,
//   FiAward,
//   FiStar,
//   FiUsers,
//   FiX
// } from 'react-icons/fi';

// // Global styles
// const GlobalStyles = createGlobalStyle`
//   :root {
//     --error: #ef4444;
//     --success: #10b981;
//     --warning: #f59e0b;
//     --text: #1f2937;
//     --gray-dark: #d1d5db;
//     --white: #ffffff;

//     --radius-sm: 0.25rem;
//     --radius: 0.375rem;
//     --radius-md: 0.5rem;

//     --primary: #1a365d;
//     --primary-light: #2c4f7c;
//     --primary-dark: #0f2942;
//     --secondary: #9c4221;
//     --secondary-light: #c05621;
//     --accent: #d69e2e;
//     --accent-light: #ecc94b;

//     --light: #f7fafc;
//     --dark: #1a202c;
//     --text: #2d3748;
//     --text-light: #4a5568;
//     --text-lighter: #718096;
//     --success: #38a169;
//     --error: #e53e3e;
//     --gray-light: #edf2f7;
//     --gray-medium: #e2e8f0;
//     --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
//     --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
//     --shadow-md: 0 8px 16px rgba(0, 0, 0, 0.1);
//     --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
//     --transition: all 0.3s ease;
//   }

//   * {
//     box-sizing: border-box;
//     margin: 0;
//     padding: 0;
//   }

//   body {
//     font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//     line-height: 1.5;
//     color: var(--text);
//     background-color: #f9fafb;
//     -webkit-font-smoothing: antialiased;
//     -moz-osx-font-smoothing: grayscale;
//   }

//   .page {
//     padding: 1rem;
//     min-height: calc(100vh - 80px);
//     max-width: 1600px;
//     margin: 0 auto;

//     @media (min-width: 768px) {
//       padding: 2rem;
//     }
//   }

//   .btn {
//     display: inline-flex;
//     align-items: center;
//     justify-content: center;
//     padding: 0.625rem 1.25rem;
//     border: none;
//     border-radius: var(--radius);
//     font-size: 0.875rem;
//     font-weight: 500;
//     cursor: pointer;
//     transition: var(--transition);
//     text-decoration: none;
//     color: white;
//     background-color: var(--primary);
//     box-shadow: var(--shadow-sm);
//     gap: 0.5rem;
//     white-space: nowrap;

//     &:hover {
//       background-color: var(--primary-dark);
//       transform: translateY(-1px);
//       box-shadow: var(--shadow);
//     }

//     &:active {
//       transform: translateY(0);
//     }

//     &:disabled {
//       opacity: 0.7;
//       cursor: not-allowed;
//       transform: none !important;
//     }

//     &.btn-primary {
//       background-color: var(--secondary);

//       &:hover {
//         background-color: var(--secondary-light);
//       }
//     }

//     &.btn-outline {
//       background-color: transparent;
//       border: 1px solid var(--gray-medium);
//       color: var(--text);

//       &:hover {
//         background-color: var(--gray-light);
//         color: var(--text);
//       }
//     }
//   }
// `;

// // Animations
// const fadeIn = keyframes`
//   from { opacity: 0; }
//   to { opacity: 1; }
// `;

// const slideInUp = keyframes`
//   from {
//     opacity: 0;
//     transform: translateY(20px);
//   }
//   to {
//     opacity: 1;
//     transform: translateY(0);
//   }
// `;

// // Styled components
// const FormWrapper = styled.div`
//   max-width: 800px;
//   margin: 0 auto;
//   padding: 1.5rem;
//   background-color: white;
//   border-radius: var(--radius-md);
//   box-shadow: var(--shadow-md);
//   animation: ${fadeIn} 0.4s ease forwards;

//   @media (min-width: 768px) {
//     padding: 2.5rem;
//   }
// `;

// const FormHeader = styled.div`
//   margin-bottom: 2rem;
//   text-align: center;
// `;

// const FormTitle = styled.h2`
//   margin-bottom: 0.5rem;
//   color: var(--primary);
//   font-size: 1.5rem;
//   font-weight: 600;

//   @media (min-width: 768px) {
//     font-size: 1.75rem;
//   }
// `;

// const FormSubtitle = styled.p`
//   color: var(--text-light);
//   font-size: 0.875rem;

//   @media (min-width: 768px) {
//     font-size: 1rem;
//   }
// `;

// const FormProgress = styled.div`
//   display: flex;
//   justify-content: space-between;
//   position: relative;
//   margin-bottom: 2rem;
//   gap: 0.5rem;

//   &::before {
//     content: '';
//     position: absolute;
//     top: 50%;
//     left: 0;
//     right: 0;
//     height: 2px;
//     background-color: var(--gray-medium);
//     z-index: 1;
//     transform: translateY(-50%);
//   }
// `;

// const ProgressStep = styled.div`
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   position: relative;
//   z-index: 2;
//   flex: 1;

//   ${({ $active }) => $active && `
//     span {
//       background-color: var(--primary);
//       color: white;
//       border-color: var(--primary);
//     }
//     p {
//       color: var(--primary);
//       font-weight: 500;
//     }
//   `}

//   ${({ $completed }) => $completed && `
//     span {
//       background-color: var(--success);
//       color: white;
//       border-color: var(--success);
//     }
//   `}
// `;

// const ProgressCircle = styled.span`
//   width: 2rem;
//   height: 2rem;
//   border-radius: 50%;
//   background-color: white;
//   border: 2px solid var(--gray-medium);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   font-size: 0.75rem;
//   font-weight: 600;
//   color: var(--text-light);
//   margin-bottom: 0.5rem;
//   transition: var(--transition);

//   @media (min-width: 768px) {
//     width: 2.5rem;
//     height: 2.5rem;
//     font-size: 0.875rem;
//   }
// `;

// const ProgressLabel = styled.p`
//   font-size: 0.75rem;
//   color: var(--text-light);
//   transition: var(--transition);
//   text-align: center;

//   @media (min-width: 768px) {
//     font-size: 0.875rem;
//   }
// `;

// const StyledForm = styled.form`
//   display: flex;
//   flex-direction: column;
//   gap: 1.5rem;
// `;

// const FormSection = styled.div`
//   animation: ${slideInUp} 0.4s ease forwards;
//   animation-delay: ${({ $delay }) => $delay || '0ms'};
// `;

// const SectionTitle = styled.h3`
//   font-size: 1rem;
//   font-weight: 600;
//   color: var(--primary);
//   margin-bottom: 1rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;

//   @media (min-width: 768px) {
//     font-size: 1.125rem;
//   }
// `;

// const FormRow = styled.div`
//   display: flex;
//   flex-direction: column;
//   gap: 1rem;

//   @media (min-width: 768px) {
//     flex-direction: row;
//     gap: 1.5rem;
//   }
// `;

// const FormGroup = styled.div`
//   flex: 1;
//   position: relative;
// `;

// const Label = styled.label`
//   display: block;
//   margin-bottom: 0.5rem;
//   font-size: 0.875rem;
//   font-weight: 500;
//   color: var(--text);

//   ${({ $required }) => $required && `
//     &::after {
//       content: '*';
//       color: var(--error);
//       margin-left: 0.25rem;
//     }
//   `}
// `;

// const Input = styled.input`
//   width: 100%;
//   padding: 0.75rem 1rem 0.75rem ${({ $hasIcon }) => $hasIcon ? '2.5rem' : '1rem'};
//   border: 1px solid var(--gray-medium);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   transition: var(--transition);
//   background-color: ${({ $hasIcon }) => $hasIcon ? 'var(--gray-light)' : 'white'};

//   &:focus {
//     border-color: var(--primary);
//     outline: none;
//     box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//   }

//   &::placeholder {
//     color: var(--text-light);
//     opacity: 0.6;
//   }
// `;

// const Select = styled.select`
//   width: 100%;
//   padding: 0.75rem 1rem;
//   border: 1px solid var(--gray-medium);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   transition: var(--transition);
//   appearance: none;
//   background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
//   background-repeat: no-repeat;
//   background-position: right 0.75rem center;
//   background-size: 1rem;

//   &:focus {
//     border-color: var(--primary);
//     outline: none;
//     box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//   }
// `;

// const TextArea = styled.textarea`
//   width: 100%;
//   padding: 0.75rem 1rem;
//   border: 1px solid var(--gray-medium);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   transition: var(--transition);
//   resize: vertical;
//   min-height: 120px;
//   line-height: 1.5;

//   &:focus {
//     border-color: var(--primary);
//     outline: none;
//     box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//   }

//   &::placeholder {
//     color: var(--text-light);
//     opacity: 0.6;
//   }
// `;

// const InputIcon = styled.span`
//   position: absolute;
//   left: 1rem;
//   top: 50%;
//   transform: translateY(-50%);
//   color: var(--text-light);
// `;

// const ErrorMessage = styled.div`
//   margin-bottom: 1rem;
//   padding: 0.75rem 1rem;
//   background-color: rgba(239, 68, 68, 0.1);
//   color: var(--error);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
//   border-left: 3px solid var(--error);
// `;

// const FormActions = styled.div`
//   display: flex;
//   flex-direction: column-reverse;
//   gap: 1rem;
//   margin-top: 1.5rem;
//   padding-top: 1.5rem;
//   border-top: 1px solid var(--gray-medium);

//   @media (min-width: 576px) {
//     flex-direction: row;
//     justify-content: space-between;
//   }
// `;

// const Spinner = styled.span`
//   display: inline-block;
//   width: 1rem;
//   height: 1rem;
//   border: 2px solid rgba(255, 255, 255, 0.3);
//   border-radius: 50%;
//   border-top-color: white;
//   animation: spin 1s ease-in-out infinite;
//   margin-right: 0.5rem;

//   @keyframes spin {
//     to { transform: rotate(360deg); }
//   }
// `;

// const NewCase = () => {
//   const navigate = useNavigate();
//   const [formData, setFormData] = useState({
//     title: '',
//     caseNumber: '',
//     client: '',
//     caseType: '',
//     description: '',
//     filingDate: '',
//     courtLocation: '',
//     judge: '',
//     priority: 'medium',
//     assignedTo: '',
//     status: 'open'
//   });
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const [currentStep, setCurrentStep] = useState(1);

//   const generateCaseNumber = () => {
//     const prefix = formData.caseType ? formData.caseType.slice(0, 3).toUpperCase() : 'CAS';
//     const randomNum = Math.floor(1000 + Math.random() * 9000);
//     return `${prefix}-${randomNum}-${new Date().getFullYear()}`;
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const validateStep = (step) => {
//     setError('');

//     switch (step) {
//       case 1:
//         if (!formData.title.trim()) {
//           setError('Case title is required');
//           return false;
//         }
//         if (!formData.client.trim()) {
//           setError('Client name is required');
//           return false;
//         }
//         return true;
//       case 2:
//         if (!formData.caseType) {
//           setError('Please select a case type');
//           return false;
//         }
//         return true;
//       default:
//         return true;
//     }
//   };

//   const nextStep = (e) => {
//     e?.preventDefault();

//     if (!validateStep(currentStep)) return;

//     setCurrentStep(prev => Math.min(prev + 1, 3));
//   };

//   const prevStep = (e) => {
//     e?.preventDefault();
//     setCurrentStep(prev => Math.max(prev - 1, 1));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (currentStep < 3) {
//       nextStep();
//       return;
//     }

//     if (!validateStep(1) || !validateStep(2)) {
//       setError('Please complete all required fields');
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const finalCaseData = {
//         ...formData,
//         caseNumber: formData.caseNumber || generateCaseNumber(),
//         createdAt: new Date().toISOString(),
//         history: [{
//           date: new Date().toISOString(),
//           event: 'Case Created',
//           details: 'Case was created in the system'
//         }]
//       };

//       // Simulate API call
//       await new Promise(resolve => setTimeout(resolve, 1500));

//       navigate(`/cases/${finalCaseData.caseNumber}`, {
//         state: {
//           caseData: finalCaseData,
//           success: true,
//           message: `Case "${finalCaseData.title}" created successfully`
//         }
//       });

//     } catch (err) {
//       setError(err.message || 'Failed to create case. Please try again.');
//       console.error('Error creating case:', err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <>
//       <GlobalStyles />
//       <div className="page">
//         <FormWrapper>
//           <FormHeader>
//             <FormTitle>Create New Case</FormTitle>
//             <FormSubtitle>Enter the details for your new legal case</FormSubtitle>
//           </FormHeader>

//           <FormProgress>
//             <ProgressStep $active={currentStep === 1} $completed={currentStep > 1}>
//               <ProgressCircle>1</ProgressCircle>
//               <ProgressLabel>Case Details</ProgressLabel>
//             </ProgressStep>
//             <ProgressStep $active={currentStep === 2} $completed={currentStep > 2}>
//               <ProgressCircle>2</ProgressCircle>
//               <ProgressLabel>Case Type</ProgressLabel>
//             </ProgressStep>
//             <ProgressStep $active={currentStep === 3} $completed={currentStep > 3}>
//               <ProgressCircle>3</ProgressCircle>
//               <ProgressLabel>Additional Info</ProgressLabel>
//             </ProgressStep>
//           </FormProgress>

//           {error && (
//             <ErrorMessage>
//               <FiX size={18} />
//               {error}
//             </ErrorMessage>
//           )}

//           <StyledForm onSubmit={handleSubmit}>
//             {currentStep === 1 && (
//               <FormSection $delay="100ms">
//                 <SectionTitle>
//                   <FiFileText size={20} />
//                   Basic Information
//                 </SectionTitle>
//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="title" $required>Case Title</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiFileText size={18} />
//                       </InputIcon>
//                       <Input
//                         type="text"
//                         id="title"
//                         name="title"
//                         value={formData.title}
//                         onChange={handleChange}
//                         placeholder="Enter case title"
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="caseNumber">Case Number</Label>
//                     <Input
//                       type="text"
//                       id="caseNumber"
//                       name="caseNumber"
//                       value={formData.caseNumber}
//                       onChange={handleChange}
//                       placeholder="Optional case number"
//                     />
//                   </FormGroup>
//                 </FormRow>

//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="client" $required>Client Name</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiUser size={18} />
//                       </InputIcon>
//                       <Input
//                         type="text"
//                         id="client"
//                         name="client"
//                         value={formData.client}
//                         onChange={handleChange}
//                         placeholder="Enter client name"
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="filingDate">Filing Date</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiCalendar size={18} />
//                       </InputIcon>
//                       <Input
//                         type="date"
//                         id="filingDate"
//                         name="filingDate"
//                         value={formData.filingDate}
//                         onChange={handleChange}
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                 </FormRow>
//               </FormSection>
//             )}

//             {currentStep === 2 && (
//               <FormSection $delay="200ms">
//                 <SectionTitle>
//                   <FiBriefcase size={20} />
//                   Case Classification
//                 </SectionTitle>
//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="caseType" $required>Case Type</Label>
//                     <Select
//                       id="caseType"
//                       name="caseType"
//                       value={formData.caseType}
//                       onChange={handleChange}
//                     >
//                       <option value="">Select a case type</option>
//                       <option value="criminal">Criminal Defense</option>
//                       <option value="civil">Civil Litigation</option>
//                       <option value="family">Family Law</option>
//                       <option value="corporate">Corporate Law</option>
//                       <option value="estate">Estate Planning</option>
//                       <option value="immigration">Immigration</option>
//                       <option value="intellectual">Intellectual Property</option>
//                       <option value="tax">Tax Law</option>
//                       <option value="other">Other</option>
//                     </Select>
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="priority">Priority Level</Label>
//                     <Select
//                       id="priority"
//                       name="priority"
//                       value={formData.priority}
//                       onChange={handleChange}
//                     >
//                       <option value="low">Low Priority</option>
//                       <option value="medium">Medium Priority</option>
//                       <option value="high">High Priority</option>
//                       <option value="urgent">Urgent</option>
//                     </Select>
//                   </FormGroup>
//                 </FormRow>

//                 <FormGroup>
//                   <Label htmlFor="description">Case Description</Label>
//                   <TextArea
//                     id="description"
//                     name="description"
//                     value={formData.description}
//                     onChange={handleChange}
//                     placeholder="Provide a brief description of the case..."
//                   />
//                 </FormGroup>
//               </FormSection>
//             )}

//             {currentStep === 3 && (
//               <FormSection $delay="300ms">
//                 <SectionTitle>
//                   <FiMapPin size={20} />
//                   Additional Details
//                 </SectionTitle>
//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="courtLocation">Court Location</Label>
//                     <Input
//                       type="text"
//                       id="courtLocation"
//                       name="courtLocation"
//                       value={formData.courtLocation}
//                       onChange={handleChange}
//                       placeholder="Enter court location"
//                     />
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="judge">Presiding Judge</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiAward size={18} />
//                       </InputIcon>
//                       <Input
//                         type="text"
//                         id="judge"
//                         name="judge"
//                         value={formData.judge}
//                         onChange={handleChange}
//                         placeholder="Judge's name"
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                 </FormRow>

//                 <FormGroup>
//                   <Label htmlFor="assignedTo">Assigned Attorney</Label>
//                   <div style={{ position: 'relative' }}>
//                     <InputIcon>
//                       <FiUsers size={18} />
//                     </InputIcon>
//                     <Input
//                       type="text"
//                       id="assignedTo"
//                       name="assignedTo"
//                       value={formData.assignedTo}
//                       onChange={handleChange}
//                       placeholder="Assign to attorney"
//                       $hasIcon
//                     />
//                   </div>
//                 </FormGroup>
//               </FormSection>
//             )}

//             <FormActions>
//               <div>
//                 {currentStep > 1 && (
//                   <button
//                     type="button"
//                     className="btn btn-outline"
//                     onClick={prevStep}
//                     disabled={isSubmitting}
//                   >
//                     Back
//                   </button>
//                 )}
//               </div>
//               <div style={{ display: 'flex', gap: '1rem' }}>
//                 {currentStep < 3 ? (
//                   <button
//                     type="button"
//                     className="btn"
//                     onClick={nextStep}
//                   >
//                     Continue
//                   </button>
//                 ) : (
//                   <button
//                     type="submit"
//                     className="btn btn-primary"
//                     disabled={isSubmitting}
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <Spinner />
//                         Creating Case...
//                       </>
//                     ) : 'Create Case'}
//                   </button>
//                 )}
//               </div>
//             </FormActions>
//           </StyledForm>
//         </FormWrapper>
//       </div>
//     </>
//   );
// };

// export default NewCase;

// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import styled, { createGlobalStyle, keyframes } from 'styled-components';
// import { FiChevronDown, FiCalendar, FiUser, FiBriefcase, FiFileText, FiMapPin, FiAward, FiStar, FiUsers, FiX } from 'react-icons/fi';

// fetch("/api/new-case-component");

// // Global styles
// const GlobalStyles = createGlobalStyle`
//   :root {
//      --error: #ef4444;
//     --success: #10b981;
//     --warning: #f59e0b;
//     --text: #1f2937;
//     --gray-dark: #d1d5db;
//     --white: #ffffff;

//     --radius-sm: 0.25rem;
//     --radius: 0.375rem;
//     --radius-md: 0.5rem;

//   --primary: #1a365d;
//   --primary-light: #2c4f7c;
//   --primary-dark: #0f2942;
//   --secondary: #9c4221;
//   --secondary-light: #c05621;
//   --accent: #d69e2e;
//   --accent-light: #ecc94b;

//   --light: #f7fafc;
//   --dark: #1a202c;
//   --text: #2d3748;
//   --text-light: #4a5568;
//   --text-lighter: #718096;
//   --success: #38a169;
//   --error: #e53e3e;
//   --gray-light: #edf2f7;
//   --gray-medium: #e2e8f0;
//   --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
//   --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
//   --shadow-md: 0 8px 16px rgba(0, 0, 0, 0.1);
//   --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
//   --transition: all 0.3s ease;
//   }

//   * {
//     box-sizing: border-box;
//     margin: 0;
//     padding: 0;
//   }

//   body {
//     font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//     line-height: 1.5;
//     color: var(--text);
//     background-color: #f9fafb;
//     -webkit-font-smoothing: antialiased;
//     -moz-osx-font-smoothing: grayscale;
//   }

//   .page {
//     padding: 2rem;
//     min-height: calc(100vh - 80px);
//     max-width: 1600px;
//     margin: 0 auto;
//   }

//   .btn {
//     display: inline-flex;
//     align-items: center;
//     justify-content: center;
//     padding: 0.625rem 1.25rem;
//     border: none;
//     border-radius: var(--radius);
//     font-size: 0.875rem;
//     font-weight: 500;
//     cursor: pointer;
//     transition: var(--transition);
//     text-decoration: none;
//     color: white;
//     background-color: var(--primary);
//     box-shadow: var(--shadow-sm);
//     gap: 0.5rem;

//     &:hover {
//       background-color: var(--primary-dark);
//       transform: translateY(-1px);
//       box-shadow: var(--shadow);
//     }

//     &:active {
//       transform: translateY(0);
//     }

//     &:disabled {
//       opacity: 0.7;
//       cursor: not-allowed;
//       transform: none !important;
//     }

//     &.btn-primary {
//       background-color: var(--secondary);

//       &:hover {
//         background-color: var(--secondary-light);
//       }
//     }

//     &.btn-outline {
//       background-color: transparent;
//       border: 1px solid var(--gray-medium);
//       color: var(--text);

//       &:hover {
//         background-color: var(--gray-light);
//         color: var(--text);
//       }
//     }
//   }
// `;

// // Animations
// const fadeIn = keyframes`
//   from { opacity: 0; }
//   to { opacity: 1; }
// `;

// const slideInUp = keyframes`
//   from {
//     opacity: 0;
//     transform: translateY(20px);
//   }
//   to {
//     opacity: 1;
//     transform: translateY(0);
//   }
// `;

// const pulse = keyframes`
//   0% { transform: scale(1); }
//   50% { transform: scale(1.02); }
//   100% { transform: scale(1); }
// `;

// // Styled components
// const FormWrapper = styled.div`
//   max-width: 800px;
//   margin: 0 auto;
//   padding: 2.5rem;
//   background-color: white;
//   border-radius: var(--radius-md);
//   box-shadow: var(--shadow-md);
//   animation: ${fadeIn} 0.4s ease forwards;
// `;

// const FormHeader = styled.div`
//   margin-bottom: 2rem;
//   text-align: center;
// `;

// const FormTitle = styled.h2`
//   margin-bottom: 0.5rem;
//   color: var(--primary);
//   font-size: 1.75rem;
//   font-weight: 600;
// `;

// const FormSubtitle = styled.p`
//   color: var(--text-light);
//   font-size: 1rem;
// `;

// const FormProgress = styled.div`
//   display: flex;
//   justify-content: space-between;
//   position: relative;
//   margin-bottom: 2.5rem;

//   &::before {
//     content: '';
//     position: absolute;
//     top: 50%;
//     left: 0;
//     right: 0;
//     height: 2px;
//     background-color: var(--gray-medium);
//     z-index: 1;
//     transform: translateY(-50%);
//   }
// `;

// const ProgressStep = styled.div`
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   position: relative;
//   z-index: 2;

//   ${({ $active }) => $active && `
//     span {
//       background-color: var(--primary);
//       color: white;
//       border-color: var(--primary);
//     }
//     p {
//       color: var(--primary);
//       font-weight: 500;
//     }
//   `}

//   ${({ $completed }) => $completed && `
//     span {
//       background-color: var(--success);
//       color: white;
//       border-color: var(--success);
//     }
//   `}
// `;

// const ProgressCircle = styled.span`
//   width: 2.5rem;
//   height: 2.5rem;
//   border-radius: 50%;
//   background-color: white;
//   border: 2px solid var(--gray-medium);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   font-size: 0.875rem;
//   font-weight: 600;
//   color: var(--text-light);
//   margin-bottom: 0.5rem;
//   transition: var(--transition);
// `;

// const ProgressLabel = styled.p`
//   font-size: 0.875rem;
//   color: var(--text-light);
//   transition: var(--transition);
// `;

// const StyledForm = styled.form`
//   display: flex;
//   flex-direction: column;
//   gap: 1.75rem;
// `;

// const FormSection = styled.div`
//   animation: ${slideInUp} 0.4s ease forwards;
//   animation-delay: ${({ $delay }) => $delay || '0ms'};
// `;

// const SectionTitle = styled.h3`
//   font-size: 1.125rem;
//   font-weight: 600;
//   color: var(--primary);
//   margin-bottom: 1rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
// `;

// const FormRow = styled.div`
//   display: flex;
//   gap: 1.5rem;

//   @media (max-width: 768px) {
//     flex-direction: column;
//     gap: 1.25rem;
//   }
// `;

// const FormGroup = styled.div`
//   flex: 1;
//   position: relative;
// `;

// const Label = styled.label`
//   display: block;
//   margin-bottom: 0.5rem;
//   font-size: 0.875rem;
//   font-weight: 500;
//   color: var(--text);

//   ${({ $required }) => $required && `
//     &::after {
//       content: '*';
//       color: var(--error);
//       margin-left: 0.25rem;
//     }
//   `}
// `;

// const Input = styled.input`
//   width: 100%;
//   padding: 0.75rem 1rem 0.75rem ${({ $hasIcon }) => $hasIcon ? '2.5rem' : '1rem'};
//   border: 1px solid var(--gray-medium);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   transition: var(--transition);
//   background-color: ${({ $hasIcon }) => $hasIcon ? 'var(--gray-light)' : 'white'};

//   &:focus {
//     border-color: var(--primary);
//     outline: none;
//     box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//   }

//   &::placeholder {
//     color: var(--text-light);
//     opacity: 0.6;
//   }
// `;

// const Select = styled.select`
//   width: 100%;
//   padding: 0.75rem 1rem;
//   border: 1px solid var(--gray-medium);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   transition: var(--transition);
//   appearance: none;
//   background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
//   background-repeat: no-repeat;
//   background-position: right 0.75rem center;
//   background-size: 1rem;

//   &:focus {
//     border-color: var(--primary);
//     outline: none;
//     box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//   }
// `;

// const TextArea = styled.textarea`
//   width: 100%;
//   padding: 0.75rem 1rem;
//   border: 1px solid var(--gray-medium);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   transition: var(--transition);
//   resize: vertical;
//   min-height: 120px;
//   line-height: 1.5;

//   &:focus {
//     border-color: var(--primary);
//     outline: none;
//     box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
//   }

//   &::placeholder {
//     color: var(--text-light);
//     opacity: 0.6;
//   }
// `;

// const InputIcon = styled.span`
//   position: absolute;
//   left: 1rem;
//   top: 50%;
//   transform: translateY(-50%);
//   color: var(--text-light);
// `;

// const ErrorMessage = styled.div`
//   margin-bottom: 1rem;
//   padding: 0.75rem 1rem;
//   background-color: rgba(239, 68, 68, 0.1);
//   color: var(--error);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
//   border-left: 3px solid var(--error);
// `;

// const SuccessMessage = styled.div`
//   margin-bottom: 1rem;
//   padding: 0.75rem 1rem;
//   background-color: rgba(16, 185, 129, 0.1);
//   color: var(--success);
//   border-radius: var(--radius);
//   font-size: 0.875rem;
//   display: flex;
//   align-items: center;
//   gap: 0.5rem;
//   border-left: 3px solid var(--success);
// `;

// const FormActions = styled.div`
//   display: flex;
//   justify-content: space-between;
//   margin-top: 2rem;
//   padding-top: 1.5rem;
//   border-top: 1px solid var(--gray-medium);

//   @media (max-width: 576px) {
//     flex-direction: column-reverse;
//     gap: 1rem;
//   }
// `;

// const Spinner = styled.span`
//   display: inline-block;
//   width: 1rem;
//   height: 1rem;
//   border: 2px solid rgba(255, 255, 255, 0.3);
//   border-radius: 50%;
//   border-top-color: white;
//   animation: spin 1s ease-in-out infinite;
//   margin-right: 0.5rem;

//   @keyframes spin {
//     to { transform: rotate(360deg); }
//   }
// `;

// const NewCase = () => {
//   const navigate = useNavigate();
//   const [formData, setFormData] = useState({
//     title: '',
//     caseNumber: '',
//     client: '',
//     caseType: '',
//     description: '',
//     filingDate: '',
//     courtLocation: '',
//     judge: '',
//     priority: '',
//     assignedTo: '',
//     status: ''
//   });
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const [currentStep, setCurrentStep] = useState(1);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prevState => ({
//       ...prevState,
//       [name]: value
//     }));
//   };

//   const nextStep = (e) => {
//     // Prevent default behavior (important)
//     if (e) e.preventDefault();

//     // Validate current step before proceeding
//     if (currentStep === 1 && (!formData.title || !formData.client)) {
//       setError('Please fill in all required fields');
//       return;
//     }
//     if (currentStep === 2 && !formData.caseType) {
//       setError('Please select a case type');
//       return;
//     }
//     setCurrentStep(prev => Math.min(prev + 1, 3));
//     setError('');
//   };

//   const prevStep = (e) => {
//     if (e) e.preventDefault();
//     setCurrentStep(prev => Math.max(prev - 1, 1));
//     setError('');
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // Only submit if we're on the final step
//     if (currentStep < 3) {
//       nextStep(e);
//       return;
//     }

//     setIsSubmitting(true);
//     setError('');

//     // Final validation
//     if (!formData.title || !formData.client || !formData.caseType) {
//       setError('Please fill in all required fields');
//       setIsSubmitting(false);
//       return;
//     }

//      try {
//       // Simulate API call
//       await new Promise(resolve => setTimeout(resolve, 1500));
//       console.log('Case created:', formData);

//       // Show success state before redirecting
//       setError('');
//       await new Promise(resolve => setTimeout(resolve, 1000));

//       navigate('/cases', {
//         state: {
//           success: true,
//           message: `Case "${formData.title}" created successfully`
//         }
//       });
//     } catch (err) {
//       setError('Failed to create case. Please try again.');
//       console.error('Error creating case:', err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <>
//       <GlobalStyles />
//       <div className="page">
//         <FormWrapper>
//           <FormHeader>
//             <FormTitle>Create New Case</FormTitle>
//             <FormSubtitle>Enter the details for your new legal case</FormSubtitle>
//           </FormHeader>

//           <FormProgress>
//             <ProgressStep $active={currentStep === 1} $completed={currentStep > 1}>
//               <ProgressCircle>1</ProgressCircle>
//               <ProgressLabel>Case Details</ProgressLabel>
//             </ProgressStep>
//             <ProgressStep $active={currentStep === 2} $completed={currentStep > 2}>
//               <ProgressCircle>2</ProgressCircle>
//               <ProgressLabel>Case Type</ProgressLabel>
//             </ProgressStep>
//             <ProgressStep $active={currentStep === 3} $completed={currentStep > 3}>
//               <ProgressCircle>3</ProgressCircle>
//               <ProgressLabel>Additional Info</ProgressLabel>
//             </ProgressStep>
//           </FormProgress>

//           {error && (
//             <ErrorMessage>
//               <FiX size={18} />
//               {error}
//             </ErrorMessage>
//           )}

//           <StyledForm onSubmit={handleSubmit}>
//             {currentStep === 1 && (
//               <FormSection $delay="100ms">
//                 <SectionTitle>
//                   <FiFileText size={20} />
//                   Basic Information
//                 </SectionTitle>
//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="title" $required>Case Title</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiFileText size={18} />
//                       </InputIcon>
//                       <Input
//                         type="text"
//                         id="title"
//                         name="title"
//                         value={formData.title}
//                         onChange={handleChange}
//                         placeholder="Enter case title"
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="caseNumber">Case Number</Label>
//                     <Input
//                       type="text"
//                       id="caseNumber"
//                       name="caseNumber"
//                       value={formData.caseNumber}
//                       onChange={handleChange}
//                       placeholder="Optional case number"
//                     />
//                   </FormGroup>
//                 </FormRow>

//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="client" $required>Client Name</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiUser size={18} />
//                       </InputIcon>
//                       <Input
//                         type="text"
//                         id="client"
//                         name="client"
//                         value={formData.client}
//                         onChange={handleChange}
//                         placeholder="Enter client name"
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="filingDate">Filing Date</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiCalendar size={18} />
//                       </InputIcon>
//                       <Input
//                         type="date"
//                         id="filingDate"
//                         name="filingDate"
//                         value={formData.filingDate}
//                         onChange={handleChange}
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                 </FormRow>
//               </FormSection>
//             )}

//             {currentStep === 2 && (
//               <FormSection $delay="200ms">
//                 <SectionTitle>
//                   <FiBriefcase size={20} />
//                   Case Classification
//                 </SectionTitle>
//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="caseType" $required>Case Type</Label>
//                     <Select
//                       id="caseType"
//                       name="caseType"
//                       value={formData.caseType}
//                       onChange={handleChange}
//                     >
//                       <option value="">Select a case type</option>
//                       <option value="criminal">Criminal Defense</option>
//                       <option value="civil">Civil Litigation</option>
//                       <option value="family">Family Law</option>
//                       <option value="corporate">Corporate Law</option>
//                       <option value="estate">Estate Planning</option>
//                       <option value="immigration">Immigration</option>
//                       <option value="intellectual">Intellectual Property</option>
//                       <option value="tax">Tax Law</option>
//                       <option value="other">Other</option>
//                     </Select>
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="priority">Priority Level</Label>
//                     <Select
//                       id="priority"
//                       name="priority"
//                       value={formData.priority}
//                       onChange={handleChange}
//                     >
//                       <option value="low">Low Priority</option>
//                       <option value="medium">Medium Priority</option>
//                       <option value="high">High Priority</option>
//                       <option value="urgent">Urgent</option>
//                     </Select>
//                   </FormGroup>
//                 </FormRow>

//                 <FormGroup>
//                   <Label htmlFor="description">Case Description</Label>
//                   <TextArea
//                     id="description"
//                     name="description"
//                     value={formData.description}
//                     onChange={handleChange}
//                     placeholder="Provide a brief description of the case..."
//                   />
//                 </FormGroup>
//               </FormSection>
//             )}

//             {currentStep === 3 && (
//               <FormSection $delay="300ms">
//                 <SectionTitle>
//                   <FiMapPin size={20} />
//                   Additional Details
//                 </SectionTitle>
//                 <FormRow>
//                   <FormGroup>
//                     <Label htmlFor="courtLocation">Court Location</Label>
//                     <Input
//                       type="text"
//                       id="courtLocation"
//                       name="courtLocation"
//                       value={formData.courtLocation}
//                       onChange={handleChange}
//                       placeholder="Enter court location"
//                     />
//                   </FormGroup>
//                   <FormGroup>
//                     <Label htmlFor="judge">Presiding Judge</Label>
//                     <div style={{ position: 'relative' }}>
//                       <InputIcon>
//                         <FiAward size={18} />
//                       </InputIcon>
//                       <Input
//                         type="text"
//                         id="judge"
//                         name="judge"
//                         value={formData.judge}
//                         onChange={handleChange}
//                         placeholder="Judge's name"
//                         $hasIcon
//                       />
//                     </div>
//                   </FormGroup>
//                 </FormRow>

//                 <FormGroup>
//                   <Label htmlFor="assignedTo">Assigned Attorney</Label>
//                   <div style={{ position: 'relative' }}>
//                     <InputIcon>
//                       <FiUsers size={18} />
//                     </InputIcon>
//                     <Input
//                       type="text"
//                       id="assignedTo"
//                       name="assignedTo"
//                       value={formData.assignedTo}
//                       onChange={handleChange}
//                       placeholder="Assign to attorney"
//                       $hasIcon
//                     />
//                   </div>
//                 </FormGroup>
//               </FormSection>
//             )}

//             <FormActions>
//               <div>
//                 {currentStep > 1 && (
//                   <button
//                     type="button"
//                     className="btn btn-outline"
//                     onClick={prevStep}
//                     disabled={isSubmitting}
//                   >
//                     Back
//                   </button>
//                 )}
//               </div>
//               <div style={{ display: 'flex', gap: '1rem' }}>
//                 {currentStep < 3 ? (
//                   <button
//                     type="button"
//                     className="btn"
//                     onClick={nextStep}
//                   >
//                     Continue
//                   </button>
//                 ) : (
//                   <button
//                     type="submit"
//                     className="btn btn-primary"
//                     disabled={isSubmitting}
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <Spinner />
//                         Creating Case...
//                       </>
//                     ) : 'Create Case'}
//                   </button>
//                 )}
//               </div>
//             </FormActions>
//           </StyledForm>
//         </FormWrapper>
//       </div>
//     </>
//   );
// };

// export default NewCase;

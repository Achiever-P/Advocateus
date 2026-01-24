import React from 'react';
import styled from 'styled-components';

const ProgressContainer = styled.div`
  position: ${(props) => (props.inline ? 'relative' : 'fixed')};
  top: ${(props) => (props.inline ? 'auto' : '0')};
  left: ${(props) => (props.inline ? 'auto' : '0')};
  right: ${(props) => (props.inline ? 'auto' : '0')};
  z-index: ${(props) => (props.inline ? 'auto' : '1000')};
  background: white;
  border-bottom: ${(props) =>
    props.inline ? 'none' : '1px solid var(--gray-light)'};
  padding: 0.75rem 0;
  box-shadow: ${(props) =>
    props.inline ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.1)'};
  backdrop-filter: ${(props) => (props.inline ? 'none' : 'blur(10px)')};
  border-radius: ${(props) => (props.inline ? '8px' : '0')};
  margin-bottom: ${(props) => (props.inline ? '1rem' : '0')};

  @media (max-width: 768px) {
    padding: 0.5rem 0;
  }
`;

const ProgressWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;

  @media (max-width: 768px) {
    padding: 0 0.75rem;
  }
`;

const ProgressBar = styled.div`
  display: flex;
  justify-content: space-between;
  position: relative;
  margin-bottom: 0.5rem;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 3px;
    background-color: var(--gray-medium);
    z-index: 1;
    transform: translateY(-50%);
    border-radius: 2px;
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    height: 3px;
    background-color: var(--success);
    z-index: 2;
    transform: translateY(-50%);
    border-radius: 2px;
    width: ${(props) => props.progress}%;
    transition: width 0.3s ease;
  }
`;

const ProgressStep = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 3;
  background: white;
  padding: 0 0.5rem;

  ${({ $active }) =>
    $active &&
    `
    span {
      background-color: var(--primary);
      color: white;
      border-color: var(--primary);
      transform: scale(1.1);
    }
    p {
      color: var(--primary);
      font-weight: 600;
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
    p {
      color: var(--success);
      font-weight: 500;
    }
  `}
`;

const ProgressCircle = styled.span`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background-color: white;
  border: 3px solid var(--gray-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-light);
  margin-bottom: 0.5rem;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    width: 2rem;
    height: 2rem;
    font-size: 0.75rem;
  }
`;

const ProgressLabel = styled.p`
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-light);
  text-align: center;
  margin: 0;
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    font-size: 0.625rem;
  }
`;

const ProgressText = styled.div`
  text-align: center;
  color: var(--text-light);
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.5rem;

  @media (max-width: 768px) {
    font-size: 0.75rem;
    margin-bottom: 0.25rem;
  }
`;

const ProgressBarComponent = ({
  steps,
  currentStep,
  title = 'Signup Progress',
  showPercentage = true,
  inline = false,
}) => {
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <ProgressContainer inline={inline}>
      <ProgressWrapper>
        <ProgressText>
          {title} - Step {currentStep} of {steps.length}
          {showPercentage && ` (${Math.round(progress)}% Complete)`}
        </ProgressText>
        <ProgressBar progress={progress}>
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isActive = stepNumber === currentStep;
            const isCompleted = stepNumber < currentStep;

            return (
              <ProgressStep
                key={stepNumber}
                $active={isActive}
                $completed={isCompleted}
              >
                <ProgressCircle>
                  {isCompleted ? '✓' : stepNumber}
                </ProgressCircle>
                <ProgressLabel>{step}</ProgressLabel>
              </ProgressStep>
            );
          })}
        </ProgressBar>
      </ProgressWrapper>
    </ProgressContainer>
  );
};

export default ProgressBarComponent;

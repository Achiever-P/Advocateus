import axios from 'axios';
import { useEffect, useState } from 'react';
import {
  FaArrowLeft,
  FaChevronDown,
  FaFileAlt,
  FaMapMarkerAlt,
  FaUsers,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';

// Styled components (unchanged):
const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const ScheduleMeetingContainer = styled.div`
  padding: 2rem 1rem;
  max-width: 1200px;
  margin: 0 auto;
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  color: #2d3748;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;

  @media (max-width: 768px) {
    padding: 1.5rem 1rem;
  }

  @media (max-width: 480px) {
    padding: 1rem 0.75rem;
  }
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #2c4f7c;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  margin-bottom: 1.5rem;
  padding: 0.5rem 0;
  transition: color 0.2s ease;

  &:hover {
    color: #1a365d;
  }

  svg {
    font-size: 0.875rem;
  }
`;

const ScheduleMeetingCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow:
    0 10px 25px -5px rgba(0, 0, 0, 0.05),
    0 10px 10px -5px rgba(0, 0, 0, 0.02);
  padding: 2.5rem;
  margin: 0 auto;
  max-width: 800px;
  width: 100%;
  border: 1px solid #edf2f7;
  box-sizing: border-box;
  overflow: hidden;
  overflow-wrap: anywhere;

  @media (max-width: 768px) {
    padding: 1.75rem;
  }

  @media (max-width: 480px) {
    padding: 1.25rem;
    border-radius: 8px;
  }

  @media (max-width: 360px) {
    padding: 1rem;
  }
`;

const MeetingHeader = styled.div`
  margin-bottom: 2.5rem;
  text-align: center;

  h2 {
    color: #0f2942;
    margin-bottom: 0.5rem;
    font-size: 1.875rem;
    font-weight: 700;
    letter-spacing: -0.025em;
    overflow-wrap: anywhere;

    @media (max-width: 480px) {
      font-size: 1.5rem;
    }
  }

  p {
    color: #718096;
    margin: 0;
    font-size: 1.125rem;
    overflow-wrap: anywhere;

    @media (max-width: 480px) {
      font-size: 1rem;
    }
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: relative;

  ${(props) =>
    props.$active &&
    css`
      label {
        color: #0f2942;
      }
    `}
`;

const Label = styled.label`
  font-weight: 600;
  color: #4a5568;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
`;

const Required = styled.span`
  color: #e53e3e;
  margin-left: 2px;
`;

const FormRow = styled.div`
  display: flex;
  gap: 1.25rem;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1.5rem;
  }

  ${FormGroup} {
    flex: 1;
  }
`;

const Input = styled.input`
  padding: 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  background-color: white;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const TextArea = styled.textarea`
  padding: 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  resize: vertical;
  min-height: 120px;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const SelectWrapper = styled.div`
  position: relative;
`;

const Select = styled.select`
  padding: 0.875rem 1rem;
  padding-right: 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  appearance: none;
  background-color: white;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }
`;

const InputWithIcon = styled.div`
  position: relative;
`;

const InputIcon = styled.span`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  pointer-events: none;
`;

const SelectArrow = styled(FaChevronDown)`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  pointer-events: none;
  font-size: 0.875rem;
`;

const CheckboxGroup = styled.div`
  margin-top: 0.5rem;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  user-select: none;
  color: #4a5568;
  font-size: 0.9375rem;
`;

const CheckboxInput = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

const CheckboxCustom = styled.span`
  position: relative;
  height: 1.25rem;
  width: 1.25rem;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  transition: all 0.2s ease;
  flex-shrink: 0;

  ${CheckboxLabel}:hover & {
    border-color: #2c4f7c;
  }

  ${CheckboxInput}:checked ~ & {
    background-color: #2c4f7c;
    border-color: #2c4f7c;
  }

  &:after {
    content: '';
    position: absolute;
    display: none;
    left: 7px;
    top: 3px;
    width: 5px;
    height: 10px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  ${CheckboxInput}:checked ~ &:after {
    display: block;
  }
`;

const Alert = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  font-weight: 500;
  font-size: 0.9375rem;
`;

const AlertError = styled(Alert)`
  background-color: #fff5f5;
  color: #e53e3e;
  border-left: 4px solid #e53e3e;
`;

const AlertSuccess = styled(Alert)`
  background-color: #f0fff4;
  color: #38a169;
  border-left: 4px solid #38a169;
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: flex-end;

  @media (max-width: 768px) {
    flex-direction: column-reverse;
  }
`;

const Button = styled.button`
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const PrimaryButton = styled(Button)`
  background-color: #1a365d;
  color: white;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:hover {
    background-color: #2c4f7c;
  }

  &:active {
    background-color: #2b6cb0;
  }

  &:disabled {
    background-color: #bee3f8;
    cursor: not-allowed;
  }
`;

const SecondaryButton = styled(Button)`
  background-color: white;
  color: #4a5568;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:hover {
    background-color: #f7fafc;
    border-color: #cbd5e0;
  }

  &:active {
    background-color: #edf2f7;
  }
`;

const Spinner = styled.span`
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: ${spin} 1s ease-in-out infinite;
`;

const Hint = styled.small`
  color: #718096;
  font-size: 0.8125rem;
  margin-top: 0.25rem;
  display: block;
`;

// Component
const ScheduleMeeting = () => {
  const navigate = useNavigate();

  // ─── Set these to your actual IDs or retrieve from auth context ───
  const CLIENT_ID = 'REPLACE_WITH_ACTUAL_CLIENT_ID';
  const LAWYER_ID = 'REPLACE_WITH_ACTUAL_LAWYER_ID';
  // ─────────────────────────────────────────────────────────────────────

  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    duration: '',
    location: '',
    meetingType: '',
    participants: '',
    relatedCase: '',
    description: '',
    reminder: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [casesData, setCasesData] = useState([]);
  const [freeSlots, setFreeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false); // <-- new state for available slots
  const [activeField, setActiveField] = useState(null);

  // Fetch “cases” (unchanged)
  useEffect(() => {
    // Simulate API call to fetch cases
    const fetchCases = async () => {
      try {
        // In a real app, you would fetch from your API
        const mockCases = [
          { id: 1, title: 'Wilson v. State' },
          { id: 2, title: 'Hernandez Estate' },
          { id: 3, title: 'Johnson Contract Dispute' },
          { id: 4, title: 'Davis Family Trust' },
          { id: 5, title: 'Rivera Immigration Case' },
        ];
        setCasesData(mockCases);
      } catch (err) {
        console.error('Error fetching cases:', err);
      }
    };
    fetchCases();
  }, []);

  // ─── NEW: Whenever the date changes, fetch available slots for that lawyer ───
  useEffect(() => {
    const fetchFreeSlots = async () => {
      if (!formData.date) {
        setFreeSlots([]);
        return;
      }
      setLoadingSlots(true);
      try {
        const BACKEND_URL = process.env.REACT_APP_API_URL;
        const response = await axios.get(
          `${BACKEND_URL}/availability/${LAWYER_ID}?date=${formData.date}`
        );
        setFreeSlots(response.data.slots || []);
      } catch (err) {
        console.error('Error fetching free slots:', err);
        setFreeSlots([]); // fallback
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchFreeSlots();
  }, [formData.date, LAWYER_ID]);
  // ───────────────────────────────────────────────────────────────────────────

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFocus = (fieldName) => {
    setActiveField(fieldName);
  };

  const handleBlur = () => {
    setActiveField(null);
  };
  const BACKEND_URL = process.env.REACT_APP_API_URL;

  // ───────────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    // Basic validation
    if (!formData.title || !formData.date || !formData.time) {
      setError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const calendarEvent = {
        title: formData.title,
        date: formData.date,
        time: formData.time,
        duration: formData.duration,
        location: formData.location,
        description: formData.description,
        participants: formData.participants.split(',').map((p) => p.trim()),
        relatedCase: formData.relatedCase,
      };

      console.log('📤 Posting payload:', calendarEvent);
      const response = await axios.post(
        `${BACKEND_URL}/appointments`,
        calendarEvent
      );
      console.log('📥 Response from backend:', response.data);

      const appointmentFromBackend = response.data.appointment;
      // Build the object that CalendarPage expects for `newEvent`
      const newEvent = {
        _id: appointmentFromBackend._id,
        start_datetime: appointmentFromBackend.start_datetime,
        end_datetime: appointmentFromBackend.end_datetime,
        mode: appointmentFromBackend.mode,
        notes: appointmentFromBackend.notes,
      };

      setSuccess('Meeting scheduled successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard', {
          state: {
            success: true,
            message: `Meeting "${formData.title}" scheduled successfully`,
            newEvent, // pass the real appointment object
          },
        });
      }, 1500);
    } catch (err) {
      console.error('Error scheduling meeting:', err);
      if (err.response?.status === 409) {
        setError('That time slot is already booked.');
      } else {
        setError(
          err.message || 'Failed to schedule meeting. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  // ───────────────────────────────────────────────────────────────────────────

  return (
    <ScheduleMeetingContainer>
      <BackButton onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back to Dashboard
      </BackButton>

      <ScheduleMeetingCard>
        <MeetingHeader>
          <h2>Schedule a Meeting</h2>
          <p>Enter meeting details to add to your calendar</p>
        </MeetingHeader>

        {error && <AlertError>{error}</AlertError>}
        {success && <AlertSuccess>{success}</AlertSuccess>}

        <Form onSubmit={handleSubmit}>
          <FormGroup $active={activeField === 'title'}>
            <Label htmlFor="title">
              Meeting Title <Required>*</Required>
            </Label>
            <Input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              onFocus={() => handleFocus('title')}
              onBlur={handleBlur}
              required
              placeholder="E.g., Client Consultation, Case Review"
            />
          </FormGroup>

          <FormRow>
            <FormGroup $active={activeField === 'date'}>
              <Label htmlFor="date">
                Date <Required>*</Required>
              </Label>
              <Input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                onFocus={() => handleFocus('date')}
                onBlur={handleBlur}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </FormGroup>
            <FormGroup $active={activeField === 'time'}>
              <Label htmlFor="time">
                Time <Required>*</Required>
              </Label>
              <SelectWrapper>
                <Select
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  onFocus={() => handleFocus('time')}
                  onBlur={handleBlur}
                  required
                >
                  <option value="" disabled>
                    {loadingSlots
                      ? 'Loading slots…'
                      : formData.date && freeSlots.length === 0
                        ? 'No available slots'
                        : freeSlots.length > 0
                          ? 'Select a time'
                          : 'Choose date first'}
                  </option>
                  {freeSlots.map((slot) => (
                    <option key={slot.start} value={slot.start}>
                      {slot.start} – {slot.end} ({slot.mode})
                    </option>
                  ))}
                </Select>
                <SelectArrow />
              </SelectWrapper>
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup $active={activeField === 'duration'}>
              <Label htmlFor="duration">Duration</Label>
              <SelectWrapper>
                <Select
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  onFocus={() => handleFocus('duration')}
                  onBlur={handleBlur}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                  <option value="180">3 hours</option>
                  <option value="240">4 hours</option>
                </Select>
                <SelectArrow />
              </SelectWrapper>
            </FormGroup>
            <FormGroup $active={activeField === 'meetingType'}>
              <Label htmlFor="meetingType">Meeting Type</Label>
              <SelectWrapper>
                <Select
                  id="meetingType"
                  name="meetingType"
                  value={formData.meetingType}
                  onChange={handleChange}
                  onFocus={() => handleFocus('meetingType')}
                  onBlur={handleBlur}
                >
                  <option value="in-person">In-Person</option>
                  <option value="virtual">Virtual (Video Call)</option>
                  <option value="phone">Phone Call</option>
                  <option value="court">Court Appearance</option>
                  <option value="deposition">Deposition</option>
                </Select>
                <SelectArrow />
              </SelectWrapper>
            </FormGroup>
          </FormRow>

          <FormGroup $active={activeField === 'location'}>
            <Label htmlFor="location">Location</Label>
            <InputWithIcon>
              <Input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                onFocus={() => handleFocus('location')}
                onBlur={handleBlur}
                placeholder={
                  formData.meetingType === 'virtual'
                    ? 'Zoom Link / Meeting ID'
                    : 'Physical Address / Room Number'
                }
              />
              <InputIcon as={FaMapMarkerAlt} />
            </InputWithIcon>
          </FormGroup>

          <FormGroup $active={activeField === 'participants'}>
            <Label htmlFor="participants">Participants</Label>
            <InputWithIcon>
              <Input
                type="text"
                id="participants"
                name="participants"
                value={formData.participants}
                onChange={handleChange}
                onFocus={() => handleFocus('participants')}
                onBlur={handleBlur}
                placeholder="E.g., John Smith, Jane Doe, Expert Witness"
              />
              <InputIcon as={FaUsers} />
            </InputWithIcon>
            <Hint>Separate names with commas</Hint>
          </FormGroup>

          <FormGroup $active={activeField === 'relatedCase'}>
            <Label htmlFor="relatedCase">Related Case</Label>
            <SelectWrapper>
              <Select
                id="relatedCase"
                name="relatedCase"
                value={formData.relatedCase}
                onChange={handleChange}
                onFocus={() => handleFocus('relatedCase')}
                onBlur={handleBlur}
              >
                <option value="">Not Related to a Case</option>
                {casesData.map((caseItem) => (
                  <option key={caseItem.id} value={caseItem.id}>
                    {caseItem.title}
                  </option>
                ))}
              </Select>
              <InputIcon as={FaFileAlt} />
              <SelectArrow />
            </SelectWrapper>
          </FormGroup>

          <FormGroup $active={activeField === 'description'}>
            <Label htmlFor="description">Meeting Description</Label>
            <TextArea
              id="description"
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              onFocus={() => handleFocus('description')}
              onBlur={handleBlur}
              placeholder="Meeting agenda, topics to discuss, preparation notes, etc."
            />
          </FormGroup>

          <CheckboxGroup>
            <CheckboxLabel>
              <CheckboxInput
                type="checkbox"
                name="reminder"
                checked={formData.reminder}
                onChange={handleChange}
              />
              <CheckboxCustom />
              Set reminder notification (15 minutes before meeting)
            </CheckboxLabel>
          </CheckboxGroup>

          <FormActions>
            <SecondaryButton
              type="button"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner />
                  Scheduling...
                </>
              ) : (
                'Schedule Meeting'
              )}
            </PrimaryButton>
          </FormActions>
        </Form>
      </ScheduleMeetingCard>
    </ScheduleMeetingContainer>
  );
};

export default ScheduleMeeting;

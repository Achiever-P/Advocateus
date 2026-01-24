import { useEffect, useState } from 'react';
import { FaArrowLeft, FaCalendarAlt, FaChevronDown } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../../../context/client/AuthContext';
import lawyerService from '../../../../services/client/lawyerService'; // Assuming you have this service

const BookingContainer = styled.div`
  padding: 2rem;
  max-width: 800px;
  margin: 2rem auto;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  font-family: 'Inter', sans-serif;
`;

const Header = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  text-align: center;
  margin-bottom: 2rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.5rem;
`;

const SelectWrapper = styled.div`
  position: relative;
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1rem;
  background-color: #fff;
  appearance: none;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
  }
`;

const SelectArrow = styled(FaChevronDown)`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
`;

const DatePickerContainer = styled.div`
  position: relative;

  input {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.5rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 1rem;

    &:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
    }
  }
`;

const CalendarIcon = styled(FaCalendarAlt)`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
`;

const SlotsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.75rem;
`;

const SlotButton = styled.button`
  padding: 0.75rem;
  border: 1px solid ${({ selected }) => (selected ? '#3b82f6' : '#cbd5e1')};
  background-color: ${({ selected }) => (selected ? '#eff6ff' : '#fff')};
  color: ${({ selected }) => (selected ? '#1d4ed8' : '#334155')};
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #3b82f6;
    background-color: #eff6ff;
  }

  &:disabled {
    cursor: not-allowed;
    background-color: #f1f5f9;
    color: #94a3b8;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 0.75rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
  }
`;

const SubmitButton = styled.button`
  width: 100%;
  padding: 0.875rem;
  background-color: #1e3a8a;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #1e40af;
  }

  &:disabled {
    background-color: #94a3b8;
    cursor: not-allowed;
  }
`;

const Alert = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
  text-align: center;
  font-weight: 500;
  color: ${({ type }) => (type === 'error' ? '#991b1b' : '#166534')};
  background-color: ${({ type }) => (type === 'error' ? '#fef2f2' : '#f0fdf4')};
`;

const DebugInfo = styled.div`
  background-color: #f8fafc;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
  font-family: monospace;
  font-size: 0.875rem;
  color: #475569;
  border: 1px solid #e2e8f0;
`;

const BookAppointment = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [lawyers, setLawyers] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedLawyer, setSelectedLawyer] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState({ lawyers: true, slots: false });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lawyerSelectError, setLawyerSelectError] = useState('');

  // Fetch lawyers on mount
  useEffect(() => {
    async function fetchLawyers() {
      try {
        const data = await lawyerService.getLawyers();
        console.log('👥 Fetched lawyers:', data.lawyers);
        setLawyers(data.lawyers || []);
        // Extract unique specialties
        const allSpecs = (data.lawyers || []).flatMap(
          (lawyer) => lawyer.specialties || []
        );
        setSpecialties([...new Set(allSpecs)]);
      } catch (err) {
        console.error('❌ Error fetching lawyers:', err);
        setError('Failed to fetch lawyers.');
      } finally {
        setLoading((prev) => ({ ...prev, lawyers: false }));
      }
    }
    fetchLawyers();
  }, []);

  // Filter lawyers based on selected specialty
  const filteredLawyers = selectedSpecialty
    ? lawyers.filter((lawyer) => lawyer.specialties.includes(selectedSpecialty))
    : lawyers;

  // Reset lawyer selection when specialty changes
  useEffect(() => {
    setSelectedLawyer('');
    setLawyerSelectError('');
  }, [selectedSpecialty]);

  // Validate lawyer selection and log picked ID
  const handleLawyerChange = (e) => {
    const value = e.target.value;
    const isValid = /^[0-9a-fA-F]{24}$/.test(String(value));
    const chosen = filteredLawyers.find(
      (l) => String(l._id || l.id) === String(value)
    );
    console.log('BookAppointment: lawyer selected', { value, isValid, chosen });
    if (!isValid) {
      setLawyerSelectError(
        'Invalid lawyer selection. Please pick a valid lawyer.'
      );
      setSelectedLawyer('');
      return;
    }
    setLawyerSelectError('');
    setSelectedLawyer(value);
  };

  // Fetch available slots when lawyer or date changes
  useEffect(() => {
    if (!selectedLawyer || !selectedDate) {
      setAvailableSlots([]);
      return;
    }

    async function fetchSlots() {
      setLoading((prev) => ({ ...prev, slots: true }));
      setSelectedSlot(null); // Reset selection
      try {
        console.log(
          `🔍 Fetching slots for lawyer: ${selectedLawyer}, date: ${selectedDate}`
        );
        const data = await lawyerService.getAvailableSlots(
          selectedLawyer,
          selectedDate
        );
        console.log('📅 Received slots data:', data);
        setAvailableSlots(data.slots || []);
      } catch (err) {
        console.error('❌ Error fetching slots:', err);
        setError('Failed to fetch available slots.');
        setAvailableSlots([]);
      } finally {
        setLoading((prev) => ({ ...prev, slots: false }));
      }
    }
    fetchSlots();
  }, [selectedLawyer, selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLawyerSelectError('');
    if (
      !selectedSpecialty ||
      !selectedLawyer ||
      !selectedDate ||
      !selectedSlot
    ) {
      setError('Please select a specialty, lawyer, date, and time slot.');
      return;
    }
    setLoading((prev) => ({ ...prev, submitting: true }));
    setError('');
    setSuccess('');

    try {
      // 🔧 FIX: Send data in format that backend controller expects
      const appointmentData = {
        lawyer_id: selectedLawyer,
        date: selectedDate,
        slot: selectedSlot.start, // Send just the time part
        type: selectedSlot.mode, // Send the meeting type
        notes: notes,
      };

      console.log('📝 Booking appointment with data:', appointmentData);
      await lawyerService.bookAppointment(appointmentData);

      setSuccess('Appointment booked successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error('❌ Booking error:', err);
      setError(
        err.message ||
          'Failed to book appointment. The slot may have just been taken.'
      );
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  return (
    <BookingContainer>
      <FaArrowLeft
        style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }}
        onClick={() => window.history.back()}
      />
      <Header>Book a New Appointment</Header>

      {/* 🔍 Debug Info - Remove this after fixing */}
      <DebugInfo>
        <div>
          <strong>Debug Info:</strong>
        </div>
        <div>Selected Lawyer ID: {selectedLawyer}</div>
        <div>Selected Date: {selectedDate}</div>
        <div>Available Slots: {availableSlots.length}</div>
        <div>
          Day of Week: {selectedDate ? new Date(selectedDate).getDay() : 'N/A'}
        </div>
      </DebugInfo>

      <form onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="specialty">Select a Specialty</Label>
          <SelectWrapper>
            <Select
              id="specialty"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              required
            >
              <option value="" disabled>
                {loading.lawyers
                  ? 'Loading specialties...'
                  : 'Choose a specialty'}
              </option>
              {specialties.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </Select>
            <SelectArrow />
          </SelectWrapper>
        </FormGroup>

        <FormGroup>
          <Label htmlFor="lawyer">Select a Lawyer</Label>
          <SelectWrapper>
            <Select
              id="lawyer"
              value={selectedLawyer}
              onChange={handleLawyerChange}
              aria-invalid={!!lawyerSelectError}
              disabled={!selectedSpecialty || loading.lawyers}
              required
            >
              <option value="" disabled>
                {!selectedSpecialty
                  ? 'Choose a specialty first'
                  : loading.lawyers
                    ? 'Loading lawyers...'
                    : 'Choose a lawyer'}
              </option>
              {filteredLawyers.map((lawyer) => (
                <option
                  key={lawyer._id || lawyer.id}
                  value={lawyer._id || lawyer.id}
                >
                  {lawyer.name} ({(lawyer.specialties || []).join(', ')})
                </option>
              ))}
            </Select>
            <SelectArrow />
            {lawyerSelectError && (
              <div
                style={{
                  color: '#b91c1c',
                  fontSize: '0.9rem',
                  marginTop: '0.35rem',
                }}
              >
                {lawyerSelectError}
              </div>
            )}
          </SelectWrapper>
        </FormGroup>

        {selectedLawyer && (
          <>
            <FormGroup>
              <Label htmlFor="date">Select a Date</Label>
              <DatePickerContainer>
                <CalendarIcon />
                <input
                  type="date"
                  id="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </DatePickerContainer>
            </FormGroup>

            {loading.slots ? (
              <p>Loading slots...</p>
            ) : availableSlots.length > 0 ? (
              <FormGroup>
                <Label>Select a Time Slot</Label>
                <SlotsContainer>
                  {availableSlots.map((slot, index) => (
                    <SlotButton
                      key={index}
                      type="button"
                      selected={selectedSlot === slot}
                      onClick={() => setSelectedSlot(slot)}
                    >
                      {slot.start} ({slot.mode})
                    </SlotButton>
                  ))}
                </SlotsContainer>
              </FormGroup>
            ) : (
              <p>
                No available slots for this day. Please select another date.
              </p>
            )}

            <FormGroup>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <TextArea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any relevant information for the lawyer..."
              />
            </FormGroup>

            <SubmitButton
              type="submit"
              disabled={!selectedSlot || loading.submitting}
            >
              {loading.submitting ? 'Booking...' : 'Book Appointment'}
            </SubmitButton>
          </>
        )}

        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}
      </form>
    </BookingContainer>
  );
};

export default BookAppointment;

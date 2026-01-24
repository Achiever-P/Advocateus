import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ClientNavbar from '../../../components/navbars/ClientNavbar';
import { useAuth } from '../../../context/client/AuthContext';
import '../../../styles/pages/bookappointment.css';

const BookAppointment = () => {
  const { lawyerId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [consultation, setConsultation] = useState({
    caseType: '',
    description: '',
    preferredMode: 'video', // Default to video
  });

  // Get the next 14 days for date selection
  const getNextTwoWeeks = () => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }

    return dates;
  };

  // Fetch lawyer details
  useEffect(() => {
    const fetchLawyerDetails = async () => {
      try {
        setLoading(true);
        // This would be your actual API call

        const response = await fetch(`/api/v1/lawyers/${lawyerId}`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch lawyer details');
        }

        setLawyer(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyerDetails();
  }, [lawyerId]);

  // Fetch available time slots when date changes
  useEffect(() => {
    const fetchAvailableSlots = async () => {
      if (!selectedDate) return;

      try {
        // Use v1 availability route which expects lawyerId param
        const response = await fetch(
          `/api/v1/availability/${lawyerId}?date=${selectedDate}`
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch available slots');
        }

        // normalize: backend returns { slots: [{ start, end, mode }, ...] }
        const slots = Array.isArray(data?.slots) ? data.slots : [];
        setAvailableSlots(slots);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchAvailableSlots();
  }, [selectedDate, lawyerId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setConsultation({
      ...consultation,
      [name]: value,
    });
  };

  const handleDateSelect = (date) => {
    const formattedDate = date.toISOString().split('T')[0];
    setSelectedDate(formattedDate);
    setSelectedTime(''); // Reset time when date changes
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedDate || !selectedTime) {
      setError('Please select both date and time for your appointment');
      return;
    }

    if (!currentUser) {
      setError('You must be logged in to book an appointment');
      return;
    }

    try {
      const response = await fetch(`/api/v1/appointments/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lawyer_id: lawyerId, // backend expects snake_case
          date: selectedDate,
          time: selectedTime,
          mode: consultation.preferredMode, // used by backend
          notes: consultation.description, // map description -> notes for backend
          caseType: consultation.caseType,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to book appointment');
      }

      navigate(`/payment/${responseData.appointmentId}`);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading lawyer details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="error-container">
        <h2>Lawyer Not Found</h2>
        <p>
          The lawyer you are looking for does not exist or has been removed.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/find-lawyer')}
        >
          Find Another Lawyer
        </button>
      </div>
    );
  }

  return (
    <>
      <ClientNavbar />
      <div className="book-appointment-page">
        <div className="lawyer-preview">
          <div className="lawyer-card">
            <div className="lawyer-image">
              <img
                src={lawyer.profileImage || '/api/placeholder/150/150'}
                alt={lawyer.name}
              />
            </div>
            <div className="lawyer-info">
              <h2>{lawyer.name}</h2>
              <p className="lawyer-specialty">
                {lawyer.specialties.join(', ')}
              </p>
              <div className="lawyer-rating">
                <span className="stars">
                  {'★'.repeat(Math.floor(lawyer.rating))}
                </span>
                <span className="rating-value">{lawyer.rating.toFixed(1)}</span>
                <span className="reviews-count">
                  ({lawyer.reviewsCount} reviews)
                </span>
              </div>
              <p className="lawyer-experience">
                <strong>Experience:</strong> {lawyer.yearsOfExperience} years
              </p>
              <p className="lawyer-fees">
                <strong>Consultation Fee:</strong> ${lawyer.consultationFee}
                /hour
              </p>
            </div>
          </div>
        </div>

        <div className="appointment-form-container">
          <h2>Book an Appointment</h2>
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="appointment-form">
            <div className="form-section">
              <h3>Case Information</h3>

              <div className="form-group">
                <label htmlFor="caseType">Case Type</label>
                <select
                  id="caseType"
                  name="caseType"
                  value={consultation.caseType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Case Type</option>
                  <option value="family">Family Law</option>
                  <option value="criminal">Criminal Defense</option>
                  <option value="civil">Civil Litigation</option>
                  <option value="property">Property Law</option>
                  <option value="corporate">Corporate Law</option>
                  <option value="immigration">Immigration</option>
                  <option value="tax">Tax Law</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  Brief Description of Your Case
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={consultation.description}
                  onChange={handleInputChange}
                  rows="5"
                  placeholder="Please describe your case and any questions you have for the lawyer..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="preferredMode">
                  Preferred Consultation Mode
                </label>
                <div className="consultation-mode-options">
                  <label
                    className={`mode-option ${consultation.preferredMode === 'video' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="preferredMode"
                      value="video"
                      checked={consultation.preferredMode === 'video'}
                      onChange={handleInputChange}
                    />
                    <span className="mode-icon">📹</span>
                    <span>Video Call</span>
                  </label>

                  <label
                    className={`mode-option ${consultation.preferredMode === 'audio' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="preferredMode"
                      value="audio"
                      checked={consultation.preferredMode === 'audio'}
                      onChange={handleInputChange}
                    />
                    <span className="mode-icon">📞</span>
                    <span>Audio Call</span>
                  </label>

                  <label
                    className={`mode-option ${consultation.preferredMode === 'chat' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="preferredMode"
                      value="chat"
                      checked={consultation.preferredMode === 'chat'}
                      onChange={handleInputChange}
                    />
                    <span className="mode-icon">💬</span>
                    <span>Chat</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Select Date & Time</h3>

              <div className="date-selection">
                <h4>Available Dates</h4>
                <div
                  className="date-scroller"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    marginBottom: '1rem',
                  }}
                >
                  {getNextTwoWeeks().map((date) => {
                    const formattedDate = date.toISOString().split('T')[0];
                    return (
                      <button
                        key={formattedDate}
                        type="button"
                        className={`date-option${selectedDate === formattedDate ? ' selected' : ''}`}
                        style={{
                          padding: '0.5rem 1rem',
                          borderRadius: '6px',
                          border:
                            selectedDate === formattedDate
                              ? '2px solid #b85c2b'
                              : '1px solid #cfd8e3',
                          background:
                            selectedDate === formattedDate ? '#f5e7df' : '#fff',
                          color:
                            selectedDate === formattedDate
                              ? '#b85c2b'
                              : '#1a365d',
                          fontWeight:
                            selectedDate === formattedDate ? 600 : 400,
                          cursor: 'pointer',
                          marginBottom: '0.5rem',
                        }}
                        onClick={() => handleDateSelect(date)}
                        aria-pressed={selectedDate === formattedDate}
                      >
                        <span
                          className="day-name"
                          style={{ display: 'block', fontSize: '0.9rem' }}
                        >
                          {date.toLocaleDateString('en-US', {
                            weekday: 'short',
                          })}
                        </span>
                        <span
                          className="day-number"
                          style={{
                            display: 'block',
                            fontSize: '1.1rem',
                            fontWeight: 600,
                          }}
                        >
                          {date.getDate()}
                        </span>
                        <span
                          className="month-name"
                          style={{
                            display: 'block',
                            fontSize: '0.85rem',
                            color: '#8a99b3',
                          }}
                        >
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div className="time-selection">
                  <h4>Available Time Slots</h4>
                  {availableSlots.length === 0 ? (
                    <p className="no-slots">
                      No time slots available for this date. Please select
                      another date.
                    </p>
                  ) : (
                    <div className="time-slots">
                      {availableSlots.map((slot) => (
                        <button
                          key={`${slot.start}-${slot.end}-${slot.mode}`}
                          type="button"
                          className={`time-slot ${selectedTime === slot.start ? 'selected' : ''}`}
                          onClick={() => setSelectedTime(slot.start)}
                        >
                          {slot.start}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="appointment-summary">
              <h3>Appointment Summary</h3>
              <div className="summary-details">
                <p>
                  <strong>Lawyer:</strong> {lawyer.name}
                </p>
                {selectedDate && (
                  <p>
                    <strong>Date:</strong>{' '}
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                )}
                {selectedTime && (
                  <p>
                    <strong>Time:</strong> {selectedTime}
                  </p>
                )}
                <p>
                  <strong>Mode:</strong>{' '}
                  {consultation.preferredMode.charAt(0).toUpperCase() +
                    consultation.preferredMode.slice(1)}{' '}
                  Consultation
                </p>
                <p>
                  <strong>Fee:</strong> ${lawyer.consultationFee}
                </p>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Proceed to Payment
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default BookAppointment;

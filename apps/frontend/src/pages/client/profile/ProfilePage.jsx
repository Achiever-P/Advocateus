import React, { useEffect, useState } from 'react';
import {
  FaCalendarAlt,
  FaClock,
  FaEnvelope,
  FaIdCard,
  FaPen,
  FaPhone,
  FaUser,
} from 'react-icons/fa';
import { useAuth } from '../../../hooks/client/useAuth';
import socket, { connectWithToken } from '../../../services/client/socket';
import api from '../../../services/legal/axios';
import '../../../styles/pages/profile.css';

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [cases, setCases] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [professionalData, setProfessionalData] = useState({
    specialization: "",
    consultationFee: "",
    location: "",
    availability: "Available",
    weeklyAvailability: {
      Sunday: { available: false, startTime: null, endTime: null },
      Monday: { available: true,  startTime: null, endTime: null },
      Tuesday:{ available: true,  startTime: null, endTime: null },
      Wednesday:{ available: true,  startTime: null, endTime: null },
      Thursday:{ available: true,  startTime: null, endTime: null },
      Friday: { available: true,  startTime: null, endTime: null },
      Saturday:{ available: false, startTime: null, endTime: null }
    },
    contactEmail: "",
    contactPhone: "",
    yearsOfExperience: "",
    experienceInfo: "",
    language: "",
    testimonials: ""
  });

  const getProfileImageUrl = (idProof) => {
    if (!idProof) return null;
    // Static files are served at /uploads, not /api/uploads
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5001';
    const cleanBaseUrl = baseUrl.replace('/api', ''); // Remove /api if present
    const imageUrl = `${cleanBaseUrl}/uploads/${idProof}`;
    return imageUrl;
  };

  const fetchUser = async () => {
    try {

      const { data } = await api.get("/auth/me");
      setUser(data.user);
      setEditedUser(data.user);
      // Initialize professional details for lawyers
      const isLawyer = (data.user.role === 'lawyer' || data.user.userType === 'lawyer' || data.user.role === 'attorney');
      if (isLawyer) {
        setProfessionalData(prev => ({
          ...prev,
          specialization: data.user.specialization || (Array.isArray(data.user.specialties) && data.user.specialties.length > 0 ? data.user.specialties[0] : ""),
          consultationFee: data.user.consultationFee || "",
          location: data.user.location || data.user.address || data.user.cityState || "",
          availability: data.user.availability || "Available",
          weeklyAvailability: (data.user.weeklyAvailability && typeof data.user.weeklyAvailability === 'object') ? (() => {
            const normalize = (dayVal) => {
              if (typeof dayVal === 'boolean') return { available: !!dayVal, startTime: null, endTime: null };
              if (dayVal && typeof dayVal === 'object') {
                return {
                  available: !!(dayVal.available ?? dayVal.isAvailable ?? dayVal.enabled ?? false),
                  startTime: typeof dayVal.startTime === 'string' ? dayVal.startTime : null,
                  endTime: typeof dayVal.endTime === 'string' ? dayVal.endTime : null
                };
              }
              return { available: false, startTime: null, endTime: null };
            };
            const src = data.user.weeklyAvailability;
            return {
              Sunday: normalize(src.Sunday ?? src['Sunday']),
              Monday: normalize(src.Monday ?? src['Monday']),
              Tuesday: normalize(src.Tuesday ?? src['Tuesday']),
              Wednesday: normalize(src.Wednesday ?? src['Wednesday']),
              Thursday: normalize(src.Thursday ?? src['Thursday']),
              Friday: normalize(src.Friday ?? src['Friday']),
              Saturday: normalize(src.Saturday ?? src['Saturday'])
            };
          })() : prev.weeklyAvailability,
          contactEmail: data.user.email || "",
          contactPhone: data.user.contact_phone || data.user.phone || "",
          yearsOfExperience: (data.user.yearsOfExperience ?? ""),
          experienceInfo: data.user.bio || data.user.description || "",
          language: data.user.language || (Array.isArray(data.user.languages) && data.user.languages.length > 0 ? data.user.languages[0] : "") || (typeof data.user.languages === 'string' ? data.user.languages.split(',')[0].trim() : ""),
          testimonials: Array.isArray(data.user.testimonials) ? data.user.testimonials.join('\n\n') : (data.user.testimonials || "")
        }));
      }

    } catch (err) {
      console.error('❌ Failed to fetch user:', err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/v1/appointments/client');
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Fetch CSRF token first
      let csrfToken;
      try {
        const csrfResponse = await api.get('/csrf-token');
        csrfToken = csrfResponse.data.csrfToken; // Changed from 'token' to 'csrfToken'
        console.log('CSRF token fetched:', csrfToken);
      } catch (err) {
        console.error('Failed to fetch CSRF token:', err);
        // For now, continue without CSRF token to test the main functionality
        console.log('Continuing without CSRF token for testing...');
        csrfToken = null;
      }

      // Prepare the update data - only send fields that can be updated
      const isLawyer = (editedUser?.role === 'lawyer' || editedUser?.userType === 'lawyer' || editedUser?.role === 'attorney');
      const updateData = {
        phone: editedUser.phone || editedUser.contact_phone,

        contact_phone: professionalData.contactPhone || editedUser.phone || editedUser.contact_phone,
        address: editedUser.address, // Keep original address field
        // Lawyer-specific mapped fields (some may be ignored by backend if not supported)
        ...(isLawyer ? {
          specialization: professionalData.specialization || undefined,
          yearsOfExperience: professionalData.yearsOfExperience || undefined,
          consultationFee: professionalData.consultationFee || undefined,
          location: professionalData.location || undefined, // Map to location field
          language: professionalData.language || undefined,
          availability: professionalData.availability,
          weeklyAvailability: professionalData.weeklyAvailability,
          testimonials: professionalData.testimonials,
          bio: professionalData.experienceInfo
        } : {})

      };

      console.log('Sending update data:', updateData);

      // Use the correct endpoint and method with CSRF token

      const headers = {};
      if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
      }
      
      const { data } = await api.patch("/auth/me", updateData, { headers });
      

      console.log('Backend response after update:', data);

      // Update both user and editedUser with the response data
      setUser(data.user);
      setEditedUser(data.user);
      setIsEditing(false);
      setError(null); // Clear any previous errors

      // Refresh user data to ensure we have the latest information
      await fetchUser();
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchAppointments();

    const token = localStorage.getItem('token');
    if (token) connectWithToken(token);

    socket.on('profileUpdated', fetchUser);
    return () => socket.off('profileUpdated', fetchUser);
  }, []);

  if (!user)
    return (
      <div className="profile-loading">
        <p>Loading your profile...</p>
      </div>
    );

  // Error state
  if (error && !user) {
    return (
      <div className="profile-error">
        <h2>Error Loading Profile</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  // No user data state
  if (!user) {
    return (
      <div className="profile-error">
        <h2>No Profile Data</h2>
        <p>Unable to load your profile information.</p>
        <button onClick={() => window.location.reload()}>Refresh</button>
      </div>
    );
  }

  // Error state
  if (error && !user) {
    return (
      <div className="profile-error">
        <h2>Error Loading Profile</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  // No user data state
  if (!user) {
    return (
      <div className="profile-error">
        <h2>No Profile Data</h2>
        <p>Unable to load your profile information.</p>
        <button onClick={() => window.location.reload()}>Refresh</button>
      </div>
    );
  }

  return (
    <>
      <div className="profile-page">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>Manage your account information and view your cases</p>
        </div>

        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        <div className="profile-content">
          <div className="upper-box">
            <div className="profile-sidebar" id="upper-box">
              <div className="profile-card-header">
                {user.idProof ? (
                  <>
                    <img
                      src={getProfileImageUrl(user.idProof)}
                      alt="Profile Picture"
                      className="profile-avatar-image"
                      onError={(e) => {
                        // Fallback to initials if image fails to load
                        e.target.style.display = 'none';
                        const fallbackDiv =
                          e.target.parentElement.querySelector(
                            '.profile-avatar-fallback'
                          );
                        if (fallbackDiv) {
                          fallbackDiv.style.display = 'flex';
                        }
                      }}
                    />
                    <div
                      className="profile-avatar profile-avatar-fallback"
                      style={{ display: 'none' }}
                    >
                      {(
                        user.name ||
                        (user.firstName && user.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user.firstName || user.lastName)
                      )
                        ?.split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                  </>
                ) : (
                  <>
                    {console.log('❌ No idProof found, showing initials')}
                    <div className="profile-avatar">
                      {(
                        user.name ||
                        (user.firstName && user.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user.firstName || user.lastName)
                      )
                        ?.split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                  </>
                )}
                <h2 className="header-user-name">
                  {user.name ||
                    (user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.firstName || user.lastName || 'Unnamed User')}
                </h2>
                <div className="member-since">
                  Member since {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="profile-info-card" id="upper-box">
              <button
                className="edit-button"
                onClick={() => setIsEditing(!isEditing)}
                title="Edit Profile"
              >
                <FaPen />
              </button>
              <h3>Personal Information</h3>
              <ul className="profile-details-list">
                {isEditing ? (
                  <>
                    <li>
                      <FaUser />
                      <strong>Name:</strong>
                      <input
                        value={
                          editedUser.name ||
                          (editedUser.firstName && editedUser.lastName
                            ? `${editedUser.firstName} ${editedUser.lastName}`
                            : editedUser.firstName || editedUser.lastName || '')
                        }
                        disabled={true}
                        style={{
                          backgroundColor: '#f5f5f5',
                          color: '#666',
                          cursor: 'not-allowed',
                        }}
                        title="Name cannot be edited"
                      />
                    </li>
                    <li>
                      <FaEnvelope />
                      <strong>Email:</strong>
                      <input
                        value={editedUser.email || ''}
                        disabled={true}
                        style={{
                          backgroundColor: '#f5f5f5',
                          color: '#666',
                          cursor: 'not-allowed',
                        }}
                        title="Email cannot be edited"
                      />
                    </li>
                    <li>
                      <FaPhone />
                      <strong>Phone:</strong>
                      <input
                        value={
                          editedUser.phone || editedUser.contact_phone || ''
                        }
                        onChange={(e) => {
                          const phoneValue = e.target.value;
                          setEditedUser({
                            ...editedUser,
                            // Update both fields to handle different user roles
                            phone: phoneValue,
                            contact_phone: phoneValue,
                          });
                        }}
                      />
                    </li>
                    <li>
                      <FaIdCard />
                      <strong>Address:</strong>
                      <input
                        value={editedUser.address || ''}
                        onChange={(e) =>
                          setEditedUser({
                            ...editedUser,
                            address: e.target.value,
                          })
                        }
                      />
                    </li>
                    <li style={{ marginTop: '10px' }}>
                      <button
                        onClick={handleSave}
                        className="btn btn-primary btn-sm"
                        disabled={isSaving}
                      >
                        {isSaving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="btn btn-secondary btn-sm"
                        style={{ marginLeft: 8 }}
                      >
                        Cancel
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <FaUser /> <strong>Name:</strong>{' '}
                      {user.name ||
                        (user.firstName && user.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user.firstName || user.lastName || 'N/A')}
                    </li>
                    <li>
                      <FaEnvelope /> <strong>Email:</strong> {user.email}
                    </li>
                    <li>
                      <FaPhone /> <strong>Phone:</strong>{' '}
                      {user.phone || user.contact_phone || 'N/A'}
                    </li>
                    <li>
                      <FaIdCard /> <strong>Address:</strong>{' '}
                      {user.address || 'N/A'}
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="profile-main">
            {(user.role === 'lawyer' || user.userType === 'lawyer' || user.role === 'attorney') && (
              <div className="profile-section" id="professional-details">
                <div className="section-header">
                  <h3>Professional Details</h3>
                </div>
                <div className="professional-grid">
                  <div className="form-group">
                    <label>Specialization</label>
                    <select
                      value={professionalData.specialization}
                      onChange={(e) => setProfessionalData({ ...professionalData, specialization: e.target.value })}
                    >
                      <option value="">Select specialization</option>
                      {['Criminal','Civil','Corporate','Family','Tax','Intellectual Property','Other'].map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Consultation Fee</label>
                    <input
                      type="text"
                      value={professionalData.consultationFee}
                      onChange={(e) => setProfessionalData({ ...professionalData, consultationFee: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      value={professionalData.location}
                      onChange={(e) => setProfessionalData({ ...professionalData, location: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Contact Email</label>
                    <input type="email" value={professionalData.contactEmail} disabled style={{ backgroundColor: '#f5f5f5', color: '#666' }} />
                  </div>

                  <div className="form-group">
                    <label>Mobile Number</label>
                    <input
                      type="tel"
                      value={professionalData.contactPhone}
                      onChange={(e) => setProfessionalData({ ...professionalData, contactPhone: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Experience (years)</label>
                    <input
                      type="number"
                      min="0"
                      value={professionalData.yearsOfExperience}
                      onChange={(e) => setProfessionalData({ ...professionalData, yearsOfExperience: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Background Info</label>
                    <textarea
                      rows="3"
                      value={professionalData.experienceInfo}
                      onChange={(e) => setProfessionalData({ ...professionalData, experienceInfo: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Language Spoken</label>
                    <select
                      value={professionalData.language}
                      onChange={(e) => setProfessionalData({ ...professionalData, language: e.target.value })}
                    >
                      <option value="">Select language</option>
                      {['Hindi','English','Marathi','Telugu','Tamil','Kannada','Gujarati','Bengali','Urdu','Punjabi','Malayalam','Odia'].map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Testimonials</label>
                    <textarea
                      rows="3"
                      placeholder="Add testimonials (one per paragraph)"
                      value={professionalData.testimonials}
                      onChange={(e) => setProfessionalData({ ...professionalData, testimonials: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label></label>
                  </div>

                  <div className="form-group">
                    <label>Weekly Availability</label>
                    <div className="weekly-availability-container">
                      <div className="weekly-availability-grid">
                        {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((day) => {
                          const dayVal = professionalData.weeklyAvailability[day] || { available: false, startTime: null, endTime: null };
                          return (
                            <div key={day} className="availability-day-container">
                              <button
                                type="button"
                                onClick={() => setProfessionalData(prev => ({
                                  ...prev,
                                  weeklyAvailability: {
                                    ...prev.weeklyAvailability,
                                        [day]: { ...prev.weeklyAvailability[day], available: !dayVal.available }
                                  }
                                }))}
                                className={`availability-btn ${dayVal.available ? 'active' : ''}`}
                                title={`${day}: ${dayVal.available ? 'Available' : 'Not Available'}`}
                              >
                                <span className="day-name">
                                  {day}
                                </span>
                                <span className="day-status">
                                    {dayVal.available ? 'Available' : 'Not Available'}
                                </span>
                              </button>
                              {dayVal.available && (
                                <div className="time-inputs-container">
                                  {/* Start time input */}
                                  <input
                                    type="time"
                                    value={dayVal.startTime || ''}
                                    onChange={(e) => setProfessionalData(prev => ({
                                      ...prev,
                                      weeklyAvailability: {
                                        ...prev.weeklyAvailability,
                                        [day]: { ...dayVal, startTime: e.target.value || null }
                                      }
                                    }))}
                                    className="time-input"
                                  />
                                  {/* Start AM/PM selector */}
                                  <select
                                    value={(dayVal.startTime && (() => { const [h] = dayVal.startTime.split(':').map(Number); return h >= 12 ? 'PM' : 'AM'; })()) || 'AM'}
                                    onChange={(e) => setProfessionalData(prev => {
                                      const current = prev.weeklyAvailability[day]?.startTime;
                                      let hour = 9, minute = 0;
                                      if (current && current.includes(':')) {
                                        const parts = current.split(':');
                                        hour = parseInt(parts[0], 10);
                                        minute = parseInt(parts[1], 10);
                                      }
                                      if (e.target.value === 'AM') {
                                        if (hour >= 12) hour = hour - 12;
                                      } else {
                                        if (hour < 12) hour = hour + 12;
                                      }
                                      const hh = String(hour).padStart(2, '0');
                                      const mm = String(minute).padStart(2, '0');
                                      return {
                                        ...prev,
                                        weeklyAvailability: {
                                          ...prev.weeklyAvailability,
                                          [day]: { ...dayVal, startTime: `${hh}:${mm}` }
                                        }
                                      };
                                    })}
                                    className="time-select"
                                  >
                                    <option value="AM">AM</option>
                                    <option value="PM">PM</option>
                                  </select>

                                  <span className="time-separator">to</span>

                                  {/* End time input */}
                                  <input
                                    type="time"
                                    value={dayVal.endTime || ''}
                                    onChange={(e) => setProfessionalData(prev => ({
                                      ...prev,
                                      weeklyAvailability: {
                                        ...prev.weeklyAvailability,
                                        [day]: { ...dayVal, endTime: e.target.value || null }
                                      }
                                    }))}
                                    className="time-input"
                                  />
                                  {/* End AM/PM selector */}
                                  <select
                                    value={(dayVal.endTime && (() => { const [h] = dayVal.endTime.split(':').map(Number); return h >= 12 ? 'PM' : 'AM'; })()) || 'AM'}
                                    onChange={(e) => setProfessionalData(prev => {
                                      const current = prev.weeklyAvailability[day]?.endTime;
                                      let hour = 17, minute = 0;
                                      if (current && current.includes(':')) {
                                        const parts = current.split(':');
                                        hour = parseInt(parts[0], 10);
                                        minute = parseInt(parts[1], 10);
                                      }
                                      if (e.target.value === 'AM') {
                                        if (hour >= 12) hour = hour - 12;
                                      } else {
                                        if (hour < 12) hour = hour + 12;
                                      }
                                      const hh = String(hour).padStart(2, '0');
                                      const mm = String(minute).padStart(2, '0');
                                      return {
                                        ...prev,
                                        weeklyAvailability: {
                                          ...prev.weeklyAvailability,
                                          [day]: { ...dayVal, endTime: `${hh}:${mm}` }
                                        }
                                      };
                                    })}
                                    className="time-select"
                                  >
                                    <option value="AM">AM</option>
                                    <option value="PM">PM</option>
                                  </select>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="form-actions" style={{ marginTop: 12 }}>
                    <button onClick={handleSave} className="btn btn-primary btn-sm" disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save Professional Details'}
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="profile-section" id="card-appointment">
              <div className="section-header">
                <h3>Upcoming Appointments</h3>
                <a href="/appointments" className="view-all">
                  View All
                </a>
              </div>
              <div className="appointments-list">
                {appointments.length ? (
                  appointments.map((appt) => (
                    <div key={appt._id} className="appointment-card">
                      <div className="appointment-info">
                        <div className="appointment-primary">
                          <h4>{appt.type || 'Appointment'}</h4>
                          <p className="appointment-lawyer">
                            with {appt.lawyerName || 'Lawyer'}
                          </p>
                        </div>
                        <div className="appointment-details">
                          <p>
                            <FaCalendarAlt />{' '}
                            {appt.date
                              ? new Date(appt.date).toLocaleDateString(
                                  'en-GB',
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  }
                                )
                              : 'Date Unavailable'}
                          </p>
                          <p>
                            <FaClock /> {appt.time || 'Time Unavailable'}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`appointment-status ${appt.status.toLowerCase()}`}
                      >
                        {appt.status}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>No upcoming appointments</p>
                    <a href="/find-lawyers" className="btn btn-primary">
                      Find a Lawyer
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;

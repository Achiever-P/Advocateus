import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FaGavel,
  FaStar,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUniversity,
  FaBriefcase,
  FaPhone,
  FaEnvelope,
} from 'react-icons/fa';
import { useAuth } from '../../../hooks/client/useAuth';
import useFetch from '../../../hooks/client/useFetch';
import '../../../styles/pages/lawyers.css';

const LawyerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: lawyer, loading, error } = useFetch(`/api/lawyers/${id}`);
  const [activeTab, setActiveTab] = useState('about');

  // Mock data (replace with actual API fetch)
  const mockLawyer = {
    id: id,
    name: 'Sarah J. Williams',
    specialization: 'Corporate Law',
    rating: 4.8,
    reviewCount: 127,
    experience: '15+ years',
    photo: 'https://via.placeholder.com/300x400',
    consultationFee: '₹150/hour',
    availability: {
      monday: '9:00 AM - 5:00 PM',
      tuesday: '9:00 AM - 5:00 PM',
      wednesday: '9:00 AM - 5:00 PM',
      thursday: '9:00 AM - 5:00 PM',
      friday: '9:00 AM - 4:00 PM',
    },
    education: [
      {
        degree: 'Juris Doctor (J.D.)',
        institution: 'Harvard Law School',
        year: '2008',
      },
      {
        degree: 'Bachelor of Arts in Political Science',
        institution: 'Yale University',
        year: '2005',
      },
    ],
    barAssociations: [
      'American Bar Association',
      'New York State Bar Association',
    ],
    languages: ['English', 'Spanish', 'French'],
    about:
      'Sarah J. Williams is a distinguished attorney with over 15 years of experience in corporate law. She specializes in mergers and acquisitions, contract negotiations, and corporate governance. Sarah has represented numerous Fortune 500 companies and has successfully handled complex legal matters with the highest level of professionalism and expertise.',
    practiceAreas: [
      'Corporate Law',
      'Mergers & Acquisitions',
      'Contract Law',
      'Business Formation',
      'Corporate Governance',
    ],
    address: '123 Legal Avenue, Suite 500, New York, NY 10001',
    contact: {
      email: 'sarah.williams@legalfirm.com',
      phone: '(212) 555-7890',
    },
    reviews: [
      {
        id: 1,
        user: 'Michael T.',
        rating: 5,
        date: '2023-05-15',
        comment:
          'Excellent attorney who handled my business incorporation with utmost professionalism.',
      },
      {
        id: 2,
        user: 'Jennifer L.',
        rating: 5,
        date: '2023-04-22',
        comment:
          'Sarah provided exceptional guidance during our company merger. Her expertise was invaluable.',
      },
      {
        id: 3,
        user: 'Robert K.',
        rating: 4,
        date: '2023-03-18',
        comment:
          'Very knowledgeable in corporate law. Helped us navigate complex legal issues effectively.',
      },
    ],
  };

  const lawyerData = lawyer || mockLawyer;

  const handleBookAppointment = () => {
    if (!user) {
      // If user is not logged in, redirect to login page
      navigate('/login', {
        state: {
          from: `/lawyers/${id}`,
          message: 'Please log in to book an appointment',
        },
      });
      return;
    }

    // If user is logged in, navigate to booking page
    navigate(`/book-appointment/${id}`);
  };

  if (loading)
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
      </div>
    );
  if (error)
    return (
      <div className="error-container">
        Error loading lawyer details. Please try again.
      </div>
    );

  return (
    <div className="lawyer-detail-page">
      <div className="lawyer-hero">
        <div className="container">
          <div className="back-button">
            <Link to="/find-lawyer" className="back-link">
              &larr; Back to search
            </Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="lawyer-profile">
          <div className="lawyer-profile-left">
            <div className="lawyer-photo">
              <img src={lawyerData.photo} alt={lawyerData.name} />
              <div className="lawyer-rating">
                <FaStar /> <span>{lawyerData.rating}</span>
                <small>({lawyerData.reviewCount} reviews)</small>
              </div>
            </div>

            <div className="lawyer-contact-info">
              <h3>Contact Information</h3>
              <p className="contact-item">
                <FaEnvelope className="contact-icon" />
                <span>{lawyerData.contact.email}</span>
              </p>
              <p className="contact-item">
                <FaPhone className="contact-icon" />
                <span>{lawyerData.contact.phone}</span>
              </p>
              <p className="contact-item">
                <FaMapMarkerAlt className="contact-icon" />
                <span>{lawyerData.address}</span>
              </p>
            </div>

            <div className="lawyer-availability">
              <h3>Availability</h3>
              <div className="availability-schedule">
                {Object.entries(lawyerData.availability).map(([day, hours]) => (
                  <div key={day} className="schedule-row">
                    <div className="day">
                      {day.charAt(0).toUpperCase() + day.slice(1)}
                    </div>
                    <div className="hours">{hours}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lawyer-profile-right">
            <div className="lawyer-header">
              <div className="lawyer-name-container">
                <h1>{lawyerData.name}</h1>
                <div className="lawyer-specialization">
                  <FaGavel className="specialization-icon" />
                  <span>{lawyerData.specialization}</span>
                </div>
                <div className="lawyer-experience">
                  <FaBriefcase className="experience-icon" />
                  <span>{lawyerData.experience}</span>
                </div>
              </div>
              <div className="lawyer-actions">
                <div className="lawyer-fee">{lawyerData.consultationFee}</div>
                <button
                  className="btn btn-primary book-button"
                  onClick={handleBookAppointment}
                >
                  <FaCalendarAlt /> Book Appointment
                </button>
              </div>
            </div>

            <div className="lawyer-tabs">
              <div className="tabs">
                <button
                  className={`tab-button ${activeTab === 'about' ? 'active' : ''}`}
                  onClick={() => setActiveTab('about')}
                >
                  About
                </button>
                <button
                  className={`tab-button ${activeTab === 'experience' ? 'active' : ''}`}
                  onClick={() => setActiveTab('experience')}
                >
                  Experience & Education
                </button>
                <button
                  className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reviews')}
                >
                  Reviews ({lawyerData.reviews.length})
                </button>
              </div>

              <div className="tab-content">
                {activeTab === 'about' && (
                  <div className="about-tab">
                    <div className="about-section">
                      <h3>About</h3>
                      <p>{lawyerData.about}</p>
                    </div>

                    <div className="practice-areas">
                      <h3>Practice Areas</h3>
                      <div className="practice-tags">
                        {lawyerData.practiceAreas.map((area, index) => (
                          <span key={index} className="practice-tag">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="languages">
                      <h3>Languages</h3>
                      <div className="language-list">
                        {lawyerData.languages.map((language, index) => (
                          <span key={index} className="language-item">
                            {language}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'experience' && (
                  <div className="experience-tab">
                    <div className="education-section">
                      <h3>Education</h3>
                      <div className="education-list">
                        {lawyerData.education.map((edu, index) => (
                          <div key={index} className="education-item">
                            <div className="education-icon">
                              <FaUniversity />
                            </div>
                            <div className="education-details">
                              <h4>{edu.degree}</h4>
                              <p>
                                {edu.institution} - {edu.year}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="associations-section">
                      <h3>Bar Associations</h3>
                      <ul className="associations-list">
                        {lawyerData.barAssociations.map(
                          (association, index) => (
                            <li key={index}>{association}</li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="reviews-tab">
                    <h3>Client Reviews</h3>
                    <div className="reviews-list">
                      {lawyerData.reviews.map((review) => (
                        <div key={review.id} className="review-item">
                          <div className="review-header">
                            <div className="review-user">{review.user}</div>
                            <div className="review-rating">
                              {[...Array(5)].map((_, i) => (
                                <FaStar
                                  key={i}
                                  className={
                                    i < review.rating
                                      ? 'star-filled'
                                      : 'star-empty'
                                  }
                                />
                              ))}
                            </div>
                            <div className="review-date">{review.date}</div>
                          </div>
                          <div className="review-comment">
                            <p>{review.comment}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerDetailPage;

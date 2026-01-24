import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBalanceScale,
  FaHandshake,
  FaGavel,
  FaSearch,
  FaUserTie,
  FaPhone,
  FaCopyright,
  FaFileContract,
  FaBuilding,
  FaShieldAlt,
  FaBell,
  FaLightbulb,
  FaStar,
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import ChatBot from '../../../components/client/features/chatbot/chatBot';
import '../../../styles/pages/home.css';

const HomePage = () => {
  const [currentStory, setCurrentStory] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="home-page">
      {/* Floating Help Desk Button */}
      {/* Floating Help Desk Button */}
      <motion.div
        className="floating-help-button"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <button
          onClick={() => setChatOpen(true)}
          style={{
            backgroundColor: '#8B2D1C', // Dark reddish-brown
            color: '#fff', // White text
            padding: '10px 25px',
            borderRadius: '5px',
            border: '2px solid #5e1e12', // Darker border
            boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
            fontWeight: 'bold',
            fontSize: '16px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => (e.target.style.backgroundColor = '#732417')}
          onMouseLeave={(e) => (e.target.style.backgroundColor = '#8B2D1C')}
        >
          Help Desk
        </button>
      </motion.div>

      {/* Chatbot interface */}
      {chatOpen && <ChatBot onClose={() => setChatOpen(false)} />}

      {/* Hero Section */}
      <section className="hero">
        {/* <div className="main-content-wrapper"> */}
        <div className="">
          <div className="hero-content">
            <h1>Expert Legal Services For Your Peace of Mind</h1>
            <p className="subtitle">
              Comprehensive legal solutions from intellectual property
              protection to business agreements. Get expert legal documentation
              and services tailored to your specific needs.
            </p>
            <div className="cta-buttons">
              <Link to="/services" className="btn btn-primary btn-large">
                Explore Services
              </Link>
              <Link to="/login" className="btn btn-primary btn-large">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview Section */}
      <section className="services">
        <div className="main-content-wrapper">
          <div className="section-header">
            <h2>Our Legal Services</h2>
            <p>
              From trademark registration to complex business agreements, we
              provide comprehensive legal services to protect your interests and
              ensure compliance.
            </p>
          </div>
          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">
                <FaCopyright />
              </div>
              <div className="service-content">
                <h3>Intellectual Property</h3>
                <p>
                  Protect your innovations with trademark registration,
                  copyright protection, patent applications, and design
                  registrations.
                </p>
                <Link
                  to="/services#intellectual-property"
                  className="learn-more"
                >
                  Learn More <span>→</span>
                </Link>
              </div>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaFileContract />
              </div>
              <div className="service-content">
                <h3>Legal Documents</h3>
                <p>
                  Professional drafting of agreements, contracts, NDAs, wills,
                  and other essential legal documents for personal and business
                  needs.
                </p>
                <Link to="/services#legal-documents" className="learn-more">
                  Learn More <span>→</span>
                </Link>
              </div>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaBuilding />
              </div>
              <div className="service-content">
                <h3>Business & Corporate Law</h3>
                <p>
                  Company formation, partnership agreements, employment
                  contracts, and investment documentation for growing
                  businesses.
                </p>
                <Link to="/services#business-law" className="learn-more">
                  Learn More <span>→</span>
                </Link>
              </div>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaBell />
              </div>
              <div className="service-content">
                <h3>Legal Notices</h3>
                <p>
                  Expert drafting of legal notices, dispute resolution
                  documents, and infringement action notices to protect your
                  rights.
                </p>
                <Link to="/services#legal-notices" className="learn-more">
                  Learn More <span>→</span>
                </Link>
              </div>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaShieldAlt />
              </div>
              <div className="service-content">
                <h3>Compliance & Protection</h3>
                <p>
                  Ensure legal compliance with privacy policies, terms of
                  service, and other regulatory requirements for your business.
                </p>
                <Link to="/services#compliance" className="learn-more">
                  Learn More <span>→</span>
                </Link>
              </div>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <FaLightbulb />
              </div>
              <div className="service-content">
                <h3>Specialized Services</h3>
                <p>
                  Custom legal solutions including technology transfers,
                  licensing agreements, and other specialized legal
                  requirements.
                </p>
                <Link to="/services#specialized" className="learn-more">
                  Learn More <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="main-content-wrapper">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Get professional legal services in just three simple steps</p>
          </div>
          <div className="process-steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Choose Your Service</h3>
              <p>
                Browse our comprehensive catalog of legal services and select
                the one that matches your specific requirements.
              </p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Provide Details</h3>
              <p>
                Fill out our detailed questionnaire to help us understand your
                specific needs and requirements.
              </p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Get Your Documents</h3>
              <p>
                Receive professionally drafted legal documents tailored to your
                needs, ready for immediate use.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="featured-lawyers">
        <div className="main-content-wrapper">
          <div className="section-header">
            <h2>Popular Services</h2>
            <p>Most requested legal services by our clients</p>
          </div>
          <div className="lawyer-cards">
            <div className="lawyer-card">
              <div className="lawyer-image">
                <div
                  style={{
                    height: '100%',
                    background:
                      'linear-gradient(135deg, #2b3856 0%, #4a90a4 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '3rem',
                  }}
                >
                  <FaCopyright />
                </div>
              </div>
              <div className="lawyer-info">
                <h3>Trademark Registration</h3>
                <p className="lawyer-speciality">Intellectual Property</p>
                <div className="lawyer-rating">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>
                <p className="lawyer-description">
                  Complete trademark registration service including search,
                  application, and follow-up.
                </p>
                <Link to="/services#trademark" className="btn btn-primary">
                  Get Started
                </Link>
              </div>
            </div>

            <div className="lawyer-card">
              <div className="lawyer-image">
                <div
                  style={{
                    height: '100%',
                    background:
                      'linear-gradient(135deg, #4a90a4 0%, #87ceeb 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '3rem',
                  }}
                >
                  <FaFileContract />
                </div>
              </div>
              <div className="lawyer-info">
                <h3>Partnership Deed</h3>
                <p className="lawyer-speciality">Business Documents</p>
                <div className="lawyer-rating">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>
                <p className="lawyer-description">
                  Comprehensive partnership agreements tailored to your business
                  needs.
                </p>
                <Link to="/services#partnership" className="btn btn-primary">
                  Get Started
                </Link>
              </div>
            </div>

            <div className="lawyer-card">
              <div className="lawyer-image">
                <div
                  style={{
                    height: '100%',
                    background:
                      'linear-gradient(135deg, #1a365d 0%, #2b3856 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '3rem',
                  }}
                >
                  <FaShieldAlt />
                </div>
              </div>
              <div className="lawyer-info">
                <h3>NDA Agreement</h3>
                <p className="lawyer-speciality">Confidentiality</p>
                <div className="lawyer-rating">
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                  <FaStar />
                </div>
                <p className="lawyer-description">
                  Professional non-disclosure agreements for business
                  protection.
                </p>
                <Link to="/services#nda" className="btn btn-primary">
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="main-content-wrapper">
          <div className="cta-container">
            <h2>Ready to Get Your Legal Documents?</h2>
            <p>
              Professional legal services at your fingertips. Get started today
              and protect your interests with expertly crafted legal documents.
            </p>
            <Link to="/services" className="btn btn-primary btn-large">
              Browse All Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

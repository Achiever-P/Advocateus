import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBalanceScale,
  FaUserTie,
  FaSearchLocation,
  FaFileContract,
  FaComments,
  FaShieldAlt,
} from 'react-icons/fa';
import '../../../styles/pages/landing.css';

const LandingPage = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Small Business Owner',
      content:
        'JusticeConnect helped me find the perfect attorney for my business incorporation. The entire process was seamless and saved me countless hours.',
      avatar: '/assets/testimonial1.jpg',
    },
    {
      id: 2,
      name: 'Michael Rodriguez',
      role: 'Personal Injury Client',
      content:
        'After my accident, I was overwhelmed with medical bills and insurance claims. My lawyer from JusticeConnect guided me through every step of the process.',
      avatar: '/assets/testimonial2.jpg',
    },
    {
      id: 3,
      name: 'Priya Patel',
      role: 'Family Law Client',
      content:
        'The video consultation feature made it possible to meet with my attorney despite my busy schedule. JusticeConnect truly modernized my legal experience.',
      avatar: '/assets/testimonial3.jpg',
    },
  ];

  const features = [
    {
      id: 1,
      icon: <FaUserTie size={38} />,
      title: 'Expert Attorneys',
      description:
        'Connect with vetted, specialized attorneys across all practice areas with proven track records.',
    },
    {
      id: 2,
      icon: <FaSearchLocation size={38} />,
      title: 'Easy Search',
      description:
        'Find the right legal help using our advanced search filters by location, expertise, and ratings.',
    },
    {
      id: 3,
      icon: <FaFileContract size={38} />,
      title: 'Case Management',
      description:
        'Track your legal matters, documents, and upcoming court dates all in one secure dashboard.',
    },
    {
      id: 4,
      icon: <FaComments size={38} />,
      title: 'Secure Communication',
      description:
        'Communicate with your attorney through encrypted messaging, voice, and video calls.',
    },
    {
      id: 5,
      icon: <FaBalanceScale size={38} />,
      title: 'Transparent Pricing',
      description:
        'Clear fee structures and payment options with no hidden costs or surprises.',
    },
    {
      id: 6,
      icon: <FaShieldAlt size={38} />,
      title: 'Privacy Guaranteed',
      description:
        'Bank-level encryption and strict privacy policies protect your sensitive information.',
    },
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <h1>
            Justice That Works <span className="accent">For You</span>
          </h1>
          <p className="landing-subtitle">
            Connect with trusted legal professionals and manage your legal
            matters with confidence and ease.
          </p>
          <div className="landing-cta-buttons">
            <Link to="/signup" className="btn btn-primary btn-large">
              Get Started
            </Link>
            <Link to="/find-lawyer" className="btn btn-outline btn-large">
              Find a Lawyer
            </Link>
          </div>
        </div>
        <div className="landing-hero-overlay"></div>
      </section>

      {/* How It Works */}
      <section className="landing-how-it-works">
        <div className="landing-container">
          <h2 className="landing-section-title">How JusticeConnect Works</h2>
          <div className="landing-steps">
            <div className="landing-step">
              <div className="landing-step-number">1</div>
              <h3>Create Your Account</h3>
              <p>
                Sign up and tell us about your legal needs in a few simple
                steps.
              </p>
            </div>
            <div className="landing-step">
              <div className="landing-step-number">2</div>
              <h3>Find Your Match</h3>
              <p>
                Browse profiles, reviews, and specialties to find the right
                lawyer for your case.
              </p>
            </div>
            <div className="landing-step">
              <div className="landing-step-number">3</div>
              <h3>Connect Securely</h3>
              <p>
                Book appointments and communicate with your lawyer through our
                secure platform.
              </p>
            </div>
            <div className="landing-step">
              <div className="landing-step-number">4</div>
              <h3>Manage Your Case</h3>
              <p>
                Track progress, share documents, and stay on top of important
                dates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <div className="landing-container">
          <h2 className="landing-section-title">Why Choose JusticeConnect</h2>
          <div className="landing-features-grid">
            {features.map((feature) => (
              <div className="landing-feature-card" key={feature.id}>
                <div className="landing-feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section className="landing-practice-areas">
        <div className="landing-container">
          <h2 className="landing-section-title">Browse Practice Areas</h2>
          <div className="landing-area-grid">
            <Link to="/find-lawyer?area=family" className="landing-area-card">
              <h3>Family Law</h3>
              <p>Divorce, Child Custody, Adoption</p>
            </Link>
            <Link to="/find-lawyer?area=business" className="landing-area-card">
              <h3>Business Law</h3>
              <p>Contracts, Incorporation, Compliance</p>
            </Link>
            <Link
              to="/find-lawyer?area=realestate"
              className="landing-area-card"
            >
              <h3>Real Estate</h3>
              <p>Property Disputes, Leases, Closings</p>
            </Link>
            <Link to="/find-lawyer?area=criminal" className="landing-area-card">
              <h3>Criminal Defense</h3>
              <p>Felonies, Misdemeanors, DUI</p>
            </Link>
            <Link to="/find-lawyer?area=injury" className="landing-area-card">
              <h3>Personal Injury</h3>
              <p>Accidents, Malpractice, Wrongful Death</p>
            </Link>
            <Link
              to="/find-lawyer?area=immigration"
              className="landing-area-card"
            >
              <h3>Immigration</h3>
              <p>Visas, Citizenship, Deportation Defense</p>
            </Link>
          </div>
          <div className="landing-view-all">
            <Link to="/find-lawyer" className="btn btn-secondary">
              View All Practice Areas
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="landing-testimonials">
        <div className="landing-container">
          <h2 className="landing-section-title">What Our Clients Say</h2>
          <div className="landing-testimonial-slider">
            {testimonials.map((testimonial) => (
              <div className="landing-testimonial-card" key={testimonial.id}>
                <div className="landing-testimonial-content">
                  <p>"{testimonial.content}"</p>
                </div>
                <div className="landing-testimonial-author">
                  <div className="landing-testimonial-avatar">
                    <img src={testimonial.avatar} alt={testimonial.name} />
                  </div>
                  <div className="landing-testimonial-info">
                    <h4>{testimonial.name}</h4>
                    <p>{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="landing-container">
          <div className="landing-cta-content">
            <h2>Ready to Connect with Legal Professionals?</h2>
            <p>
              Join thousands of clients who have found the right legal help on
              JusticeConnect.
            </p>
            <Link to="/signup" className="btn btn-primary btn-large">
              Create Your Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

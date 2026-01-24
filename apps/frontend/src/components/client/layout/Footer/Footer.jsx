import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaInstagram,
} from 'react-icons/fa';
import AU_Logo from '../../../../assets/client assets/images/AU-Logo.png';
import './footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content enhanced-footer">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <h3>
                <img
                  src={AU_Logo}
                  style={{
                    width: '40px',
                    height: '40px',
                    marginRight: '0.75rem',
                    verticalAlign: 'middle',
                  }}
                  alt="AdvocateUs Logo"
                />
                AdvocateUs
              </h3>
            </Link>
            <p>Expert legal representation when you need it most</p>
            <div className="social-icons enhanced-social-icons">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
              >
                <FaTwitter />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
            </div>
          </div>

          <div className="footer-links enhanced-footer-links">
            <div className="footer-links-column">
              <h4>Company</h4>
              <ul>
                <li>
                  <a
                    href="https://www.apporigotechnologies.co.in/about"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.apporigotechnologies.co.in/about"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Our Team
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.apporigotechnologies.co.in/career"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Careers
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.apporigotechnologies.co.in/contact"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer-links-column">
              <h4>Services</h4>
              <ul>
                <li>
                  <Link to="/services/personal">Personal Law</Link>
                </li>
                <li>
                  <Link to="/services/business">Business Law</Link>
                </li>
                <li>
                  <Link to="/services/criminal">Criminal Defense</Link>
                </li>
                <li>
                  <Link to="/services/estate">Estate Planning</Link>
                </li>
              </ul>
            </div>
            <div className="footer-links-column">
              <h4>Resources</h4>
              <ul>
                <li>
                  <Link to="/blog">Blog</Link>
                </li>
                <li>
                  <Link to="/faq">FAQ</Link>
                </li>
                <li>
                  <Link to="/testimonials">Testimonials</Link>
                </li>
                <li>
                  <Link to="/find-lawyers">Find Lawyers</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {currentYear} AdvocateUs. All rights reserved.</p>
          <div className="footer-legal">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/accessibility">Accessibility</Link>
            <Link to="/sitemap">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import React from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaLock, FaUserCheck, FaDatabase } from 'react-icons/fa';
import '../../styles/pages/legal.css';

const PrivacyPolicy = () => {
  return (
    <div className="legal-page">
      <section className="legal-hero">
        <div className="legal-hero-content">
          <h1>Privacy Policy</h1>
          <p>Last updated: August 15, 2025</p>
        </div>
      </section>

      <div className="legal-container">
        <div className="legal-content">
          <section className="legal-section">
            <h2>
              <FaShieldAlt className="icon" /> Information We Collect
            </h2>
            <p>
              We collect information that you provide directly to us when you
              register, use our services, or communicate with us. This may
              include:
            </p>
            <ul>
              <li>
                Personal identification information (Name, email, phone number)
              </li>
              <li>Professional information (Bar license, firm details)</li>
              <li>Case-related information and documents</li>
              <li>Billing and payment information</li>
              <li>Usage data and analytics</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>
              <FaLock className="icon" /> How We Use Your Information
            </h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Provide, maintain, and improve our services</li>
              <li>Process transactions and send related information</li>
              <li>Respond to your comments, questions, and requests</li>
              <li>Send technical notices, updates, and security alerts</li>
              <li>Monitor and analyze trends, usage, and activities</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>
              <FaUserCheck className="icon" /> Information Sharing
            </h2>
            <p>
              We do not share your personal information with third parties
              except:
            </p>
            <ul>
              <li>With your consent</li>
              <li>To comply with legal obligations</li>
              <li>To protect and defend our rights and property</li>
              <li>
                With service providers who assist in operating our services
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>
              <FaDatabase className="icon" /> Data Security
            </h2>
            <p>
              We implement appropriate security measures to protect against
              unauthorized access, alteration, disclosure, or destruction of
              your personal information. However, no method of transmission over
              the Internet or electronic storage is 100% secure.
            </p>
          </section>

          <section className="legal-section">
            <h2>Changes to This Policy</h2>
            <p>
              We may update our Privacy Policy from time to time. We will notify
              you of any changes by posting the new Privacy Policy on this page
              and updating the "Last updated" date.
            </p>
          </section>

          <section className="legal-section">
            <h2>Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please
              contact us at{' '}
              <a href="mailto:privacy@advocateus.com">privacy@advocateus.com</a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

import React from 'react';
import {
  FaBook,
  FaGavel,
  FaExclamationTriangle,
  FaUserTie,
  FaQuestionCircle,
} from 'react-icons/fa';
import '../../styles/pages/legal.css';

const TermsOfService = () => {
  return (
    <div className="legal-page">
      <section className="legal-hero">
        <div className="legal-hero-content">
          <h1>Terms of Service</h1>
          <p>Last updated: August 15, 2025</p>
        </div>
      </section>

      <div className="legal-container">
        <div className="legal-content">
          <section className="legal-section">
            <h2>
              <FaBook className="icon" /> 1. Introduction
            </h2>
            <p>
              Welcome to AdvocateUs. These Terms of Service ("Terms") govern
              your access to and use of our platform, services, and applications
              (collectively, the "Service"). Please read these Terms carefully
              before using the Service.
            </p>
          </section>

          <section className="legal-section">
            <h2>
              <FaUserTie className="icon" /> 2. Account Registration
            </h2>
            <p>
              To access certain features of the Service, you must register for
              an account. When you register, you agree to:
            </p>
            <ul>
              <li>Provide accurate, current, and complete information</li>
              <li>
                Maintain the security of your password and accept all risks of
                unauthorized access
              </li>
              <li>Promptly update any information to keep it accurate</li>
              <li>
                Be responsible for all activities that occur under your account
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>
              <FaGavel className="icon" /> 3. User Responsibilities
            </h2>
            <p>
              You agree to use the Service only for lawful purposes and in
              accordance with these Terms. You agree not to:
            </p>
            <ul>
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe on the rights of any third party</li>
              <li>Transmit any harmful or malicious code</li>
              <li>Attempt to gain unauthorized access to the Service</li>
              <li>
                Interfere with or disrupt the integrity or performance of the
                Service
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>
              <FaExclamationTriangle className="icon" /> 4. Disclaimers
            </h2>
            <p>
              THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND. WE
              DISCLAIM ALL WARRANTIES, WHETHER EXPRESS, IMPLIED, OR STATUTORY,
              INCLUDING ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
              PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
            </p>
            <p>
              We do not provide legal advice. The Service is designed to assist
              with legal practice management but does not constitute legal
              advice or create an attorney-client relationship.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Limitation of Liability</h2>
            <p>
              IN NO EVENT SHALL WE BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
              SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF OR
              RELATED TO YOUR USE OF THE SERVICE.
            </p>
          </section>

          <section className="legal-section">
            <h2>6. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will
              provide notice of material changes through the Service or by other
              means. Your continued use of the Service after such changes
              constitutes your acceptance of the new Terms.
            </p>
          </section>

          <section className="legal-section">
            <h2>
              <FaQuestionCircle className="icon" /> Contact Us
            </h2>
            <p>
              If you have any questions about these Terms, please contact us at{' '}
              <a href="mailto:legal@advocateus.com">legal@advocateus.com</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;

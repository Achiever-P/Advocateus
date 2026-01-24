import React from 'react';
import {
  FaUniversalAccess,
  FaKeyboard,
  FaEye,
  FaDeaf,
  FaBrain,
  FaHandsHelping,
} from 'react-icons/fa';
import '../../styles/pages/legal.css';

const Accessibility = () => {
  return (
    <div className="legal-page">
      <section className="legal-hero">
        <div className="legal-hero-content">
          <h1>Accessibility Statement</h1>
          <p>Last updated: August 15, 2025</p>
        </div>
      </section>

      <div className="legal-container">
        <div className="legal-content">
          <section className="legal-section">
            <h2>
              <FaUniversalAccess className="icon" /> Our Commitment
            </h2>
            <p>
              At AdvocateUs, we are committed to ensuring digital accessibility
              for people with disabilities. We are continually improving the
              user experience for everyone and applying the relevant
              accessibility standards to guarantee we provide equal access to
              all users.
            </p>
          </section>

          <section className="legal-section">
            <h2>
              <FaKeyboard className="icon" /> Accessibility Features
            </h2>
            <p>
              We have implemented the following accessibility features to make
              our website more user-friendly:
            </p>
            <div className="accessibility-features">
              <div className="feature">
                <h3>
                  <FaEye /> Visual
                </h3>
                <ul>
                  <li>High contrast mode</li>
                  <li>Text resizing options</li>
                  <li>Alternative text for images</li>
                  <li>Responsive design for different screen sizes</li>
                </ul>
              </div>
              <div className="feature">
                <h3>
                  <FaKeyboard /> Keyboard Navigation
                </h3>
                <ul>
                  <li>Full keyboard operability</li>
                  <li>Visible focus indicators</li>
                  <li>Skip to main content links</li>
                </ul>
              </div>
              <div className="feature">
                <h3>
                  <FaDeaf /> Audio & Video
                </h3>
                <ul>
                  <li>Closed captioning for videos</li>
                  <li>Transcripts for audio content</li>
                  <li>Volume controls</li>
                </ul>
              </div>
              <div className="feature">
                <h3>
                  <FaBrain /> Cognitive
                </h3>
                <ul>
                  <li>Consistent navigation</li>
                  <li>Clear headings and labels</li>
                  <li>Simple language</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="legal-section">
            <h2>Conformance Status</h2>
            <p>
              We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1
              Level AA standards. These guidelines explain how to make web
              content more accessible for people with disabilities.
            </p>
            <p>
              We regularly test our website using automated tools and manual
              testing to identify and fix accessibility issues.
            </p>
          </section>

          <section className="legal-section">
            <h2>
              <FaHandsHelping className="icon" /> Feedback & Assistance
            </h2>
            <p>
              We welcome your feedback on the accessibility of our website.
              Please let us know if you encounter accessibility barriers:
            </p>
            <ul>
              <li>
                Email:{' '}
                <a href="mailto:accessibility@advocateus.com">
                  accessibility@advocateus.com
                </a>
              </li>
              <li>Phone: +1 (800) 123-4567</li>
              <li>
                Postal address: 123 Legal Way, Suite 100, San Francisco, CA
                94105
              </li>
            </ul>
            <p>We try to respond to feedback within 2 business days.</p>
          </section>

          <section className="legal-section">
            <h2>Technical Specifications</h2>
            <p>
              Accessibility of our website relies on the following technologies
              to work with the particular combination of web browser and any
              assistive technologies or plugins installed on your computer:
            </p>
            <ul>
              <li>HTML</li>
              <li>WAI-ARIA</li>
              <li>CSS</li>
              <li>JavaScript</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>Ongoing Efforts</h2>
            <p>
              We are continually working to improve the accessibility of our
              website and services. Our accessibility efforts include:
            </p>
            <ul>
              <li>Regular accessibility audits</li>
              <li>Employee training on accessibility</li>
              <li>Engaging with the disability community</li>
              <li>Monitoring and addressing user feedback</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Accessibility;

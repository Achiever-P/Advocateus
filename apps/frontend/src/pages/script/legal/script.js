import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function Home() {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <motion.div
          className="hero-content"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.h1 variants={itemVariants}>
            Expert Legal Representation When You Need It Most
          </motion.h1>
          <motion.p className="subtitle" variants={itemVariants}>
            AdvocateUs connects you with qualified legal professionals tailored
            to your specific needs
          </motion.p>
          <motion.div className="cta-buttons" variants={itemVariants}>
            <Link to="/signup" className="btn btn-primary">
              Get Started
            </Link>
            <Link to="/services" className="btn btn-secondary">
              Our Services
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="features">
        <h2 className="section-title">Why Choose AdvocateUs</h2>
        <motion.div
          className="feature-grid"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ staggerChildren: 0.2, delayChildren: 0.3 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.div
            className="feature-card"
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="feature-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h3>Trusted Protection</h3>
            <p>
              Our network of attorneys has a proven track record of successful
              case resolutions
            </p>
          </motion.div>

          <motion.div
            className="feature-card"
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div className="feature-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <h3>24/7 Availability</h3>
            <p>
              Legal emergencies don't wait for business hours. Neither do we.
            </p>
          </motion.div>

          <motion.div
            className="feature-card"
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <div className="feature-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <polyline points="17 11 19 13 23 9"></polyline>
              </svg>
            </div>
            <h3>Personalized Matching</h3>
            <p>
              We pair you with legal experts who specialize in your specific
              case type
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials">
        <h2 className="section-title">Client Success Stories</h2>
        <motion.div
          className="testimonial-card"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <p>
            "AdvocateUs connected me with the perfect attorney for my business
            dispute. The entire process was seamless, and we achieved the
            outcome I was hoping for."
          </p>
          <div className="testimonial-author">
            <p className="author-name">Michael R.</p>
            <p className="author-title">Small Business Owner</p>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, amount: 0.5 }}
        >
          <h2>Ready to get started?</h2>
          <p>
            Join thousands of clients who have found the right legal
            representation through AdvocateUs
          </p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            <Link to="/signup" className="btn btn-primary btn-large">
              Create Your Account
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}

export default Home;

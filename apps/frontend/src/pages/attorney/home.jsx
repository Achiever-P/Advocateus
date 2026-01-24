import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      damping: 10,
      stiffness: 100,
      duration: 0.8,
    },
  },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const successStories = [
  {
    id: 1,
    quote:
      'AdvocateUs connected me with the perfect attorney for my business dispute. The entire process was seamless.',
    author: 'Michael R.',
    title: 'Small Business Owner',
    rating: 5,
    case: 'Business Dispute',
  },
  {
    id: 2,
    quote:
      'After my accident, I was overwhelmed. My attorney fought for my rights and got me the compensation I deserved.',
    author: 'Sarah K.',
    title: 'Personal Injury Client',
    rating: 5,
    case: 'Injury Claim',
  },
  {
    id: 3,
    quote:
      'The family law attorney helped me through a difficult divorce with compassion and expertise.',
    author: 'David L.',
    title: 'Family Law Client',
    rating: 4,
    case: 'Divorce Case',
  },
];

const practiceAreas = [
  { name: 'Business Law', icon: '💼', cases: 1240 },
  { name: 'Family Law', icon: '👨‍👩‍👧', cases: 980 },
  { name: 'Personal Injury', icon: '🏥', cases: 1560 },
  { name: 'Real Estate', icon: '🏠', cases: 870 },
  { name: 'Criminal Defense', icon: '⚖', cases: 1120 },
  { name: 'Immigration', icon: '🌎', cases: 750 },
];

const features = [
  {
    title: 'Trusted Protection',
    description:
      'Our network has a proven track record of successful case resolutions',
    icon: '🛡',
  },
  {
    title: '24/7 Availability',
    description: "Legal emergencies don't wait for business hours",
    icon: '⏰',
  },
  {
    title: 'Personalized Matching',
    description: 'We pair you with experts in your specific case type',
    icon: '🔍',
  },
];

const FeatureCard = ({ icon, title, description, delay = 0 }) => (
  <motion.div
    className="feature-card"
    whileInView={{ opacity: 1, y: 0 }}
    initial={{ opacity: 0, y: 30 }}
    transition={{ duration: 0.6, delay }}
    viewport={{ once: true }}
    whileHover={{ y: -5, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
  >
    <div className="feature-icon">
      <div className="icon-wrapper">{icon}</div>
    </div>
    <h3>{title}</h3>
    <p>{description}</p>
  </motion.div>
);

const PracticeAreaCard = ({ area }) => (
  <motion.div
    className="practice-card"
    whileInView={{ opacity: 1, y: 0 }}
    initial={{ opacity: 0, y: 20 }}
    transition={{ duration: 0.5 }}
    viewport={{ once: true }}
    whileHover={{ scale: 1.05 }}
  >
    <div className="practice-icon">{area.icon}</div>
    <h3>{area.name}</h3>
    <p>{area.cases.toLocaleString()} cases handled</p>
    <Link
      to={`/practice-areas/${area.name.toLowerCase().replace(' ', '-')}`}
      className="learn-more"
    >
      Learn more →
    </Link>
  </motion.div>
);

function Home() {
  const [currentStory, setCurrentStory] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!autoRotate) return;
    const interval = setInterval(() => {
      setCurrentStory((prev) => (prev + 1) % successStories.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRotate]);

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % successStories.length);
    setAutoRotate(false);
    setTimeout(() => setAutoRotate(true), 10000);
  };

  const prevStory = () => {
    setCurrentStory(
      (prev) => (prev - 1 + successStories.length) % successStories.length
    );
    setAutoRotate(false);
    setTimeout(() => setAutoRotate(true), 10000);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-video-overlay"></div>
        <video autoPlay muted loop className="hero-video">
          <source src="/videos/law-hero.mp4" type="video/mp4" />
        </video>

        <motion.div
          className="hero-content"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.h1 variants={itemVariants}>
            Your Justice, <span className="highlight">Our Mission</span>
          </motion.h1>
          <motion.p className="subtitle" variants={itemVariants}>
            Connecting you with top-tier legal professionals for personalized
            representation
          </motion.p>
          <motion.div className="cta-buttons" variants={itemVariants}>
            <Link to="/signup" className="btn btn-primary">
              Get Started
            </Link>
            <Link to="/services" className="btn btn-secondary">
              Our Services
            </Link>
          </motion.div>

          <motion.div
            className="scroll-indicator"
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            onClick={() =>
              document
                .querySelector('.stats-bar')
                .scrollIntoView({ behavior: 'smooth' })
            }
          >
            <span>↓</span>
            <span>Explore More</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <motion.div
          className="features-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, margin: '-50px' }}
        >
          <h2 className="section-title">Why Choose AdvocateUs</h2>
          <p className="section-subtitle">
            We provide exceptional legal matching services with proven results
          </p>
        </motion.div>

        <motion.div
          className="features-grid"
          initial="hidden"
          whileInView="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.2,
                delayChildren: 0.3,
              },
            },
          }}
          viewport={{ once: true, margin: '-50px' }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card-wrapper"
              variants={{
                hidden: { y: 30, opacity: 0 },
                visible: {
                  y: 0,
                  opacity: 1,
                  transition: {
                    type: 'spring',
                    damping: 10,
                    stiffness: 100,
                  },
                },
              }}
            >
              <FeatureCard
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Trust Badges Section */}
      <motion.div
        className="trust-badges-section"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        viewport={{ once: true, margin: '-50px' }}
      >
        <div className="trust-badges-container">
          <motion.div
            className="trust-badges"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1,
                  delayChildren: 0.2,
                },
              },
            }}
          >
            {[
              'BBB A+ Rated',
              'Top Law Firm 2023',
              '10,000+ Cases',
              '24/7 Support',
            ].map((badge, index) => (
              <motion.div
                key={index}
                className="badge"
                variants={{
                  hidden: { y: 20, opacity: 0 },
                  visible: {
                    y: 0,
                    opacity: 1,
                    transition: {
                      type: 'spring',
                      stiffness: 100,
                      damping: 10,
                    },
                  },
                }}
                whileHover={{ y: -3 }}
              >
                {badge}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Bar */}
      <motion.section
        className="stats-section"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="stats-bar">
          {[
            { value: '10,000+', label: 'Cases Resolved' },
            { value: '98%', label: 'Client Satisfaction' },
            { value: '200+', label: 'Expert Attorneys' },
            { value: '24/7', label: 'Availability' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              className="stat-item"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 + 0.3 }}
              viewport={{ once: true }}
            >
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Practice Areas */}
      <section className="practice-areas">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Our Practice Areas
        </motion.h2>

        <motion.div
          className="practice-grid"
          initial="hidden"
          whileInView="visible"
          variants={containerVariants}
          viewport={{ once: true, amount: 0.2 }}
        >
          {practiceAreas.map((area, index) => (
            <PracticeAreaCard key={index} area={area} />
          ))}
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          How AdvocateUs Works
        </motion.h2>

        <div className="steps-container">
          <motion.div
            className="step-tabs"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            {[
              '1. Consultation',
              '2. Matching',
              '3. Representation',
              '4. Resolution',
            ].map((tab, index) => (
              <button
                key={index}
                className={`tab ${activeTab === index ? 'active' : ''}`}
                onClick={() => setActiveTab(index)}
              >
                {tab}
              </button>
            ))}
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              className="step-content"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 0 && (
                <div className="step-details">
                  <div className="step-icon">📞</div>
                  <h3>Book Consultation</h3>
                  <p>
                    Tell us about your legal needs in a free, no-obligation
                    consultation with our team.
                  </p>
                </div>
              )}
              {activeTab === 1 && (
                <div className="step-details">
                  <div className="step-icon">🔍</div>
                  <h3>Attorney Matching</h3>
                  <p>
                    We analyze your case and match you with the most qualified
                    attorney in our network.
                  </p>
                </div>
              )}
              {activeTab === 2 && (
                <div className="step-details">
                  <div className="step-icon">⚖</div>
                  <h3>Legal Representation</h3>
                  <p>
                    Your dedicated attorney will handle all aspects of your case
                    with expertise.
                  </p>
                </div>
              )}
              {activeTab === 3 && (
                <div className="step-details">
                  <div className="step-icon">✅</div>
                  <h3>Case Resolution</h3>
                  <p>
                    We work tirelessly to achieve the best possible outcome for
                    your situation.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Success Stories */}
      <section className="success-stories">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Client Success Stories
        </motion.h2>

        <div className="stories-container">
          <button className="nav-button prev" onClick={prevStory}>
            ‹
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStory}
              className="story-card"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
            >
              <div className="avatar">
                {successStories[currentStory].avatar}
              </div>
              <div className="quote">
                "{successStories[currentStory].quote}"
              </div>
              <div className="rating">
                {[...Array(successStories[currentStory].rating)].map((_, i) => (
                  <span key={i}>★</span>
                ))}
              </div>
              <div className="author-info">
                <p className="author-name">
                  {successStories[currentStory].author}
                </p>
                <p className="author-title">
                  {successStories[currentStory].title}
                </p>
                <p className="case-type">{successStories[currentStory].case}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          <button className="nav-button next" onClick={nextStory}>
            ›
          </button>
        </div>

        <div className="story-dots">
          {successStories.map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentStory ? 'active' : ''}`}
              onClick={() => {
                setCurrentStory(index);
                setAutoRotate(false);
                setTimeout(() => setAutoRotate(true), 10000);
              }}
            />
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <motion.div
          initial="hidden"
          whileInView="visible"
          variants={fadeIn}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, amount: 0.5 }}
        >
          <h2>Ready to get started?</h2>
          <p>
            Join thousands of clients who have found the right legal
            representation through AdvocateUs
          </p>
          <div className="cta-buttons">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
              <Link to="/signup" className="btn btn-primary btn-large">
                Create Your Account
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
              <a
                href="tel:+911234567891"
                className="btn btn-secondary btn-large"
              >
                Book Consultation
              </a>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* FAQ Preview */}
      <section className="faq-preview">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Frequently Asked Questions
        </motion.h2>

        <motion.div
          className="faq-grid"
          initial="hidden"
          whileInView="visible"
          variants={containerVariants}
          viewport={{ once: true, amount: 0.2 }}
        >
          {[
            {
              question: 'How much does it cost to use AdvocateUs?',
              answer:
                "Our matching service is free. You only pay your attorney's fees.",
            },
            {
              question: 'How quickly can I be matched with an attorney?',
              answer:
                'Most clients are matched within 24 hours of their consultation.',
            },
            {
              question: "What if I'm not satisfied with my matched attorney?",
              answer:
                "We'll rematch you at no additional cost until you're completely satisfied.",
            },
          ].map((faq, index) => (
            <motion.div
              key={index}
              className="faq-item"
              variants={itemVariants}
              whileHover={{ y: -3 }}
            >
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          viewport={{ once: true }}
        >
          <Link to="/faq" className="btn btn-secondary">
            View All FAQs
          </Link>
        </motion.div>
      </section>
    </div>
  );
}

export default Home;

// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';

// // Animation Variants
// const containerVariants = {
//   hidden: { opacity: 0 },
//   visible: {
//     opacity: 1,
//     transition: {
//       staggerChildren: 0.3,
//       delayChildren: 0.2
//     }
//   }
// };

// const itemVariants = {
//   hidden: { y: 20, opacity: 0 },
//   visible: {
//     y: 0,
//     opacity: 1,
//     transition: {
//       type: "spring",
//       damping: 10,
//       stiffness: 100,
//       duration: 0.8
//     }
//   }
// };

// const fadeIn = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1 }
// };

// const successStories = [
//   {
//     id: 1,
//     quote: "AdvocateUs connected me with the perfect attorney for my business dispute. The entire process was seamless.",
//     author: "Michael R.",
//     title: "Small Business Owner",
//     rating: 5,
//     case: "Business Dispute",
//   },
//   {
//     id: 2,
//     quote: "After my accident, I was overwhelmed. My attorney fought for my rights and got me the compensation I deserved.",
//     author: "Sarah K.",
//     title: "Personal Injury Client",
//     rating: 5,
//     case: "Injury Claim",
//   },
//   {
//     id: 3,
//     quote: "The family law attorney helped me through a difficult divorce with compassion and expertise.",
//     author: "David L.",
//     title: "Family Law Client",
//     rating: 4,
//     case: "Divorce Case",
//   }
// ];

// const practiceAreas = [
//   { name: "Business Law", icon: "💼", cases: 1240 },
//   { name: "Family Law", icon: "👨‍👩‍👧", cases: 980 },
//   { name: "Personal Injury", icon: "🏥", cases: 1560 },
//   { name: "Real Estate", icon: "🏠", cases: 870 },
//   { name: "Criminal Defense", icon: "⚖", cases: 1120 },
//   { name: "Immigration", icon: "🌎", cases: 750 }
// ];

// const features = [
//   {
//     title: "Trusted Protection",
//     description: "Our network has a proven track record of successful case resolutions",
//     icon: "🛡"
//   },
//   {
//     title: "24/7 Availability",
//     description: "Legal emergencies don't wait for business hours",
//     icon: "⏰"
//   },
//   {
//     title: "Personalized Matching",
//     description: "We pair you with experts in your specific case type",
//     icon: "🔍"
//   }
// ];

// const FeatureCard = ({ icon, title, description, delay = 0 }) => (
//   <motion.div
//     className="feature-card"
//     whileInView={{ opacity: 1, y: 0 }}
//     initial={{ opacity: 0, y: 30 }}
//     transition={{ duration: 0.6, delay }}
//     viewport={{ once: true }}
//     whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}
//   >
//     <div className="feature-icon">
//       <div className="icon-wrapper">{icon}</div>
//     </div>
//     <h3>{title}</h3>
//     <p>{description}</p>
//   </motion.div>
// );

// const PracticeAreaCard = ({ area }) => (
//   <motion.div
//     className="practice-card"
//     whileInView={{ opacity: 1, y: 0 }}
//     initial={{ opacity: 0, y: 20 }}
//     transition={{ duration: 0.5 }}
//     viewport={{ once: true }}
//     whileHover={{ scale: 1.05 }}
//   >
//     <div className="practice-icon">{area.icon}</div>
//     <h3>{area.name}</h3>
//     <p>{area.cases.toLocaleString()} cases handled</p>
//     <Link to={/practice-areas/${area.name.toLowerCase().replace(' ', '-')}} className="learn-more">
//       Learn more →
//     </Link>
//   </motion.div>
// );

// function Home() {
//   const [currentStory, setCurrentStory] = useState(0);
//   const [autoRotate, setAutoRotate] = useState(true);
//   const [activeTab, setActiveTab] = useState(0);
//   const [scrolled, setScrolled] = useState(false);

//   useEffect(() => {
//     const handleScroll = () => {
//       setScrolled(window.scrollY > 50);
//     };
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   useEffect(() => {
//     if (!autoRotate) return;
//     const interval = setInterval(() => {
//       setCurrentStory(prev => (prev + 1) % successStories.length);
//     }, 5000);
//     return () => clearInterval(interval);
//   }, [autoRotate]);

//   const nextStory = () => {
//     setCurrentStory(prev => (prev + 1) % successStories.length);
//     setAutoRotate(false);
//     setTimeout(() => setAutoRotate(true), 10000);
//   };

//   const prevStory = () => {
//     setCurrentStory(prev => (prev - 1 + successStories.length) % successStories.length);
//     setAutoRotate(false);
//     setTimeout(() => setAutoRotate(true), 10000);
//   };

//   return (
//     <div className="home-page">
//       {/* Floating Consultation Button */}
//       <motion.div
//         className={floating-consult ${scrolled ? 'visible' : ''}}
//         initial={{ y: 100 }}
//         animate={{ y: scrolled ? 0 : 100 }}
//         transition={{ type: 'spring', damping: 10 }}
//       >
//         <a href="tel:+911234567891" className="btn btn-secondary btn-large">
//           Help Desk
//         </a>
//       </motion.div>

//       {/* Hero Section */}
//       <section className="hero">
//         <div className="hero-video-overlay"></div>
//         <video autoPlay muted loop className="hero-video">
//           <source src="/videos/law-hero.mp4" type="video/mp4" />
//         </video>

//         <motion.div
//           className="hero-content"
//           initial="hidden"
//           animate="visible"
//           variants={containerVariants}
//         >
//           <motion.h1 variants={itemVariants}>
//             Your Justice, <span className="highlight">Our Mission</span>
//           </motion.h1>
//           <motion.p className="subtitle" variants={itemVariants}>
//             Connecting you with top-tier legal professionals for personalized representation
//           </motion.p>
//           <motion.div className="cta-buttons" variants={itemVariants}>
//             <Link to="/signup" className="btn btn-primary">
//               Get Started
//             </Link>
//             <Link to="/services" className="btn btn-secondary">
//               Our Services
//             </Link>
//           </motion.div>

//           <motion.div
//             className="scroll-indicator"
//             animate={{ y: [0, 10, 0] }}
//             transition={{ repeat: Infinity, duration: 2 }}
//             onClick={() => document.querySelector('.stats-bar').scrollIntoView({ behavior: 'smooth' })}
//           >
//             <span>↓</span>
//             <span>Explore More</span>
//           </motion.div>
//         </motion.div>
//       </section>

//       {/* Features Section */}
// <section className="features-section">
//   <motion.div
//     className="features-header"
//     initial={{ opacity: 0, y: 20 }}
//     whileInView={{ opacity: 1, y: 0 }}
//     transition={{ duration: 0.6 }}
//     viewport={{ once: true, margin: "-50px" }}
//   >
//     <h2 className="section-title">Why Choose AdvocateUs</h2>
//     <p className="section-subtitle">
//       We provide exceptional legal matching services with proven results
//     </p>
//   </motion.div>

//   <motion.div
//     className="features-grid"
//     initial="hidden"
//     whileInView="visible"
//     variants={{
//       hidden: { opacity: 0 },
//       visible: {
//         opacity: 1,
//         transition: {
//           staggerChildren: 0.2,
//           delayChildren: 0.3
//         }
//       }
//     }}
//     viewport={{ once: true, margin: "-50px" }}
//   >
//     {features.map((feature, index) => (
//       <motion.div
//         key={index}
//         className="feature-card-wrapper"
//         variants={{
//           hidden: { y: 30, opacity: 0 },
//           visible: {
//             y: 0,
//             opacity: 1,
//             transition: {
//               type: "spring",
//               damping: 10,
//               stiffness: 100
//             }
//           }
//         }}
//       >
//         <FeatureCard
//           icon={feature.icon}
//           title={feature.title}
//           description={feature.description}
//         />
//       </motion.div>
//     ))}
//   </motion.div>
// </section>

//       {/* Trust Badges */}
// <motion.div
//   className="trust-badges-container"
//   initial={{ opacity: 0, y: 20 }}
//   whileInView={{ opacity: 1, y: 0 }}
//   transition={{ duration: 0.8 }}
//   viewport={{ once: true, margin: "-50px" }}
// >
//   <div className="trust-badges">
//     {["BBB A+ Rated", "Top Law Firm 2023", "10,000+ Cases", "24/7 Support"].map((badge, index) => (
//       <motion.div
//         key={index}
//         className="badge"
//         initial={{ scale: 0.8, opacity: 0 }}
//         whileInView={{ scale: 1, opacity: 1 }}
//         transition={{ delay: index * 0.1, type: "spring" }}
//         viewport={{ once: true }}
//       >
//         {badge}
//       </motion.div>
//     ))}
//   </div>
// </motion.div>

// {/* Stats Bar */}
// <motion.section
//   className="stats-section"
//   initial={{ opacity: 0, y: 20 }}
//   whileInView={{ opacity: 1, y: 0 }}
//   transition={{ duration: 0.8 }}
//   viewport={{ once: true, margin: "-50px" }}>
//   <div className="stats-bar">
//     {[
//       { value: "10,000+", label: "Cases Resolved" },
//       { value: "98%", label: "Client Satisfaction" },
//       { value: "200+", label: "Expert Attorneys" },
//       { value: "24/7", label: "Availability" }
//     ].map((stat, index) => (
//       <motion.div
//         key={index}
//         className="stat-item"
//         initial={{ opacity: 0, y: 20 }}
//         whileInView={{ opacity: 1, y: 0 }}
//         transition={{ delay: index * 0.15 + 0.3 }}
//         viewport={{ once: true }}
//       >
//         <h3>{stat.value}</h3>
//         <p>{stat.label}</p>
//       </motion.div>
//     ))}
//   </div>
// </motion.section>

//       {/* Practice Areas */}
//       <section className="practice-areas">
//         <motion.h2
//           className="section-title"
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           viewport={{ once: true }}
//         >
//           Our Practice Areas
//         </motion.h2>

//         <motion.div
//           className="practice-grid"
//           initial="hidden"
//           whileInView="visible"
//           variants={containerVariants}
//           viewport={{ once: true, amount: 0.2 }}
//         >
//           {practiceAreas.map((area, index) => (
//             <PracticeAreaCard key={index} area={area} />
//           ))}
//         </motion.div>
//       </section>

//       {/* How It Works */}
//       <section className="how-it-works">
//         <motion.h2
//           className="section-title"
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           viewport={{ once: true }}
//         >
//           How AdvocateUs Works
//         </motion.h2>

//         <div className="steps-container">
//           <motion.div
//             className="step-tabs"
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6 }}
//             viewport={{ once: true }}
//           >
//             {['1. Consultation', '2. Matching', '3. Representation', '4. Resolution'].map((tab, index) => (
//               <button
//                 key={index}
//                 className={tab ${activeTab === index ? 'active' : ''}}
//                 onClick={() => setActiveTab(index)}
//               >
//                 {tab}
//               </button>
//             ))}
//           </motion.div>

//           <AnimatePresence mode="wait">
//             <motion.div
//               key={activeTab}
//               className="step-content"
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: 20 }}
//               transition={{ duration: 0.3 }}
//             >
//               {activeTab === 0 && (
//                 <div className="step-details">
//                   <div className="step-icon">📞</div>
//                   <h3>Book Consultation</h3>
//                   <p>Tell us about your legal needs in a free, no-obligation consultation with our team.</p>
//                 </div>
//               )}
//               {activeTab === 1 && (
//                 <div className="step-details">
//                   <div className="step-icon">🔍</div>
//                   <h3>Attorney Matching</h3>
//                   <p>We analyze your case and match you with the most qualified attorney in our network.</p>
//                 </div>
//               )}
//               {activeTab === 2 && (
//                 <div className="step-details">
//                   <div className="step-icon">⚖</div>
//                   <h3>Legal Representation</h3>
//                   <p>Your dedicated attorney will handle all aspects of your case with expertise.</p>
//                 </div>
//               )}
//               {activeTab === 3 && (
//                 <div className="step-details">
//                   <div className="step-icon">✅</div>
//                   <h3>Case Resolution</h3>
//                   <p>We work tirelessly to achieve the best possible outcome for your situation.</p>
//                 </div>
//               )}
//             </motion.div>
//           </AnimatePresence>
//         </div>
//       </section>

//       {/* Success Stories */}
//       <section className="success-stories">
//         <motion.h2
//           className="section-title"
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           viewport={{ once: true }}
//         >
//           Client Success Stories
//         </motion.h2>

//         <div className="stories-container">
//           <button className="nav-button prev" onClick={prevStory}>‹</button>

//           <AnimatePresence mode="wait">
//             <motion.div
//               key={currentStory}
//               className="story-card"
//               initial={{ opacity: 0, x: 100 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -100 }}
//               transition={{ duration: 0.5 }}
//             >
//               <div className="avatar">{successStories[currentStory].avatar}</div>
//               <div className="quote">"{successStories[currentStory].quote}"</div>
//               <div className="rating">
//                 {[...Array(successStories[currentStory].rating)].map((_, i) => (
//                   <span key={i}>★</span>
//                 ))}
//               </div>
//               <div className="author-info">
//                 <p className="author-name">{successStories[currentStory].author}</p>
//                 <p className="author-title">{successStories[currentStory].title}</p>
//                 <p className="case-type">{successStories[currentStory].case}</p>
//               </div>
//             </motion.div>
//           </AnimatePresence>

//           <button className="nav-button next" onClick={nextStory}>›</button>
//         </div>

//         <div className="story-dots">
//           {successStories.map((_, index) => (
//             <button
//               key={index}
//               className={dot ${index === currentStory ? 'active' : ''}}
//               onClick={() => {
//                 setCurrentStory(index);
//                 setAutoRotate(false);
//                 setTimeout(() => setAutoRotate(true), 10000);
//               }}
//             />
//           ))}
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="cta-section">
//         <motion.div
//           initial="hidden"
//           whileInView="visible"
//           variants={fadeIn}
//           transition={{ duration: 0.8 }}
//           viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2>Ready to get started?</h2>
//           <p>Join thousands of clients who have found the right legal representation through AdvocateUs</p>
//           <div className="cta-buttons">
//             <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
//               <Link to="/signup" className="btn btn-primary btn-large">
//                 Create Your Account
//               </Link>
//             </motion.div>
//             <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
//               <a href="tel:+911234567891" className="btn btn-secondary btn-large">
//                 Book Consultation
//               </a>
//             </motion.div>
//           </div>
//         </motion.div>
//       </section>

//       {/* FAQ Preview */}
//       <section className="faq-preview">
//         <motion.h2
//           className="section-title"
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           viewport={{ once: true }}
//         >
//           Frequently Asked Questions
//         </motion.h2>

//         <motion.div
//           className="faq-grid"
//           initial="hidden"
//           whileInView="visible"
//           variants={containerVariants}
//           viewport={{ once: true, amount: 0.2 }}
//         >
//           {[
//             {
//               question: "How much does it cost to use AdvocateUs?",
//               answer: "Our matching service is free. You only pay your attorney's fees."
//             },
//             {
//               question: "How quickly can I be matched with an attorney?",
//               answer: "Most clients are matched within 24 hours of their consultation."
//             },
//             {
//               question: "What if I'm not satisfied with my matched attorney?",
//               answer: "We'll rematch you at no additional cost until you're completely satisfied."
//             }
//           ].map((faq, index) => (
//             <motion.div
//               key={index}
//               className="faq-item"
//               variants={itemVariants}
//               whileHover={{ y: -3 }}
//             >
//               <h3>{faq.question}</h3>
//               <p>{faq.answer}</p>
//             </motion.div>
//           ))}
//         </motion.div>

//         <motion.div
//           initial={{ opacity: 0 }}
//           whileInView={{ opacity: 1 }}
//           transition={{ delay: 0.3 }}
//           viewport={{ once: true }}
//         >
//           <Link to="/faq" className="btn btn-secondary">
//             View All FAQs
//           </Link>
//         </motion.div>
//       </section>
//     </div>
//   );
// }

// export default Home;

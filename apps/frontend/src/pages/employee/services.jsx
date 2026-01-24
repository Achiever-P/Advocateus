import React from 'react';
import ClientManagement from './ClientManagement';

function Services() {
  return (
    <div className="services-page">
      <ClientManagement />
    </div>
  );
}

export default Services;

// import React from 'react';
// import { Link } from 'react-router-dom';
// import { motion } from 'framer-motion';
// fetch("/api/services")

// function Services() {
//   // Animation variants
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.2
//       }
//     }
//   };

//   const itemVariants = {
//     hidden: { y: 20, opacity: 0 },
//     visible: {
//       y: 0,
//       opacity: 1,
//       transition: { duration: 0.6 }
//     }
//   };

//   // Service card data
//   const services = [
//     {
//       title: "Family Law",
//       icon: (
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
//           <circle cx="9" cy="7" r="4"></circle>
//           <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
//           <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
//         </svg>
//       ),
//       description: "Expert representation for divorce, child custody, adoption, and other family matters"
//     },
//     {
//       title: "Criminal Matters",
//       icon: (
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
//         </svg>
//       ),
//       description: "Skilled attorneys to protect your rights in criminal cases, from misdemeanors to serious felonies"
//     },
//     {
//       title: "Corporate Law",
//       icon: (
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
//           <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
//         </svg>
//       ),
//       description: "Business formation, contracts, compliance, and corporate governance solutions"
//     },
//     {
//       title: "Real Estate",
//       icon: (
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
//           <polyline points="9 22 9 12 15 12 15 22"></polyline>
//         </svg>
//       ),
//       description: "Guidance through property transactions, landlord-tenant disputes, and real estate litigation"
//     },
//     {
//       title: "Civil Law",
//       icon: (
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M12 19l7-7 3 3-7 7-3-3z"></path>
//           <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path>
//           <path d="M2 2l7.586 7.586"></path>
//           <circle cx="11" cy="11" r="2"></circle>
//         </svg>
//       ),
//       description: "Protection for your innovations through patents, trademarks, copyrights, and trade secrets"
//     },
//     {
//       title: "Personal Injury",
//       icon: (
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//           <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
//           <polyline points="22 4 12 14.01 9 11.01"></polyline>
//         </svg>
//       ),
//       description: "Advocacy for victims of accidents, medical malpractice, and negligence to secure compensation"
//     }
//   ];

//   return (
//     <div className="services-page">
//       {/* Hero Section */}
//       <section className="services-hero">
//         <motion.div
//           className="hero-content"
//           initial="hidden"
//           animate="visible"
//           variants={containerVariants}
//         >
//           <motion.h1 variants={itemVariants}>Our Legal Services</motion.h1>
//           <motion.p className="subtitle" variants={itemVariants}>
//             Comprehensive legal solutions tailored to your specific needs
//           </motion.p>
//         </motion.div>
//       </section>

//       {/* Services Grid Section */}
//       <section className="services-grid-section">
//         <div className="container">
//           <h2 className="section-title">Specialized Legal Expertise</h2>
//           <motion.div
//             className="services-grid"
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ staggerChildren: 0.2, delayChildren: 0.3 }}
//             viewport={{ once: true, amount: 0.3 }}
//           >
//             {services.map((service, index) => (
//               <motion.div
//                 key={index}
//                 className="service-card"
//                 whileInView={{ opacity: 1, y: 0 }}
//                 initial={{ opacity: 0, y: 30 }}
//                 transition={{ duration: 0.6, delay: index * 0.1 }}
//                 viewport={{ once: true }}
//                 whileHover={{ y: -10, transition: { duration: 0.3 } }}
//               >
//                 <div className="service-icon">
//                   {service.icon}
//                 </div>
//                 <h3>{service.title}</h3>
//                 <p>{service.description}</p>
//                 <Link to="/signup" className="service-link">Learn More</Link>
//               </motion.div>
//             ))}
//           </motion.div>
//         </div>
//       </section>

//       {/* Process Section */}
//       <section className="process-section">
//         <div className="container">
//           <h2 className="section-title">Our Process</h2>
//           <div className="process-steps">
//             <motion.div
//               className="process-step"
//               initial={{ opacity: 0, x: -30 }}
//               whileInView={{ opacity: 1, x: 0 }}
//               transition={{ duration: 0.6 }}
//               viewport={{ once: true }}
//             >
//               <div className="step-number">1</div>
//               <h3>Initial Consultation</h3>
//               <p>We begin with a thorough consultation to understand your specific legal needs and circumstances.</p>
//             </motion.div>

//             <motion.div
//               className="process-step"
//               initial={{ opacity: 0, y: 30 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.6, delay: 0.2 }}
//               viewport={{ once: true }}
//             >
//               <div className="step-number">2</div>
//               <h3>Attorney Matching</h3>
//               <p>Our system pairs you with attorneys who specialize in your case type and have relevant experience.</p>
//             </motion.div>

//             <motion.div
//               className="process-step"
//               initial={{ opacity: 0, x: 30 }}
//               whileInView={{ opacity: 1, x: 0 }}
//               transition={{ duration: 0.6, delay: 0.4 }}
//               viewport={{ once: true }}
//             >
//               <div className="step-number">3</div>
//               <h3>Case Resolution</h3>
//               <p>Your dedicated legal team works diligently to achieve the best possible outcome for your situation.</p>
//             </motion.div>
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="cta-section services-cta">
//         <motion.div
//           initial={{ opacity: 0 }}
//           whileInView={{ opacity: 1 }}
//           transition={{ duration: 0.8 }}
//           viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2>Ready for expert legal assistance?</h2>
//           <p>Our network of qualified attorneys is ready to help you navigate your legal challenges</p>
//           <motion.div
//             whileHover={{ scale: 1.05 }}
//             whileTap={{ scale: 0.98 }}
//           >
//             <Link to="/signup" className="btn btn-primary btn-large">Get Started Today</Link>
//           </motion.div>
//         </motion.div>
//       </section>
//     </div>
//   );
// }

// export default Services;

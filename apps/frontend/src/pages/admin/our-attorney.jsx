import React, { useState } from 'react';
import { FaLinkedinIn, FaTwitter, FaEnvelope } from 'react-icons/fa';
import { GavelIcon } from 'lucide-react';
import sarahImg from '../assets/images/sarah-johnson.jpg';
import Michael from '../assets/images/michael-chen.jpg';
import Amanda from '../assets/images/amanda.jpg';
import James from '../assets/images/james.jpg';
import Olivia from '../assets/images/olivia.jpg';
import Robert from '../assets/images/robert.jpg';
fetch('/api/our-attorney');

const isCurrentlyClockedIn = (attorney) => {
  if (!attorney.timeRecords || attorney.timeRecords.length === 0) return false;
  const latest = attorney.timeRecords[0]; // assume first is latest
  return latest.clockIn && !latest.clockOut;
};

const OurAttorneys = () => {
  const [activeFilter, setActiveFilter] = useState('all');

  const attorneys = [
    {
      id: 1,
      name: 'Sarah Johnson',
      image: sarahImg,
      title: 'Senior Partner',
      specialties: ['Family Law', 'Estate Planning'],
      experience: '15+ years',
      education: 'Harvard Law School, J.D.',
      bio: 'Sarah specializes in complex family law matters and estate planning. With over 15 years of experience, she brings compassion and strategic thinking to every case.',
      contact: {
        email: 'sjohnson@legalfirm.com',
        linkedin: 'sarahjohnson',
        twitter: 'sarahjlaw',
      },
      timeRecords: [
        {
          date: '2025-07-16',
          clockIn: '09:00',
          clockOut: null, // Online
          totalMinutes: 240,
        },
      ],
    },
    {
      id: 2,
      name: 'Michael Chen',
      image: Michael,
      title: 'Partner',
      specialties: ['Corporate Law', 'Mergers & Acquisitions'],
      experience: '12+ years',
      education: 'Yale Law School, J.D.',
      bio: "Michael's practice focuses on corporate transactions, mergers and acquisitions. He brings a sharp analytical mind and thorough approach to complex business matters.",
      contact: {
        email: 'mchen@legalfirm.com',
        linkedin: 'michaelchen',
        twitter: 'mchenlaw',
      },
      timeRecords: [
        {
          date: '2025-07-16',
          clockIn: '09:00',
          clockOut: null, // Online
          totalMinutes: 240,
        },
      ],
    },
    {
      id: 3,
      name: 'Amanda Rodriguez',
      image: Amanda,
      title: 'Associate',
      specialties: ['Intellectual Property', 'Technology Law'],
      experience: '8+ years',
      education: 'Stanford Law School, J.D.',
      bio: 'Amanda specializes in intellectual property and technology law. Her background in computer science gives her unique insight into tech-related legal challenges.',
      contact: {
        email: 'arodriguez@legalfirm.com',
        linkedin: 'amandarodriguez',
        twitter: 'arodriguezlaw',
      },
      timeRecords: [
        {
          date: '2025-07-16',
          clockIn: '09:00',
          clockOut: null, // Online
          totalMinutes: 240,
        },
      ],
    },
    {
      id: 4,
      name: 'James Wilson',
      image: James,
      title: 'Partner',
      specialties: ['Criminal Defense', 'Civil Litigation'],
      experience: '20+ years',
      education: 'Columbia Law School, J.D.',
      bio: 'James is a seasoned litigator with extensive courtroom experience. He has successfully defended clients in high-profile criminal cases and complex civil disputes.',
      contact: {
        email: 'jwilson@legalfirm.com',
        linkedin: 'jameswilson',
        twitter: 'jwilsonlaw',
      },
      timeRecords: [
        {
          date: '2025-07-15',
          clockIn: '08:30',
          clockOut: '17:00', // Offline
          totalMinutes: 510,
        },
      ],
    },
    {
      id: 5,
      name: 'Olivia Thompson',
      image: Olivia,
      title: 'Senior Associate',
      specialties: ['Employment Law', 'Discrimination Cases'],
      experience: '10+ years',
      education: 'University of Chicago Law School, J.D.',
      bio: 'Olivia focuses on employment law and workplace discrimination cases. She is passionate about fighting for employee rights and workplace fairness.',
      contact: {
        email: 'othompson@legalfirm.com',
        linkedin: 'oliviathompson',
        twitter: 'othompsonlaw',
      },
      timeRecords: [
        {
          date: '2025-07-15',
          clockIn: '09:00',
          clockOut: '17:30', // Offline
          totalMinutes: 510,
        },
      ],
    },
    {
      id: 6,
      name: 'Robert Patel',
      image: Robert,
      title: 'Associate',
      specialties: ['Immigration Law', 'International Business'],
      experience: '7+ years',
      education: 'Georgetown Law, J.D.',
      bio: 'Robert specializes in immigration law and international business matters. His multilingual skills and cultural awareness are valuable assets to his practice.',
      contact: {
        email: 'rpatel@legalfirm.com',
        linkedin: 'robertpatel',
        twitter: 'rpatellaw',
      },
      timeRecords: [
        {
          date: '2025-07-15',
          clockIn: '10:00',
          clockOut: '18:00', // Offline
          totalMinutes: 480,
        },
      ],
    },
  ];

  {
    console.log(attorney.name, isCurrentlyClockedIn(attorney));
  }

  // Get unique specialty areas for filter
  const allSpecialties = [
    ...new Set(attorneys.flatMap((attorney) => attorney.specialties)),
  ];

  const filteredAttorneys =
    activeFilter === 'all'
      ? attorneys
      : attorneys.filter((attorney) =>
          attorney.specialties.includes(activeFilter)
        );

  return (
    <div className="attorneys-page">
      <section className="attorneys-hero" aria-labelledby="page-title">
        <div className="attorneys-hero-content">
          <h1 id="page-title">Our Legal Team</h1>
          <p className="attorneys-subtitle">
            Experienced attorneys dedicated to excellence and client success
          </p>
        </div>
      </section>

      <main className="attorneys-container">
        <section className="section-intro" aria-labelledby="meet-attorneys">
          <div className="intro-icon">
            <GavelIcon size={28} aria-hidden="true" />
          </div>
          <h2 id="meet-attorneys">Meet Our Attorneys</h2>
          <p>
            Our diverse team of legal professionals brings decades of combined
            experience across a wide range of practice areas. Each attorney is
            committed to providing personalized representation and achieving the
            best possible outcomes for our clients.
          </p>
        </section>

        <section
          className="specialty-filters"
          aria-label="Filter attorneys by specialty"
        >
          <div className="filter-group">
            <button
              className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
              aria-pressed={activeFilter === 'all'}
            >
              All Practice Areas
            </button>
            {allSpecialties.map((specialty) => (
              <button
                key={specialty}
                className={`filter-btn ${activeFilter === specialty ? 'active' : ''}`}
                onClick={() => setActiveFilter(specialty)}
                aria-pressed={activeFilter === specialty}
              >
                {specialty}
              </button>
            ))}
          </div>
        </section>

        <section className="attorneys-grid" aria-label="Attorney profiles">
          {filteredAttorneys.map((attorney) => (
            <article
              className="attorney-card"
              key={attorney.id}
              aria-labelledby={`attorney-name-${attorney.id}`}
            >
              <div
                className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-2 
    ${
      isCurrentlyClockedIn(attorney)
        ? 'bg-green-100 text-green-600'
        : 'bg-red-100 text-red-600'
    }
  `}
              >
                {isCurrentlyClockedIn(attorney) ? 'Online' : 'Offline'}
              </div>

              <div className="attorney-image-container">
                <img
                  src={attorney.image}
                  alt={`Portrait of ${attorney.name}`}
                  className="attorney-image"
                  loading="lazy"
                />
                <div
                  className="attorney-social"
                  aria-label="Social media links"
                >
                  <a
                    href={`mailto:${attorney.contact.email}`}
                    aria-label={`Email ${attorney.name}`}
                  >
                    <FaEnvelope />
                  </a>
                  <a
                    href={`https://linkedin.com/in/${attorney.contact.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${attorney.name}'s LinkedIn profile`}
                  >
                    <FaLinkedinIn />
                  </a>
                  <a
                    href={`https://twitter.com/${attorney.contact.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${attorney.name}'s Twitter profile`}
                  >
                    <FaTwitter />
                  </a>
                </div>
              </div>
              <div className="attorney-info">
                <h3 id={`attorney-name-${attorney.id}`}>{attorney.name}</h3>
                <p className="attorney-title">{attorney.title}</p>
                <div className="attorney-specialties">
                  {attorney.specialties.map((specialty) => (
                    <span key={specialty} className="specialty-tag">
                      {specialty}
                    </span>
                  ))}
                </div>
                <dl className="attorney-details">
                  <dt>Experience:</dt>
                  <dd>{attorney.experience}</dd>
                  <dt>Education:</dt>
                  <dd>{attorney.education}</dd>
                </dl>
                <p className="attorney-bio">{attorney.bio}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="team-cta" aria-labelledby="cta-heading">
          <div className="cta-content">
            <h3 id="cta-heading">Need Legal Representation?</h3>
            <p>
              Our team is ready to help with your legal needs. Schedule a
              consultation today to discuss your case with one of our
              experienced attorneys.
            </p>
            <button
              className="btn btn-primary"
              aria-label="Contact us to schedule a consultation"
            >
              Contact Us
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default OurAttorneys;

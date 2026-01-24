import React from 'react';
import '../styles/dashboard.css';

const positions = [
  {
    title: 'Associate Attorney',
    location: 'Remote / New York, NY',
    description:
      'Work with clients on a variety of legal matters, draft documents, and represent clients in court.',
    link: '#',
  },
  {
    title: 'Legal Intern',
    location: 'Remote / San Francisco, CA',
    description:
      'Assist attorneys with research, case preparation, and client communications.',
    link: '#',
  },
  {
    title: 'Paralegal',
    location: 'Remote / Chicago, IL',
    description:
      'Support attorneys in document management, filings, and case organization.',
    link: '#',
  },
];

const CareersPage = () => (
  <div className="dashboard-page">
    <div className="dashboard-header">
      <h1>Careers at AdvocateUs</h1>
      <p>Join our team and make a difference in the legal world.</p>
    </div>
    <div className="dashboard-grid">
      <div className="dashboard-card">
        <h2>Open Positions</h2>
        {positions.map((job, idx) => (
          <div key={idx} style={{ marginBottom: '1.5rem' }}>
            <h3>{job.title}</h3>
            <p style={{ fontWeight: 'bold', margin: 0 }}>{job.location}</p>
            <p style={{ margin: '0.5rem 0' }}>{job.description}</p>
            <a href={job.link} className="btn btn-primary">
              Apply Now
            </a>
          </div>
        ))}
      </div>
      <div className="dashboard-card">
        <h2>Why Work With Us?</h2>
        <ul>
          <li>Collaborative and inclusive work environment</li>
          <li>Opportunities for professional growth</li>
          <li>Flexible remote work options</li>
          <li>Competitive compensation and benefits</li>
          <li>Commitment to diversity and work-life balance</li>
        </ul>
      </div>
    </div>
  </div>
);

export default CareersPage;

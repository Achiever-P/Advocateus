import React from 'react';
import '../styles/dashboard.css';

const team = [
  {
    name: 'Sarah Johnson',
    title: 'Senior Partner',
    specialty: 'Family Law',
    photo: 'https://randomuser.me/api/portraits/women/44.jpg',
    bio: 'Sarah has over 15 years of experience in family law, helping hundreds of families resolve complex legal matters.',
  },
  {
    name: 'Michael Chen',
    title: 'Managing Partner',
    specialty: 'Corporate Law',
    photo: 'https://randomuser.me/api/portraits/men/32.jpg',
    bio: 'Michael specializes in business and corporate law, with a focus on mergers, acquisitions, and compliance.',
  },
  {
    name: 'Priya Singh',
    title: 'Associate Attorney',
    specialty: 'Immigration Law',
    photo: 'https://randomuser.me/api/portraits/women/68.jpg',
    bio: 'Priya is passionate about helping clients navigate the complexities of immigration and citizenship.',
  },
  {
    name: 'David Lee',
    title: 'Litigation Specialist',
    specialty: 'Criminal Defense',
    photo: 'https://randomuser.me/api/portraits/men/65.jpg',
    bio: 'David has a strong track record in criminal defense, representing clients in high-profile cases.',
  },
];

const TeamPage = () => (
  <div className="dashboard-page">
    <div className="dashboard-header">
      <h1>Meet Our Team</h1>
      <p>Our experienced attorneys are dedicated to your success.</p>
    </div>
    <div className="dashboard-grid">
      {team.map((member, idx) => (
        <div
          className="dashboard-card"
          key={idx}
          style={{ alignItems: 'center', textAlign: 'center' }}
        >
          <img
            src={member.photo}
            alt={member.name}
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              objectFit: 'cover',
              marginBottom: '1rem',
            }}
          />
          <h3>{member.name}</h3>
          <p style={{ fontWeight: 'bold', margin: 0 }}>{member.title}</p>
          <p style={{ color: '#2B3856', margin: 0 }}>{member.specialty}</p>
          <p style={{ marginTop: '0.5rem' }}>{member.bio}</p>
        </div>
      ))}
    </div>
  </div>
);

export default TeamPage;

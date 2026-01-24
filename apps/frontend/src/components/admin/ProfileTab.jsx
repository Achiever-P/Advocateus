// src/components/ProfileTab.jsx
// src/components/ProfileTab.jsx
import {
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline';

const cardStyle = {
  maxWidth: '900px',
  margin: '40px auto',
  padding: '2.5rem 3.5rem',
  background: '#fff',
  borderRadius: '20px',
  boxShadow: '0 4px 24px rgba(0,0,0,0.09)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '2.5rem',
  width: '100%',
  boxSizing: 'border-box',
};
const avatarStyle = {
  width: 96,
  height: 96,
  borderRadius: '50%',
  objectFit: 'cover',
  border: '2px solid #e5e7eb',
  marginBottom: 10,
};
const nameStyle = {
  fontSize: '2rem',
  fontWeight: 700,
  textAlign: 'center',
  margin: 0,
};
const roleStyle = {
  fontSize: '1.1rem',
  color: '#6b7280',
  textTransform: 'capitalize',
  marginBottom: 8,
};
const infoBlockStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  fontSize: '1rem',
  color: '#374151',
  gap: 2,
  width: '100%',
};
const infoLabelStyle = {
  fontWeight: 600,
  marginRight: 4,
};
const sectionTitleStyle = {
  fontSize: '1.15rem',
  fontWeight: 600,
  marginBottom: 8,
};
const tagStyle = {
  background: '#e0e7ff',
  color: '#3730a3',
  fontSize: '0.85rem',
  fontWeight: 500,
  padding: '3px 12px',
  borderRadius: '999px',
  marginRight: 6,
  marginBottom: 6,
  display: 'inline-block',
};
const tagGreenStyle = {
  background: '#d1fae5',
  color: '#047857',
  fontSize: '0.85rem',
  fontWeight: 500,
  padding: '3px 12px',
  borderRadius: '999px',
  marginRight: 6,
  marginBottom: 6,
  display: 'inline-block',
};
const aboutStyle = {
  color: '#374151',
  fontSize: '1rem',
  margin: 0,
};
const contactBlockStyle = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  fontSize: '1rem',
  color: '#4b5563',
};
const contactRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};
const hrStyle = {
  width: '100%',
  border: 0,
  borderTop: '1px solid #e5e7eb',
  margin: '0',
};

export default function ProfileTab({ lawyer }) {
  return (
    <div style={cardStyle}>
      {/* Avatar, Name, Role, Bar Number, Experience */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <img
          src={
            lawyer.avatar ||
            'https://ui-avatars.com/api/?name=' +
              encodeURIComponent(lawyer.firstName + ' ' + lawyer.lastName) +
              '&background=1a365d&color=fff&size=128'
          }
          alt="Avatar"
          style={avatarStyle}
        />
        <h2 style={nameStyle}>
          {lawyer.firstName} {lawyer.lastName}
        </h2>
        <span style={roleStyle}>{lawyer.role}</span>
        <div style={infoBlockStyle}>
          <div>
            <span style={infoLabelStyle}>Bar Number:</span>{' '}
            {lawyer.barNumber || '—'}
          </div>
          <div>
            <span style={infoLabelStyle}>Experience:</span>{' '}
            {lawyer.yearsOfExperience ?? 0} years
          </div>
        </div>
      </div>

      <hr style={hrStyle} />

      {/* Practice Areas */}
      <div style={{ width: '100%' }}>
        <h3 style={sectionTitleStyle}>Practice Areas</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 0 }}>
          {lawyer.practiceAreas?.length ? (
            lawyer.practiceAreas.map((area, i) => (
              <span key={i} style={tagStyle}>
                {area}
              </span>
            ))
          ) : (
            <span style={{ color: '#9ca3af' }}>—</span>
          )}
        </div>
      </div>

      {/* Specialties */}
      <div style={{ width: '100%' }}>
        <h3 style={sectionTitleStyle}>Specialties</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 0 }}>
          {lawyer.specialties?.length ? (
            lawyer.specialties.map((s, i) => (
              <span key={i} style={tagGreenStyle}>
                {s}
              </span>
            ))
          ) : (
            <span style={{ color: '#9ca3af' }}>—</span>
          )}
        </div>
      </div>

      <hr style={hrStyle} />

      {/* About */}
      <div style={{ width: '100%' }}>
        <h3 style={sectionTitleStyle}>About</h3>
        <p style={aboutStyle}>{lawyer.bio || 'No bio provided.'}</p>
      </div>

      {/* Contact */}
      <div style={contactBlockStyle}>
        <div style={contactRowStyle}>
          <EnvelopeIcon style={{ width: 20, height: 20, color: '#6b7280' }} />
          <span>{lawyer.email}</span>
        </div>
        <div style={contactRowStyle}>
          <PhoneIcon style={{ width: 20, height: 20, color: '#6b7280' }} />
          <span>{lawyer.contact_phone || '—'}</span>
        </div>
        <div style={contactRowStyle}>
          <MapPinIcon style={{ width: 20, height: 20, color: '#6b7280' }} />
          <span>{lawyer.address || '—'}</span>
        </div>
      </div>
    </div>
  );
}

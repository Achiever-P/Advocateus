import {
  FaBuilding,
  FaCheckCircle,
  FaEnvelope,
  FaIdCard,
  FaMapMarkerAlt,
  FaPhone,
  FaStickyNote,
  FaUser,
  FaTags,
  FaFolder,
  FaHistory,
  FaComments,
  FaClock,
} from 'react-icons/fa';

import CommunicationLogs from './CommunicationLogs';
import ConsentHistory from './ConsentHistory';
import DocumentVault from './DocumentVault';
import TagManager from './TagManager';
import TimelineView from './TimelineView';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

import '../../../styles/pages/clientmanagement.css';

const ClientDetails = ({
  client,
  onEdit,
  onBack,
  tags,
  setTags,
  availableTags,
  documents,
  setDocuments,
  refreshClients,
}) => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  if (!client) return null;

  // Cookie helper
  function getCookie(name) {
    const cookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${name}=`));
    return cookie?.split('=')[1];
  }

  const handleSaveChanges = async () => {
    const token = localStorage.getItem('token');
    const csrfToken = getCookie('XSRF-TOKEN');

    setSaving(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_BASE_URL}/api/v1/clients/${client._id}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            // 'X-CSRF-Token': csrfToken,
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ tags, documents }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        console.error('Server error:', data);
        alert(`Failed to save changes. ${data.message || 'Unknown error'}`);
      } else {
        alert('Changes saved successfully!');
        await refreshClients(); // ✅ Refresh AFTER update
        navigate('/admin/clients'); // ✅ Updated to use admin route
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="main-content-area">
      <div className="client-details-container">
        {/* Header */}
        <div className="header-section">
          <h2 className="page-title">Client Details</h2>
          <div className="action-buttons">
            <button className="edit-btn" onClick={onEdit}>
              Edit
            </button>
            <button className="back-btn" onClick={onBack}>
              Back
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="client-info-grid">
          <div>
            <p className="info-item">
              <FaUser />
              <strong>Name:</strong> {client.name}
            </p>
            <p className="info-item">
              <FaEnvelope />
              <strong>Email:</strong> {client.email}
            </p>
            <p className="info-item">
              <FaPhone />
              <strong>Phone:</strong> {client.phone}
            </p>
            <p className={`info-item status-${client.status}`}>
              <FaCheckCircle />
              <strong>Status:</strong> {client.status}
            </p>
            <p className="info-item">
              <FaStickyNote />
              <strong>Notes:</strong> {client.notes || 'none'}
            </p>
          </div>
          <div>
            <p className="info-item">
              <FaBuilding />
              <strong>Company:</strong> {client.company || 'none'}
            </p>
            <p className="info-item">
              <FaIdCard />
              <strong>Type:</strong> {client.type}
            </p>
            <p className="info-item">
              <FaMapMarkerAlt />
              <strong>Address:</strong> {client.address || '-'}
            </p>
            <p className="info-item">
              <FaIdCard />
              <strong>PAN/Aadhar:</strong> {client.pan_or_aadhar || '-'}
            </p>
          </div>
        </div>

        {/* Main Sections */}
        <div className="details-section">
          {/* Left */}
          <div className="detail-card">
            <h3 className="section-title">
              <FaTags /> Tags
            </h3>
            <TagManager
              tags={tags}
              availableTags={availableTags}
              onAddTag={(tag) =>
                tag && !tags.includes(tag) && setTags([...tags, tag])
              }
              onRemoveTag={(tag) => setTags(tags.filter((t) => t !== tag))}
            />

            <div className="section-box">
              <h3 className="section-title">
                <FaHistory /> Consent History
              </h3>
              <ConsentHistory consents={client.consents || []} />
            </div>

            <div className="section-box">
              <h3 className="section-title">
                <FaComments /> Communication Logs
              </h3>
              <CommunicationLogs logs={client.communication_log || []} />
            </div>
          </div>

          {/* Right */}
          <div className="detail-card">
            <h3 className="section-title">
              <FaFolder /> Document Vault
            </h3>
            <DocumentVault
              documents={documents}
              setDocuments={setDocuments}
              selectedClient={client}
            />

            <div className="section-box">
              <h3 className="section-title">
                <FaClock /> Timeline
              </h3>
              <TimelineView timeline={client.timeline || []} />
            </div>
          </div>
        </div>

        {/* Save */}
        <div className="save-btn-container fixed-bottom">
          <button
            className="save-btn"
            onClick={handleSaveChanges}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientDetails;

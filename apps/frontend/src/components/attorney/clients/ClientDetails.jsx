import {
  FaBuilding,
  FaCalendarPlus,
  FaCheckCircle,
  FaClock,
  FaComments,
  FaEnvelope,
  FaFileInvoice,
  FaFolder,
  FaHistory,
  FaIdCard,
  FaMapMarkerAlt,
  FaPhone,
  FaStickyNote,
  FaTags,
  FaUser,
} from 'react-icons/fa';

import api from '../../../services/legal/axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../../styles/pages/clientmanagement.css';
import RcsChatRoom from '../shared/RcsChatRoom';
import CommunicationLogs from './CommunicationLogs';
import ConsentHistory from './ConsentHistory';
import DocumentVault from './DocumentVault';
import TagManager from './TagManager';
import TimelineView from './TimelineView';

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
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [clientUserId, setClientUserId] = useState(null);

  useEffect(() => {
    if (client) {
      console.log(
        'ATTORNEY: Viewing client',
        client._id,
        client.name,
        client.email,
        'userId:',
        client.userId
      );
    }
  }, [client]);

  // Function to find client's User ID by email
  const findClientUserId = async (clientEmail) => {
    try {
      console.log('🔍 Finding User ID for client email:', clientEmail);
      const response = await api.get(`/users?email=${clientEmail}&role=client`);

      if (response.data && response.data.length > 0) {
        const user = response.data[0];
        console.log('✅ Found client user:', user._id, user.email, user.role);
        return user._id;
      } else {
        console.log('❌ No client user found for email:', clientEmail);
        return null;
      }
    } catch (error) {
      console.error('❌ Error finding client user:', error);
      return null;
    }
  };

  // Handle chat button click
  const handleChatClick = async () => {
    if (!client.email) {
      alert('Client email not available');
      return;
    }

    // First, check if client already has userId field set
    if (client.userId && client.userId._id) {
      console.log('✅ Using existing userId from client:', client.userId._id);
      setClientUserId(client.userId._id);
      setIsChatOpen(true);
      return;
    }

    // Fallback: Find the client's User ID by email
    console.log('🔍 Client has no userId, looking up by email...');
    const userId = await findClientUserId(client.email);
    if (userId) {
      console.log(
        'Opening chat with client (userId):',
        userId,
        'client._id:',
        client._id
      );
      setClientUserId(userId);
      setIsChatOpen(true);
    } else {
      alert(
        'Could not find client user account. Please ensure the client has registered.'
      );
    }
  };

  if (!client) return null;

  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/clients/${client._id}`, {
        tags,
        documents,
      });

      alert('Changes saved successfully!');
      if (typeof refreshClients === 'function') {
        await refreshClients();
      }

      navigate('/attorney/clients');
    } catch (error) {
      console.error('Save failed:', error.response?.data || error.message);
      alert(
        `Failed to save changes: ${error.response?.data?.message || 'Unknown error'}`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style jsx>{`
        /* === Client Details Specific Styles === */
        .client-details-wrapper {
          min-height: 100vh;
          padding: 2rem 0;
          display: flex;
          justify-content: center;
          width: 100%;
          background: transparent;
        }

        .client-details-main {
          width: 90%;
          max-width: 1400px;
          margin: 0 auto;
          background: var(--light);
          border-radius: 0.75rem;
          box-shadow: var(--shadow-lg);
          overflow: hidden;
        }

        .client-details-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 2rem 2.5rem;
          background: linear-gradient(
            135deg,
            var(--primary-dark) 0%,
            var(--primary) 100%
          );
          color: var(--light);
          border-bottom: 4px solid var(--accent);
        }

        .client-details-title {
          font-size: 2rem;
          font-weight: 800;
          margin: 0;
          color: var(--light);
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .client-header-actions {
          display: flex;
          gap: 1rem;
        }

        /* Reusable Button Classes */
        .btn-base {
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          border: none;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: var(--transition);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          box-shadow: var(--shadow);
        }

        .btn-primary {
          background-color: var(--primary);
          color: var(--light);
        }

        .btn-primary:hover {
          background-color: var(--primary-light);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .btn-secondary {
          background-color: var(--secondary);
          color: var(--light);
        }

        .btn-secondary:hover {
          background-color: var(--secondary-light);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .btn-gray {
          background-color: var(--gray-medium);
          color: var(--text);
        }

        .btn-gray:hover {
          background-color: var(--text-lighter);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .client-basic-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
          gap: 3rem;
          padding: 2.5rem;
          background: linear-gradient(
            135deg,
            var(--light) 0%,
            var(--gray-light) 100%
          );
          border-bottom: 1px solid var(--gray-medium);
        }

        .client-info-column {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .client-info-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 0;
          font-size: 0.95rem;
          color: var(--text);
          border-bottom: 1px solid var(--gray-medium);
        }

        .client-info-row:last-child {
          border-bottom: none;
        }

        .client-info-icon {
          font-size: 1.1rem;
          color: var(--text-lighter);
          min-width: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .client-info-label {
          font-weight: 600;
          color: var(--text);
          min-width: 100px;
        }

        .client-info-value {
          color: var(--text-light);
          flex: 1;
        }

        /* Dynamic Status Badges */
        .client-status-active {
          background-color: #d1fae5;
          color: var(--success);
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .client-status-inactive {
          background-color: #fee2e2;
          color: var(--error);
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .client-status-pending {
          background-color: #fef3c7;
          color: var(--accent);
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .client-details-content {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
          gap: 2rem;
          padding: 2.5rem;
          background: var(--light);
        }

        .client-section-card {
          background: var(--light);
          border-radius: 0.75rem;
          border: 1px solid var(--gray-medium);
          box-shadow: var(--shadow);
          overflow: hidden;
          transition: var(--transition);
        }

        .client-section-card:hover {
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }

        .client-section-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.5rem 2rem;
          background: linear-gradient(
            135deg,
            var(--gray-light) 0%,
            var(--gray-medium) 100%
          );
          border-bottom: 2px solid var(--gray-medium);
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--dark);
          margin: 0;
        }

        .client-section-content {
          padding: 2rem;
        }

        .client-section-box {
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid var(--gray-light);
        }

        .client-section-box:first-child {
          margin-top: 0;
          padding-top: 0;
          border-top: none;
        }

        .client-action-buttons-container {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          padding: 2rem;
          background: linear-gradient(
            135deg,
            var(--light) 0%,
            var(--gray-light) 100%
          );
        }

        /* Specific Action Buttons */
        .btn-success {
          background: linear-gradient(135deg, var(--success) 0%, #047857 100%);
          color: var(--light);
        }

        .btn-success:hover {
          background: linear-gradient(135deg, #047857 0%, #065f46 100%);
        }

        .btn-info {
          background: linear-gradient(
            135deg,
            var(--primary) 0%,
            var(--primary-light) 100%
          );
          color: var(--light);
        }

        .btn-info:hover {
          background: linear-gradient(
            135deg,
            var(--primary-light) 0%,
            #1d4ed8 100%
          );
        }

        .btn-danger {
          background: linear-gradient(135deg, var(--error) 0%, #b91c1c 100%);
          color: var(--light);
        }

        .btn-danger:hover {
          background: linear-gradient(135deg, #b91c1c 0%, #991b1b 100%);
        }

        .client-chat-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .client-chat-modal {
          background: var(--light);
          border-radius: 1rem;
          width: 100%;
          max-width: 900px;
          max-height: 85vh;
          overflow: hidden;
          box-shadow: var(--shadow-lg);
          position: relative;
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from {
            transform: translateY(50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .client-chat-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: var(--error);
          color: var(--light);
          border: none;
          border-radius: 0.5rem;
          padding: 0.5rem 1rem;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.875rem;
          z-index: 1001;
          transition: var(--transition);
        }

        .client-chat-close:hover {
          background: #dc2626;
          transform: scale(1.05);
        }

        .client-save-container {
          display: flex;
          justify-content: flex-end;
          padding: 1.5rem 2.5rem;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
          margin-top: 1.5rem;
        }

        .client-save-btn {
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          border: none;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          background-color: #10b981;
          color: white;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }

        .client-save-btn:hover {
          background-color: #059669;
          transform: translateY(-1px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .client-save-btn:active {
          transform: translateY(0);
        }

        .client-save-btn:disabled {
          background-color: #9ca3af;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* === Responsive Design === */
        @media (max-width: 768px) {
          .client-details-main {
            width: 95%;
            margin: 1rem auto;
          }

          .client-details-header {
            flex-direction: column;
            gap: 1rem;
            text-align: center;
            padding: 1.5rem;
          }

          .client-details-title {
            font-size: 1.5rem;
          }

          .client-header-actions {
            width: 100%;
            justify-content: center;
          }

          .client-basic-info {
            grid-template-columns: 1fr;
            padding: 1.5rem;
            gap: 2rem;
          }

          .client-details-content {
            grid-template-columns: 1fr;
            padding: 1.5rem;
            gap: 1.5rem;
          }

          .client-action-buttons-container {
            flex-direction: column;
            padding: 1.5rem;
          }

          .btn-base {
            width: 100%;
            min-width: auto;
          }

          .client-save-container {
            padding: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .client-basic-info {
            grid-template-columns: 1fr;
          }

          .client-info-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
            padding: 1rem 0;
          }

          .client-info-label {
            min-width: auto;
          }

          .client-details-content {
            grid-template-columns: 1fr;
          }

          .client-section-header {
            padding: 1rem 1.5rem;
            font-size: 1.1rem;
          }

          .client-section-content {
            padding: 1.5rem;
          }
        }
      `}</style>

      <div className="client-details-wrapper">
        <div className="client-details-main">
          <div className="client-details-header">
            <h2 className="client-details-title">Client Details</h2>
            <div className="client-header-actions">
              <button className="btn-base btn-secondary" onClick={onEdit}>
                Edit Client
              </button>
              <button className="btn-base btn-gray" onClick={onBack}>
                Back to List
              </button>
            </div>
          </div>

          <div className="client-basic-info">
            <div className="client-info-column">
              <div className="client-info-row">
                <FaUser className="client-info-icon" />
                <span className="client-info-label">Name:</span>
                <span className="client-info-value">{client.name}</span>
              </div>
              <div className="client-info-row">
                <FaEnvelope className="client-info-icon" />
                <span className="client-info-label">Email:</span>
                <span className="client-info-value">{client.email}</span>
              </div>
              <div className="client-info-row">
                <FaPhone className="client-info-icon" />
                <span className="client-info-label">Phone:</span>
                <span className="client-info-value">{client.phone}</span>
              </div>
              <div className="client-info-row">
                <FaCheckCircle className="client-info-icon" />
                <span className="client-info-label">Status:</span>
                <span className={`client-status-${client.status}`}>
                  {client.status}
                </span>
              </div>
              <div className="client-info-row">
                <FaStickyNote className="client-info-icon" />
                <span className="client-info-label">Notes:</span>
                <span className="client-info-value">
                  {client.notes || 'No notes available'}
                </span>
              </div>
            </div>
            <div className="client-info-column">
              <div className="client-info-row">
                <FaBuilding className="client-info-icon" />
                <span className="client-info-label">Company:</span>
                <span className="client-info-value">
                  {client.company || 'Not specified'}
                </span>
              </div>
              <div className="client-info-row">
                <FaIdCard className="client-info-icon" />
                <span className="client-info-label">Type:</span>
                <span className="client-info-value">{client.type}</span>
              </div>
              <div className="client-info-row">
                <FaMapMarkerAlt className="client-info-icon" />
                <span className="client-info-label">Address:</span>
                <span className="client-info-value">
                  {client.address || 'Not provided'}
                </span>
              </div>
              <div className="client-info-row">
                <FaIdCard className="client-info-icon" />
                <span className="client-info-label">PAN/Aadhar:</span>
                <span className="client-info-value">
                  {client.pan_or_aadhar || 'Not provided'}
                </span>
              </div>
            </div>
          </div>

          <div className="client-details-content">
            <div className="client-section-card">
              <h3 className="client-section-header">
                <FaTags /> Tags & Categories
              </h3>
              <div className="client-section-content">
                <TagManager
                  tags={tags}
                  availableTags={availableTags}
                  onAddTag={(tag) =>
                    tag && !tags.includes(tag) && setTags([...tags, tag])
                  }
                  onRemoveTag={(tag) => setTags(tags.filter((t) => t !== tag))}
                />

                <div className="client-section-box">
                  <h4 className="client-section-header">
                    <FaHistory /> Consent History
                  </h4>
                  <ConsentHistory consents={client.consents || []} />
                </div>

                <div className="client-section-box">
                  <h4 className="client-section-header">
                    <FaComments /> Communication Logs
                  </h4>
                  <CommunicationLogs logs={client.communication_log || []} />
                </div>
              </div>
            </div>

            <div className="client-section-card">
              <h3 className="client-section-header">
                <FaFolder /> Document Management
              </h3>
              <div className="client-section-content">
                <DocumentVault
                  documents={documents}
                  setDocuments={setDocuments}
                  selectedClient={client}
                />

                <div className="client-section-box">
                  <h4 className="client-section-header">
                    <FaClock /> Activity Timeline
                  </h4>
                  <TimelineView timeline={client.timeline || []} />
                </div>
              </div>

              <div className="client-action-buttons-container">
                <button
                  className="btn-base btn-success"
                  onClick={() => alert('Book Appointment clicked!')}
                >
                  <FaCalendarPlus /> Book Appointment
                </button>
                <button
                  className="btn-base btn-info"
                  onClick={() => navigate('/admin/rcs-chat')}
                >
                  <FaComments /> Open Messages
                </button>

                <button
                  className="btn-base btn-danger"
                  onClick={() => alert('Send Invoice clicked!')}
                >
                  <FaFileInvoice /> Send Invoice
                </button>
              </div>
            </div>
          </div>

          {isChatOpen && clientUserId && (
            <div className="client-chat-overlay">
              <div className="client-chat-modal">
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="client-chat-close"
                >
                  Close Chat
                </button>
                <RcsChatRoom
                  participantId={clientUserId}
                  onClose={() => setIsChatOpen(false)}
                />
              </div>
            </div>
          )}

          <div className="client-save-container">
            <button
              className="client-save-btn"
              onClick={handleSaveChanges}
              disabled={saving}
            >
              {saving ? 'Saving Changes...' : 'Save All Changes'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientDetails;

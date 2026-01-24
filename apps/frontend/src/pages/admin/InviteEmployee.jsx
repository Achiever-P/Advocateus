import React, { useEffect, useRef, useState } from 'react';
import {
  FaCheck,
  FaEnvelope,
  FaTimes,
  FaUserPlus,
  FaClock,
} from 'react-icons/fa';
import api from '../../api/axios';
import './InviteEmployee.css';
// import "./invireEmpoyee.css";

const InviteEmployee = () => {
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [lawyers, setLawyers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [fetchingInvites, setFetchingInvites] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch lawyers
  useEffect(() => {
    const fetchLawyers = async () => {
      try {
        const res = await api.get('/v1/lawyers');
        setLawyers(res.data.lawyers || res.data || []);
      } catch {
        setError('Failed to fetch lawyers.');
      }
    };
    fetchLawyers();
  }, []);

  // Fetch pending invites
  useEffect(() => {
    const fetchInvites = async () => {
      setFetchingInvites(true);
      try {
        const res = await api.get('/v1/pending-invites');
        setPendingInvites(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingInvites(false);
      }
    };
    fetchInvites();
  }, [success]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    if (!selectedLawyer) {
      setError('Please select a lawyer.');
      return;
    }
    setLoading(true);
    try {
      const csrfRes = await api.get('/csrf-token');
      await api.post(
        '/v1/inviteemployee',
        { email: selectedLawyer.email, message },
        { headers: { 'X-CSRF-Token': csrfRes.data.csrfToken } }
      );
      setSuccess('Invitation sent successfully!');
      setSelectedLawyer(null);
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send invitation.');
    } finally {
      setLoading(false);
    }
  };

  const filteredLawyers = lawyers.filter((lawyer) => {
    const fullName =
      `${lawyer.firstName || lawyer.name || ''} ${lawyer.lastName || ''}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      (lawyer.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="container">
      {/* Invite Form */}
      <div className="card">
        <h2 className="heading">
          <FaUserPlus /> Invite Employee
        </h2>

        {success && <p className="success-msg">{success}</p>}
        {error && <p className="error-msg">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div ref={dropdownRef} style={{ marginBottom: '16px' }}>
            <label>Select Lawyer</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Type lawyer name or email..."
              className="input"
            />

            {showDropdown && searchTerm && (
              <ul className="dropdown">
                {filteredLawyers.length > 0 ? (
                  filteredLawyers.map((lawyer) => (
                    <li
                      key={lawyer._id || lawyer.id}
                      onClick={() => {
                        setSelectedLawyer(lawyer);
                        setSearchTerm(
                          `${lawyer.firstName || lawyer.name || ''} ${lawyer.lastName || ''}`
                        );
                        setShowDropdown(false);
                      }}
                    >
                      <span>
                        {lawyer.firstName || lawyer.name}{' '}
                        {lawyer.lastName || ''}
                      </span>
                      <span style={{ fontSize: '12px', color: '#6b7280' }}>
                        {lawyer.email}
                      </span>
                    </li>
                  ))
                ) : (
                  <li style={{ color: '#9ca3af' }}>No lawyers found</li>
                )}
              </ul>
            )}

            {selectedLawyer && (
              <div className="selected-lawyer">
                <FaCheck style={{ color: '#16a34a' }} />
                <span>
                  {selectedLawyer.firstName || selectedLawyer.name}{' '}
                  {selectedLawyer.lastName}
                </span>
                <button type="button" onClick={() => setSelectedLawyer(null)}>
                  <FaTimes />
                </button>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label>Custom Message (optional)</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="textarea"
              placeholder="Add a custom message..."
            />
          </div>

          <button
            type="submit"
            className="button"
            disabled={loading || !selectedLawyer}
          >
            {loading ? (
              'Sending...'
            ) : (
              <>
                <FaEnvelope /> Send Invitation
              </>
            )}
          </button>
        </form>
      </div>

      {/* Pending Invites */}
      <div className="card">
        <h3 className="heading">
          <FaClock style={{ color: '#f59e0b' }} /> Pending Invitations
        </h3>

        {fetchingInvites ? (
          <p style={{ color: '#6b7280' }}>Loading...</p>
        ) : pendingInvites.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>No pending invitations.</p>
        ) : (
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
          >
            {pendingInvites.map((invite, idx) => (
              <div key={idx} className="invite-item">
                <div>
                  <p style={{ fontWeight: '500', color: '#1f2937' }}>
                    {invite.lawyerId?.email || '-'}
                  </p>
                  <p style={{ fontSize: '12px', color: '#6b7280' }}>
                    {invite.lawyerId?.firstName || invite.lawyerId?.name || ''}{' '}
                    {invite.lawyerId?.lastName || ''}
                  </p>
                </div>
                <span
                  className={`status ${invite.status === 'Accepted' ? 'status-accepted' : 'status-pending'}`}
                >
                  {invite.status || 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InviteEmployee;

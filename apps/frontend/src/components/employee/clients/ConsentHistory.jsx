import React from 'react';
import PropTypes from 'prop-types';
import {
  FaHistory,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf,
  FaFileSignature,
} from 'react-icons/fa';
import { format } from 'date-fns';

const ConsentHistory = ({ consents }) => {
  const getStatusIcon = (action) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('approved')) {
      return <FaCheckCircle className="icon approved" size={14} />;
    } else if (actionLower.includes('revoked')) {
      return <FaTimesCircle className="icon revoked" size={14} />;
    } else if (actionLower.includes('pending')) {
      return <FaHourglassHalf className="icon pending" size={14} />;
    }
    return <FaFileSignature className="icon" size={14} />;
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'PPpp');
    } catch {
      return dateString; // Fallback if date formatting fails
    }
  };

  return (
    <div className="consent-history-container">
      <style jsx>{`
        .consent-history-container {
          background: #ffffff;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .consent-header {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
          color: #2d3748;
        }

        .consent-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin: 0 0 0 0.625rem;
        }

        .consent-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .consent-item {
          padding: 1rem 0;
          border-bottom: 1px solid #edf2f7;
          transition: all 0.2s ease;
        }

        .consent-item:hover {
          background-color: #f8fafc;
          transform: translateX(2px);
        }

        .consent-item:last-child {
          border-bottom: none;
        }

        .consent-date {
          display: flex;
          align-items: center;
          color: #4a5568;
          margin-bottom: 0.5rem;
          font-weight: 500;
          font-size: 0.875rem;
        }

        .consent-action {
          display: flex;
          align-items: center;
          color: #4a5568;
          line-height: 1.5;
          padding-left: 1.5rem;
          font-size: 0.875rem;
        }

        .no-consents {
          color: #a0aec0;
          font-style: italic;
          padding: 0.5rem 0;
          text-align: center;
          font-size: 0.875rem;
        }

        .icon {
          margin-right: 0.375rem;
          min-width: 14px;
        }

        .approved {
          color: #38a169;
        }

        .revoked {
          color: #e53e3e;
        }

        .pending {
          color: #d69e2e;
        }

        @media (max-width: 640px) {
          .consent-history-container {
            padding: 1rem;
          }

          .consent-action {
            padding-left: 0;
          }

          .consent-title {
            font-size: 1rem;
          }
        }
      `}</style>

      <div className="consent-header">
        <FaHistory className="icon" size={18} />
        <h3 className="consent-title">Consent History</h3>
      </div>

      <ul className="consent-list">
        {consents && consents.length > 0 ? (
          consents.map((consent, idx) => (
            <li key={idx} className="consent-item">
              <div className="consent-date">
                <FaCalendarAlt className="icon" size={14} />
                {formatDate(consent.date)}
              </div>
              <div className="consent-action">
                {getStatusIcon(consent.action)}
                {consent.action}
              </div>
            </li>
          ))
        ) : (
          <li className="no-consents">No consent history available</li>
        )}
      </ul>
    </div>
  );
};

ConsentHistory.propTypes = {
  consents: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)])
        .isRequired,
      action: PropTypes.string.isRequired,
      details: PropTypes.string,
    })
  ).isRequired,
};

ConsentHistory.defaultProps = {
  consents: [],
};

export default ConsentHistory;

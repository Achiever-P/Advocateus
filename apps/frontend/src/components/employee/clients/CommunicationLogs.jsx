import React from 'react';
import PropTypes from 'prop-types';
import { FaComments, FaCalendarAlt, FaUser } from 'react-icons/fa';

const CommunicationLogs = ({ logs }) => {
  return (
    <div className="communication-logs-container">
      <style jsx>{`
        .communication-logs-container {
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          padding: 20px;
          margin-bottom: 24px;
        }

        .logs-header {
          display: flex;
          align-items: center;
          margin-bottom: 16px;
          color: #2d3748;
        }

        .logs-header h3 {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 0 10px;
        }

        .logs-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .log-item {
          padding: 16px 0;
          border-bottom: 1px solid #edf2f7;
          transition: background-color 0.2s ease;
        }

        .log-item:hover {
          background-color: #f8fafc;
        }

        .log-item:last-child {
          border-bottom: none;
        }

        .log-meta {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .log-date {
          display: flex;
          align-items: center;
          color: #4a5568;
          margin-right: 16px;
        }

        .log-author {
          display: flex;
          align-items: center;
          color: #4a5568;
        }

        .log-message {
          color: #4a5568;
          line-height: 1.5;
          padding-left: 24px;
        }

        .no-logs {
          color: #a0aec0;
          font-style: italic;
          padding: 8px 0;
          text-align: center;
        }

        .icon {
          margin-right: 6px;
          color: #718096;
        }

        @media (max-width: 640px) {
          .communication-logs-container {
            padding: 16px;
          }

          .log-meta {
            flex-direction: column;
            align-items: flex-start;
          }

          .log-date {
            margin-bottom: 4px;
          }
        }
      `}</style>

      <div className="logs-header">
        <FaComments className="icon" size={18} />
        <h3>Communication Logs</h3>
      </div>

      <ul className="logs-list">
        {logs && logs.length > 0 ? (
          logs.map((log, idx) => (
            <li key={idx} className="log-item">
              <div className="log-meta">
                <span className="log-date">
                  <FaCalendarAlt className="icon" size={14} />
                  {log.date}
                </span>
                {log.author && (
                  <span className="log-author">
                    <FaUser className="icon" size={14} />
                    {log.author}
                  </span>
                )}
              </div>
              <div className="log-message">{log.message}</div>
            </li>
          ))
        ) : (
          <li className="no-logs">No communication logs available</li>
        )}
      </ul>
    </div>
  );
};

CommunicationLogs.propTypes = {
  logs: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      message: PropTypes.string.isRequired,
      author: PropTypes.string,
    })
  ),
};

CommunicationLogs.defaultProps = {
  logs: [],
};

export default CommunicationLogs;

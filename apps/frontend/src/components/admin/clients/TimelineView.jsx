import React from 'react';
import PropTypes from 'prop-types';
import { FaHistory, FaCalendarDay, FaChevronRight } from 'react-icons/fa';
import { format } from 'date-fns';

const TimelineView = ({ timeline = [] }) => {
  const formatTimelineDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy - h:mm a');
    } catch {
      return dateString; // Fallback if date parsing fails
    }
  };

  return (
    <div className="timeline-container">
      <style jsx>{`
        .timeline-container {
          background: #ffffff;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .timeline-header {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
          color: #2d3748;
        }

        .timeline-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin: 0 0 0 0.625rem;
        }

        .timeline-list {
          list-style: none;
          padding: 0;
          margin: 0;
          position: relative;
        }

        .timeline-list:before {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0.625rem;
          width: 2px;
          background: #e2e8f0;
        }

        .timeline-item {
          position: relative;
          padding-left: 2rem;
          margin-bottom: 1.5rem;
        }

        .timeline-item:last-child {
          margin-bottom: 0;
        }

        .timeline-item:before {
          content: '';
          position: absolute;
          left: 0.375rem;
          top: 0.25rem;
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 50%;
          background: #4299e1;
          z-index: 1;
        }

        .timeline-date {
          display: flex;
          align-items: center;
          color: #4a5568;
          font-weight: 500;
          font-size: 0.875rem;
          margin-bottom: 0.25rem;
        }

        .timeline-event {
          display: flex;
          color: #4a5568;
          line-height: 1.5;
          font-size: 0.875rem;
        }

        .timeline-icon {
          margin-right: 0.5rem;
          color: #718096;
        }

        .event-icon {
          margin-right: 0.5rem;
          color: #4299e1;
        }

        .no-events {
          color: #a0aec0;
          font-style: italic;
          padding: 0.5rem 0;
          text-align: center;
          font-size: 0.875rem;
        }

        @media (max-width: 640px) {
          .timeline-container {
            padding: 1rem;
          }

          .timeline-item {
            padding-left: 1.5rem;
          }

          .timeline-list:before {
            left: 0.5rem;
          }

          .timeline-item:before {
            left: 0.25rem;
          }
        }
      `}</style>

      <div className="timeline-header">
        <FaHistory className="timeline-icon" size={18} />
        <h3 className="timeline-title">Timeline</h3>
      </div>

      <ul className="timeline-list">
        {timeline.length > 0 ? (
          timeline.map((item, idx) => (
            <li key={idx} className="timeline-item">
              <div className="timeline-date">
                <FaCalendarDay className="icon" size={14} />
                {formatTimelineDate(item.date)}
              </div>
              <div className="timeline-event">
                <FaChevronRight className="event-icon" size={12} />
                {item.event}
              </div>
            </li>
          ))
        ) : (
          <li className="no-events">No timeline events available</li>
        )}
      </ul>
    </div>
  );
};

TimelineView.propTypes = {
  timeline: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)])
        .isRequired,
      event: PropTypes.string.isRequired,
      details: PropTypes.string,
    })
  ),
};

TimelineView.defaultProps = {
  timeline: [],
};

export default TimelineView;

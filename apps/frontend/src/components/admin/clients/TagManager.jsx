import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { FaTag, FaTimes, FaPlus } from 'react-icons/fa';

const TagManager = ({
  tags = [],
  availableTags = [],
  onAddTag,
  onRemoveTag,
}) => {
  const [selectedTag, setSelectedTag] = useState('');

  const handleAddTag = (tag) => {
    if (tag && tag !== 'none') {
      onAddTag(tag);
      setSelectedTag('');
    }
  };

  return (
    <div className="tag-manager-container">
      <style jsx>{`
        .tag-manager-container {
          background: #ffffff;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .tag-header {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
          color: #2d3748;
        }

        .tag-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin: 0 0 0 0.625rem;
        }

        .tag-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 1rem;
          min-height: 2.5rem;
        }

        .tag-item {
          display: inline-flex;
          align-items: center;
          background-color: #ebf8ff;
          color: #2b6cb0;
          border-radius: 9999px;
          padding: 0.375rem 0.75rem;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .tag-remove {
          margin-left: 0.375rem;
          color: #e53e3e;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
        }

        .no-tags {
          color: #a0aec0;
          font-style: italic;
          font-size: 0.875rem;
        }

        .tag-controls {
          display: flex;
          gap: 0.5rem;
        }

        .tag-select {
          flex: 1;
          border: 1px solid #e2e8f0;
          border-radius: 0.375rem;
          padding: 0.5rem;
          font-size: 0.875rem;
        }

        .tag-add-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #4299e1;
          color: white;
          border: none;
          border-radius: 0.375rem;
          padding: 0 1rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .tag-add-btn:hover {
          background-color: #3182ce;
        }

        .tag-add-btn:disabled {
          background-color: #a0aec0;
          cursor: not-allowed;
        }
      `}</style>

      <div className="tag-header">
        <FaTag className="icon" />
        <h3 className="tag-title">Tags</h3>
      </div>

      <div className="tag-list">
        {tags.length > 0 ? (
          tags.map((tag, idx) => (
            <span key={idx} className="tag-item">
              {tag}
              <button
                onClick={() => onRemoveTag(tag)}
                className="tag-remove"
                aria-label={`Remove ${tag} tag`}
              >
                <FaTimes size={12} />
              </button>
            </span>
          ))
        ) : (
          <span className="no-tags">No tags assigned</span>
        )}
      </div>

      <div className="tag-controls">
        <select
          value={selectedTag}
          onChange={(e) => setSelectedTag(e.target.value)}
          className="tag-select"
        >
          <option value="none">Add tag...</option>
          {availableTags
            .filter((tag) => !tags.includes(tag))
            .map((tag, idx) => (
              <option key={idx} value={tag}>
                {tag}
              </option>
            ))}
        </select>

        <button
          onClick={() => handleAddTag(selectedTag)}
          disabled={!selectedTag || selectedTag === 'none'}
          className="tag-add-btn"
        >
          <FaPlus size={14} />
        </button>
      </div>
    </div>
  );
};

TagManager.propTypes = {
  tags: PropTypes.arrayOf(PropTypes.string),
  availableTags: PropTypes.arrayOf(PropTypes.string),
  onAddTag: PropTypes.func.isRequired,
  onRemoveTag: PropTypes.func.isRequired,
};

TagManager.defaultProps = {
  tags: [],
  availableTags: [],
};

export default TagManager;

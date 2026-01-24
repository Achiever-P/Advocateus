import React from 'react';

const ClientForm = ({
  formData,
  onChange,
  onSubmit,
  onCancel,
  isEdit,
  loading,
  tags,
  setTags,
  documents,
  setDocuments,
  availableTags,
}) => {
  const handleTagAdd = (e) => {
    const value = e.target.value;
    if (!tags.includes(value)) {
      setTags([...tags, value]);
    }
  };

  const handleTagRemove = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fakeURL = URL.createObjectURL(file);
    setDocuments([...documents, { name: file.name, url: fakeURL }]);
  };

  return (
    <>
      <style jsx>{`
        /* === Client Form Wrapper === */
        .client-form-wrapper {
          width: 100%;
          background: transparent;
          padding: 2rem 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .client-form-container {
          width: 100%;
          max-width: 800px;
          background: #ffffff;
          border-radius: 1rem;
          box-shadow:
            0 20px 25px -5px rgba(0, 0, 0, 0.1),
            0 10px 10px -5px rgba(0, 0, 0, 0.04);
          padding: 3rem 2.5rem;
          position: relative;
          overflow: hidden;
        }

        .client-form-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #06b6d4, #10b981);
        }

        .client-form-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }

        .client-form-title {
          font-size: 2rem;
          font-weight: 800;
          color: #1e293b;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #1e293b 0%, #475569 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .client-form-subtitle {
          font-size: 1rem;
          color: #64748b;
          margin: 0;
          font-weight: 500;
        }

        .client-form {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
        }

        .client-form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .client-form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .client-form-label {
          font-weight: 700;
          color: #1e293b;
          font-size: 0.95rem;
          margin-bottom: 0.25rem;
          text-transform: capitalize;
          letter-spacing: 0.025em;
        }

        .client-form-input {
          font-weight: 500;
          font-size: 1rem;
          padding: 0.875rem 1.125rem;
          border-radius: 0.75rem;
          border: 2px solid #e2e8f0;
          background: #f8fafc;
          transition: all 0.3s ease;
          color: #1e293b;
        }

        .client-form-input:focus {
          outline: none;
          border-color: #3b82f6;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
          transform: translateY(-1px);
        }

        .client-form-input:hover {
          border-color: #cbd5e1;
          background: #ffffff;
        }

        .client-form-select {
          font-weight: 600;
          font-size: 1rem;
          padding: 0.875rem 1.125rem;
          border-radius: 0.75rem;
          border: 2px solid #e2e8f0;
          background: #f8fafc;
          transition: all 0.3s ease;
          color: #1e293b;
          cursor: pointer;
        }

        .client-form-select:focus {
          outline: none;
          border-color: #3b82f6;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }

        .client-form-select:hover {
          border-color: #cbd5e1;
          background: #ffffff;
        }

        .client-form-textarea {
          font-weight: 500;
          font-size: 1rem;
          padding: 0.875rem 1.125rem;
          border-radius: 0.75rem;
          border: 2px solid #e2e8f0;
          background: #f8fafc;
          transition: all 0.3s ease;
          color: #1e293b;
          resize: vertical;
          min-height: 100px;
        }

        .client-form-textarea:focus {
          outline: none;
          border-color: #3b82f6;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }

        /* === Tags Section === */
        .client-tags-section {
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          padding: 1.5rem;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
        }

        .client-tags-header {
          font-weight: 700;
          color: #1e293b;
          font-size: 1.1rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .client-tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          align-items: center;
          margin-bottom: 1rem;
          min-height: 2.5rem;
        }

        .client-tag-chip {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          font-weight: 600;
          font-size: 0.875rem;
          padding: 0.5rem 1rem;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 2px 4px rgba(59, 130, 246, 0.2);
          animation: tagSlideIn 0.3s ease;
        }

        @keyframes tagSlideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .client-tag-remove {
          cursor: pointer;
          font-size: 1.1rem;
          font-weight: 700;
          padding: 0.125rem 0.25rem;
          border-radius: 50%;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 1.25rem;
          height: 1.25rem;
        }

        .client-tag-remove:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.1);
        }

        .client-tag-select {
          font-weight: 600;
          font-size: 0.9rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          border: 2px solid #cbd5e1;
          background: #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
          min-width: 120px;
        }

        .client-tag-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        /* === Documents Section === */
        .client-documents-section {
          background: linear-gradient(135deg, #fef7f0 0%, #fed7aa 100%);
          padding: 1.5rem;
          border-radius: 0.75rem;
          border: 1px solid #fed7aa;
        }

        .client-documents-header {
          font-weight: 700;
          color: #1e293b;
          font-size: 1.1rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .client-file-input {
          font-weight: 600;
          font-size: 0.95rem;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          border: 2px solid #fed7aa;
          background: #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
        }

        .client-file-input:hover {
          border-color: #f97316;
          transform: translateY(-1px);
        }

        .client-file-input::file-selector-button {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-weight: 600;
          margin-right: 1rem;
          cursor: pointer;
        }

        .client-documents-list {
          margin: 1rem 0 0 0;
          padding: 0;
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .client-document-item {
          background: rgba(255, 255, 255, 0.8);
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          font-weight: 600;
          color: #1e293b;
          border: 1px solid rgba(249, 115, 22, 0.2);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .client-document-item::before {
          content: '📄';
          font-size: 1.1rem;
        }

        /* === Form Actions === */
        .client-form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2.5rem;
          padding-top: 2rem;
          border-top: 2px solid #f1f5f9;
        }

        .client-form-btn {
          font-weight: 700;
          font-size: 1rem;
          padding: 0.875rem 2rem;
          border-radius: 0.75rem;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          position: relative;
          overflow: hidden;
          min-width: 120px;
        }

        .client-form-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
          );
          transition: left 0.6s;
        }

        .client-form-btn:hover::before {
          left: 100%;
        }

        .client-btn-secondary {
          background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
          color: #374151;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .client-btn-secondary:hover {
          background: linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%);
          transform: translateY(-2px);
          box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.2);
        }

        .client-btn-primary {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: #ffffff;
          box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
        }

        .client-btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
          transform: translateY(-2px);
          box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.4);
        }

        .client-btn-primary:disabled {
          background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* === Loading State === */
        .client-form-loading {
          position: relative;
        }

        .client-form-loading::after {
          content: '';
          position: absolute;
          top: 50%;
          right: 1rem;
          transform: translateY(-50%);
          width: 1rem;
          height: 1rem;
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: translateY(-50%) rotate(360deg);
          }
        }

        /* === Responsive Design === */
        @media (max-width: 768px) {
          .client-form-wrapper {
            padding: 1rem;
          }

          .client-form-container {
            padding: 2rem 1.5rem;
          }

          .client-form-title {
            font-size: 1.75rem;
          }

          .client-form-grid {
            grid-template-columns: 1fr;
          }

          .client-form-actions {
            flex-direction: column-reverse;
            align-items: stretch;
          }

          .client-form-btn {
            width: 100%;
            justify-content: center;
          }

          .client-tags-container {
            flex-direction: column;
            align-items: stretch;
            gap: 0.5rem;
          }

          .client-tag-chip {
            justify-content: space-between;
          }
        }

        @media (max-width: 480px) {
          .client-form-container {
            padding: 1.5rem 1rem;
          }

          .client-form-title {
            font-size: 1.5rem;
          }

          .client-form-input,
          .client-form-select,
          .client-form-textarea {
            padding: 0.75rem 1rem;
            font-size: 0.95rem;
          }

          .client-tags-section,
          .client-documents-section {
            padding: 1rem;
          }

          .client-form-btn {
            padding: 0.75rem 1.5rem;
            font-size: 0.9rem;
          }
        }

        /* === Focus States and Accessibility === */
        .client-form-input:focus,
        .client-form-select:focus,
        .client-form-textarea:focus,
        .client-tag-select:focus,
        .client-file-input:focus {
          outline: 2px solid #3b82f6;
          outline-offset: 2px;
        }

        /* === Animation for form appearance === */
        .client-form-container {
          animation: slideUp 0.4s ease-out;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="client-form-wrapper">
        <div className="client-form-container">
          <div className="client-form-header">
            <h2 className="client-form-title">
              {isEdit ? 'Edit Client' : 'Add New Client'}
            </h2>
            <p className="client-form-subtitle">
              {isEdit
                ? 'Update client information and details'
                : 'Fill in the details to create a new client profile'}
            </p>
          </div>

          <form onSubmit={onSubmit} className="client-form">
            <div className="client-form-grid">
              {['name', 'email', 'phone', 'company'].map((field) => (
                <div key={field} className="client-form-group">
                  <label className="client-form-label">
                    {field.replace(/_/g, ' ')}
                    {['name', 'email'].includes(field) && (
                      <span style={{ color: '#ef4444' }}> *</span>
                    )}
                  </label>
                  <input
                    type={field === 'email' ? 'email' : 'text'}
                    name={field}
                    value={formData[field]}
                    onChange={onChange}
                    required={['name', 'email'].includes(field)}
                    className="client-form-input"
                    placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                  />
                </div>
              ))}
            </div>

            <div className="client-form-grid">
              <div className="client-form-group">
                <label className="client-form-label">Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={onChange}
                  className="client-form-textarea"
                  placeholder="Enter full address"
                  rows="3"
                />
              </div>
              <div className="client-form-group">
                <label className="client-form-label">PAN/Aadhar</label>
                <input
                  type="text"
                  name="pan_or_aadhar"
                  value={formData.pan_or_aadhar}
                  onChange={onChange}
                  className="client-form-input"
                  placeholder="Enter PAN or Aadhar number"
                />
              </div>
            </div>

            <div className="client-form-grid">
              <div className="client-form-group">
                <label className="client-form-label">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={onChange}
                  className="client-form-select"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="client-form-group">
                <label className="client-form-label">Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={onChange}
                  className="client-form-select"
                >
                  <option value="individual">Individual</option>
                  <option value="organization">Organization</option>
                </select>
              </div>
            </div>

            <div className="client-form-group">
              <label className="client-form-label">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={onChange}
                className="client-form-textarea"
                placeholder="Add any additional notes about the client"
                rows="4"
              />
            </div>

            <div className="client-tags-section">
              <div className="client-tags-header">🏷️ Tags & Categories</div>
              <div className="client-tags-container">
                {tags.map((tag) => (
                  <span className="client-tag-chip" key={tag}>
                    {tag}
                    <span
                      onClick={() => handleTagRemove(tag)}
                      className="client-tag-remove"
                      title="Remove tag"
                    >
                      ×
                    </span>
                  </span>
                ))}
                <select
                  onChange={handleTagAdd}
                  defaultValue=""
                  className="client-tag-select"
                >
                  <option value="" disabled>
                    Add Tag
                  </option>
                  {availableTags
                    .filter((tag) => !tags.includes(tag))
                    .map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="client-documents-section">
              <div className="client-documents-header">📁 Upload Documents</div>
              <input
                type="file"
                onChange={handleFileChange}
                className="client-file-input"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
              />
              {documents.length > 0 && (
                <ul className="client-documents-list">
                  {documents.map((doc, index) => (
                    <li key={index} className="client-document-item">
                      {doc.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="client-form-actions">
              <button
                type="button"
                className="client-form-btn client-btn-secondary"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`client-form-btn client-btn-primary ${loading ? 'client-form-loading' : ''}`}
                disabled={loading}
              >
                {loading
                  ? 'Processing...'
                  : isEdit
                    ? 'Update Client'
                    : 'Create Client'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ClientForm;

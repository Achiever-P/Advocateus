// --- components/clients/ClientForm.js ---
import React from 'react';
import PropTypes from 'prop-types';

const ClientForm = ({
  formData,
  onChange,
  onSubmit,
  loading,
  error,
  onCancel,
  isEdit,
}) => (
  <div className="client-form-container">
    <style jsx>{`
      .client-form-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 1rem;
      }

      .client-form-container h2 {
        margin-bottom: 0;
      }

      .form-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .error-message {
        background-color: #fef2f2;
        color: #dc2626;
        padding: 0.75rem 1rem;
        border-radius: 0.375rem;
        margin-bottom: 1.5rem;
        border-left: 4px solid #dc2626;
      }

      form {
        background: white;
        border-radius: 0.5rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        padding: 1.5rem;
      }

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: #374151;
      }

      input,
      select,
      textarea {
        width: 100%;
        padding: 0.5rem 1rem;
        border: 1px solid #d1d5db;
        border-radius: 0.375rem;
        font-size: 1rem;
        transition: border-color 0.2s;
      }

      input:focus,
      select:focus,
      textarea:focus {
        outline: none;
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      input[type='text'],
      input[type='email'],
      input[type='tel'] {
        height: 2.5rem;
      }

      textarea {
        min-height: 100px;
        resize: vertical;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid #e5e7eb;
      }

      .cancel-btn {
        background-color: #e5e7eb;
        color: #374151;
        padding: 0.5rem 1rem;
        border-radius: 0.375rem;
        font-weight: 500;
        transition: background-color 0.2s;
      }

      .cancel-btn:hover {
        background-color: #d1d5db;
      }

      .submit-btn {
        background-color: #3b82f6;
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 0.375rem;
        font-weight: 500;
        transition: background-color 0.2s;
      }

      .submit-btn:hover:not(:disabled) {
        background-color: #2563eb;
      }

      .submit-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .required-field::after {
        content: ' *';
        color: #dc2626;
      }

      @media (max-width: 768px) {
        .client-form-container {
          padding: 0.5rem;
        }

        .form-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 1rem;
        }

        .form-actions {
          flex-direction: column-reverse;
        }

        .cancel-btn,
        .submit-btn {
          width: 100%;
        }
      }
    `}</style>

    <div className="form-header">
      <h2>{isEdit ? 'Edit Client' : 'Add New Client'}</h2>
      <button onClick={onCancel} className="cancel-btn">
        Back to List
      </button>
    </div>

    {error && <div className="error-message">{error}</div>}

    <form onSubmit={onSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className="required-field">
            Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={onChange}
          />
        </div>

        <div>
          <label htmlFor="email" className="required-field">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={onChange}
          />
        </div>

        <div>
          <label htmlFor="phone">Phone</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={onChange}
          />
        </div>

        <div>
          <label htmlFor="company">Company</label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={onChange}
          />
        </div>

        <div>
          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={onChange}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div>
          <label htmlFor="type">Type</label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={onChange}
          >
            <option value="individual">Individual</option>
            <option value="business">Business</option>
            <option value="non-profit">Non-Profit</option>
            <option value="government">Government</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows="4"
            value={formData.notes}
            onChange={onChange}
          ></textarea>
        </div>

        <div>
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            rows="3"
            value={formData.address || ''}
            onChange={onChange}
            placeholder="Enter address"
          ></textarea>
        </div>

        <div>
          <label htmlFor="pan_or_aadhar">PAN/Aadhar</label>
          <input
            type="text"
            id="pan_or_aadhar"
            name="pan_or_aadhar"
            value={formData.pan_or_aadhar || ''}
            onChange={onChange}
            placeholder="Enter PAN or Aadhar number"
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="button" onClick={onCancel} className="cancel-btn">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? (
            <>
              <span className="spinner"></span> Saving...
            </>
          ) : (
            'Save Client'
          )}
        </button>
      </div>
    </form>
  </div>
);

ClientForm.propTypes = {
  formData: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onCancel: PropTypes.func.isRequired,
  isEdit: PropTypes.bool,
};

export default ClientForm;

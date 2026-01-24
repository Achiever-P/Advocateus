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
    <form onSubmit={onSubmit} className="client-management-form">
      {[
        'name',
        'email',
        'phone',
        'company',
        'address',
        'pan_or_aadhar',
        'notes',
      ].map((field) => (
        <div key={field}>
          <label>{field.replace(/_/g, ' ')}</label>
          <input
            type={field === 'email' ? 'email' : 'text'}
            name={field}
            value={formData[field]}
            onChange={onChange}
            required={['name', 'email'].includes(field)}
          />
        </div>
      ))}

      <label>Status</label>
      <select name="status" value={formData.status} onChange={onChange}>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="inactive">Inactive</option>
      </select>

      <label>Type</label>
      <select name="type" value={formData.type} onChange={onChange}>
        <option value="individual">Individual</option>
        <option value="organization">Organization</option>
      </select>

      <label>Tags</label>
      <div className="tag-container">
        {tags.map((tag) => (
          <span className="tag-chip" key={tag}>
            {tag} <span onClick={() => handleTagRemove(tag)}>×</span>
          </span>
        ))}
        <select onChange={handleTagAdd} defaultValue="">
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

      <label>Upload Documents</label>
      <input type="file" onChange={handleFileChange} />
      <ul>
        {documents.map((doc) => (
          <li key={doc.name}>{doc.name}</li>
        ))}
      </ul>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {isEdit ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;

import React from 'react';
import PropTypes from 'prop-types';

const API_BASE = process.env.REACT_APP_API_BASE_URL;

const DocumentVault = ({ documents = [], setDocuments, selectedClient }) => {
  if (!selectedClient || !selectedClient._id) return null;

  const handleUploadDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'text/plain',
    ];

    if (!validTypes.includes(file.type)) {
      alert('Invalid file type.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB');
      return;
    }

    const formData = new FormData();
    formData.append('document', file);

    try {
      const res = await fetch(
        `${API_BASE}/client-docs/${selectedClient._id}/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );
      const result = await res.json();
      if (res.ok) {
        setDocuments((prev) => [...prev, result.path]);
      } else {
        alert(`Upload failed: ${result.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Upload error:', err);
      alert('Upload failed');
    }
  };

  const handleDeleteDocument = async (docPath) => {
    if (!window.confirm('Delete this document?')) return;

    try {
      const res = await fetch(
        `${API_BASE}/client-docs/${selectedClient._id}/delete`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: docPath }),
        }
      );

      if (res.ok) {
        setDocuments((prev) => prev.filter((p) => p !== docPath));
      } else {
        const err = await res.json();
        alert('Delete failed: ' + (err.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Delete failed');
    }
  };

  const handleOpenDocument = (docPath) => {
    const url = `${API_BASE}/client-docs/${selectedClient._id}/download?filePath=${encodeURIComponent(docPath)}`;
    window.open(url, '_blank');
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'xls':
      case 'xlsx':
        return '📊';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return '🖼️';
      case 'txt':
        return '📋';
      default:
        return '📂';
    }
  };

  return (
    <div className="document-vault p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
        📁 Document Vault
      </h3>

      {/* Upload section */}
      <div className="mb-6">
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Upload Document
        </label>
        <input
          type="file"
          onChange={handleUploadDocument}
          className="block w-full text-sm text-gray-600
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-100 file:text-blue-700
            hover:file:bg-blue-200"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
        />
        <p className="mt-1 text-xs text-gray-500">
          PDF, Word, Excel, Images, or Text files (Max 10MB)
        </p>
      </div>

      {/* Document list */}
      {documents.length > 0 ? (
        <div className="space-y-3 max-h-[300px] overflow-y-auto">
          {documents.map((docPath, idx) => {
            const filename = docPath.split('/').pop();
            const displayName =
              filename?.split('_').slice(1).join('_') || filename;
            const ext = filename?.split('.').pop().toUpperCase() || 'DOC';

            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 bg-white shadow-sm border border-gray-200 px-4 py-3 rounded-xl hover:shadow-md transition text-sm"
              >
                {/* Left: Icon + Name + Ext */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="text-2xl text-blue-600">
                    {getFileIcon(filename)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate max-w-[200px]">
                      {displayName}
                    </p>
                    <div className="flex gap-2 items-center text-xs text-gray-500 mt-0.5">
                      <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs font-medium">
                        {ext}
                      </span>
                      <span>~{(Math.random() * 10 + 1).toFixed(1)}MB</span>
                    </div>
                  </div>
                </div>

                {/* Right: Open + Delete */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenDocument(docPath)}
                    className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition"
                    title="Open"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13 16h-1v-4h-1m0-4h.01M12 8v.01M4 6h16M4 6v12h16V6M4 6l8 6 8-6"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(docPath)}
                    className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition"
                    title="Delete"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 text-center bg-gray-50 rounded-xl text-gray-500">
          No documents uploaded yet.
        </div>
      )}
    </div>
  );
};

DocumentVault.propTypes = {
  documents: PropTypes.array.isRequired,
  setDocuments: PropTypes.func.isRequired,
  selectedClient: PropTypes.object.isRequired,
};

export default DocumentVault;

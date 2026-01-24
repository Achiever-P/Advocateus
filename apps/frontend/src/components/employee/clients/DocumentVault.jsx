import React from 'react';
import PropTypes from 'prop-types';

const API_BASE = process.env.REACT_APP_API_BASE_URL;

const DocumentVault = ({ documents = [], setDocuments, selectedClient }) => {
  if (!selectedClient || !selectedClient._id) return null;

  const handleUploadDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size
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
      alert(
        'Invalid file type. Please upload PDF, Word, Excel, JPEG, PNG, or TXT files.'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      alert('File size exceeds 10MB limit');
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
      alert('Failed to upload file. Please try again.');
    }
  };

  const handleDeleteDocument = async (docPath) => {
    if (!window.confirm('Are you sure you want to delete this document?'))
      return;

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
        setDocuments((prev) => prev.filter((d) => d !== docPath));
      } else {
        const error = await res.json();
        alert(
          'Failed to delete document: ' + (error.message || 'Unknown error')
        );
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Error deleting file. Please try again.');
    }
  };

  const handleDownloadDocument = (docPath) => {
    try {
      // Extract original filename (remove timestamp prefix)
      const filenameParts = docPath.split('/').pop().split('_');
      const originalFilename = filenameParts.slice(1).join('_');

      // Create download URL
      const downloadUrl = `${API_BASE}/client-docs/${selectedClient._id}/download?filePath=${encodeURIComponent(docPath)}`;

      // Create hidden anchor tag
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', originalFilename);
      link.setAttribute('target', '_blank');
      link.style.display = 'none';

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
      }, 100);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download document. Please try again.');
    }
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

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="document-vault p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Document Vault
      </h3>

      <div className="mb-4">
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Upload Document
        </label>
        <input
          type="file"
          onChange={handleUploadDocument}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
        />
        <p className="mt-1 text-xs text-gray-500">
          PDF, Word, Excel, Images, or Text files (Max 10MB)
        </p>
      </div>

      {documents.length > 0 ? (
        <div className="space-y-3">
          {documents.map((docPath, idx) => {
            const filename = docPath.split('/').pop();
            const displayName = filename.split('_').slice(1).join('_');

            return (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{getFileIcon(filename)}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-800 truncate max-w-xs">
                      {displayName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {filename.split('.').pop().toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleDownloadDocument(docPath)}
                    className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(docPath)}
                    className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 text-center bg-gray-50 rounded-lg">
          <p className="text-gray-500">No documents uploaded yet</p>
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

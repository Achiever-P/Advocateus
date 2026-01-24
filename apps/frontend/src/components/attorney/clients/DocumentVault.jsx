import React from 'react';
import PropTypes from 'prop-types';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001'; // fallback for safety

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
        `${API_BASE}/api/v1/client-docs/${selectedClient._id}/upload`,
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

  const handleDownloadDocument = (docPath) => {
    const link = document.createElement('a');
    link.href = `${API_BASE}/client-docs/${selectedClient._id}/download?filePath=${encodeURIComponent(docPath)}`;
    link.setAttribute('download', '');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDeleteDocument = async (docPath) => {
    if (!window.confirm('Delete this document?')) return;

    try {
      const res = await fetch(
        `${API_BASE}/api/v1/client-docs/${selectedClient._id}/delete`,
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
    const encoded = encodeURIComponent(docPath);
    const previewUrl = `${API_BASE}/client-docs/${selectedClient._id}/preview?filePath=${encoded}`;
    window.open(previewUrl, '_blank');
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf') return '📄';
    if (['doc', 'docx'].includes(ext)) return '📝';
    if (['xls', 'xlsx'].includes(ext)) return '📊';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
    if (ext === 'txt') return '📋';
    return '📂';
  };

  const getFileSize = () => `~${(Math.random() * 5 + 1).toFixed(1)} MB`;

  const styles = {
    container: {
      padding: '20px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow:
        '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    },
    title: {
      fontSize: '20px',
      fontWeight: 'bold',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    uploadSection: {
      marginBottom: '24px',
    },
    label: {
      display: 'block',
      marginBottom: '4px',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
    },
    fileInput: {
      display: 'block',
      width: '100%',
      fontSize: '14px',
      color: '#6B7280',
    },
    fileInputStyles: `
      input[type="file"]::file-selector-button {
        marginRight: 16px;
        padding: 8px 16px;
        borderRadius: 6px;
        border: none;
        fontSize: 14px;
        fontWeight: 600;
        backgroundColor: #DBEAFE;
        color: #1E40AF;
        cursor: pointer;
        transition: background-color 0.2s;
      }
      input[type="file"]::file-selector-button:hover {
        backgroundColor: #BFDBFE;
      }
    `,
    helpText: {
      marginTop: '4px',
      fontSize: '12px',
      color: '#6B7280',
    },
    documentsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    },
    documentCard: {
      border: '1px solid #000000',
      borderRadius: '8px',
      padding: '12px',
      backgroundColor: '#F9FAFB',
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    },
    documentHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: '14px',
      color: '#374151',
      marginBottom: '4px',
    },
    fileIcon: {
      fontSize: '20px',
    },
    fileName: {
      fontWeight: '500',
      wordBreak: 'break-words',
    },
    fileSize: {
      fontSize: '12px',
      color: '#6B7280',
      marginBottom: '8px',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
    },
    openButton: {
      backgroundColor: '#DBEAFE',
      color: '#1D4ED8',
      fontSize: '14px',
      padding: '4px 16px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
    deleteButton: {
      backgroundColor: '#FEE2E2',
      color: '#DC2626',
      fontSize: '14px',
      padding: '4px 16px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
    emptyState: {
      fontSize: '14px',
      color: '#6B7280',
      backgroundColor: '#F9FAFB',
      padding: '12px',
      borderRadius: '6px',
      textAlign: 'center',
    },
  };

  return (
    <div style={styles.container}>
      <style>{styles.fileInputStyles}</style>

      <h3 style={styles.title}>📁 Document Vault</h3>

      {/* Upload */}
      <div style={styles.uploadSection}>
        <label style={styles.label}>Upload Document</label>
        <input
          type="file"
          onChange={handleUploadDocument}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
          style={styles.fileInput}
        />
        <p style={styles.helpText}>
          PDF, Word, Excel, Images, or Text files (Max 10MB)
        </p>
      </div>

      {/* Documents */}
      {documents.length > 0 ? (
        <div style={styles.documentsList}>
          {documents.map((docPath, idx) => {
            const filename = docPath.split('/').pop();
            const name = filename.split('_').slice(1).join('_');

            return (
              <div key={idx} style={styles.documentCard}>
                <div style={styles.documentHeader}>
                  <span style={styles.fileIcon}>{getFileIcon(filename)}</span>
                  <span style={styles.fileName}>{name}</span>
                </div>
                <p style={styles.fileSize}>{getFileSize()}</p>

                <div style={styles.buttonGroup}>
                  <button
                    onClick={() => handleOpenDocument(docPath)}
                    style={styles.openButton}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = '#BFDBFE')
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = '#DBEAFE')
                    }
                  >
                    Open
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(docPath)}
                    style={styles.deleteButton}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = '#FECACA')
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = '#FEE2E2')
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p style={styles.emptyState}>No documents uploaded yet.</p>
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

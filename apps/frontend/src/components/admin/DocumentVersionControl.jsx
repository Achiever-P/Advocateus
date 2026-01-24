// src/components/DocumentVersionControl.jsx

import axios from 'axios';
import { Clock, Download, RotateCw, UploadCloud, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';

export default function DocumentVersionControl({ docId }) {
  const [versions, setVersions] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [rollingBack, setRollingBack] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [rollbackTarget, setRollbackTarget] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef();

  const API_BASE = (
    process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1'
  ).replace(/\/+$/, '');

  // Fetch version history
  const fetchVersions = async () => {
    if (!docId) return;
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get(`${API_BASE}/documents/${docId}/versions`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setVersions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading versions:', err);
      toast.error('Failed to load versions');
    }
  };

  useEffect(() => {
    fetchVersions();
  }, [docId]);

  // Upload new version
  const handleUpload = async () => {
    if (!file) {
      return toast.error('Select a file first');
    }
    setUploading(true);
    setUploadProgress(0);
    const form = new FormData();
    form.append('file', file);
    form.append('changeSummary', 'User uploaded new version');
    try {
      const token = localStorage.getItem('authToken');
      await axios.post(`${API_BASE}/documents/${docId}/version`, form, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            setUploadProgress(
              Math.round((progressEvent.loaded * 100) / progressEvent.total)
            );
          }
        },
      });
      toast.success('Version saved');
      setFile(null);
      fetchVersions();
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Download version
  const handleDownload = async (version) => {
    try {
      window.open(version.versionUrl, '_blank');
    } catch (err) {
      toast.error('Download failed');
    }
  };

  // Rollback
  const handleRollback = (version) => {
    setRollbackTarget(version);
    setShowConfirm(true);
  };

  const confirmRollback = async () => {
    if (!rollbackTarget) return;
    setRollingBack(true);
    try {
      const token = localStorage.getItem('authToken');
      await axios.post(
        `${API_BASE}/documents/${docId}/versions/${rollbackTarget._id}/rollback`,
        {},
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      toast.success(`Rolled back to selected version`);
      fetchVersions();
    } catch (err) {
      console.error('Rollback error:', err);
      toast.error('Rollback failed');
    } finally {
      setRollingBack(false);
      setShowConfirm(false);
      setRollbackTarget(null);
    }
  };

  // Drag and drop handlers
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="dvc-root">
      <style>{`
        .dvc-root {
          max-width: 900px;
          margin: 40px auto;
          background: #fff;
          border-radius: 18px;
          box-shadow: 0 4px 24px rgba(30,64,175,0.10), 0 1.5px 6px rgba(0,0,0,0.04);
          border: 1.5px solid #e5e7eb;
          padding: 36px 32px 32px 32px;
          font-family: 'Segoe UI', Arial, sans-serif;
        }
        .dvc-header {
          display: flex;
          align-items: center;
          font-size: 2rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 18px;
          gap: 12px;
        }
        .dvc-section-title {
          font-size: 1.2rem;
          font-weight: 700;
          color: #223;
          margin-bottom: 10px;
          margin-top: 18px;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 6px;
        }
        .dvc-upload-area {
          border: 2px dashed #2563eb;
          border-radius: 12px;
          background: #f1f5fe;
          padding: 32px 18px;
          text-align: center;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
          margin-bottom: 10px;
        }
        .dvc-upload-area:hover {
          background: #e0e7ff;
          border-color: #1e40af;
        }
        .dvc-upload-icon {
          color: #2563eb;
          margin-bottom: 8px;
        }
        .dvc-file-preview {
          margin-top: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #fff;
          border: 1px solid #c7d2fe;
          border-radius: 6px;
          padding: 4px 10px;
          font-size: 1rem;
        }
        .dvc-remove-btn {
          color: #ef4444;
          background: none;
          border: none;
          font-size: 1.1rem;
          cursor: pointer;
          margin-left: 4px;
        }
        .dvc-upload-btn {
          margin-top: 10px;
          padding: 10px 28px;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          color: #fff;
          border-radius: 8px;
          font-weight: 700;
          font-size: 1rem;
          border: none;
          box-shadow: 0 1.5px 6px rgba(37,99,235,0.10);
          cursor: pointer;
          transition: background 0.18s, box-shadow 0.18s, transform 0.15s;
        }
        .dvc-upload-btn:disabled {
          background: #cbd5e1;
          color: #64748b;
          cursor: not-allowed;
          opacity: 0.7;
        }
        .dvc-progress-bar {
          width: 100%;
          height: 8px;
          background: #e0e7ff;
          border-radius: 6px;
          margin-top: 10px;
          overflow: hidden;
        }
        .dvc-progress-fill {
          height: 100%;
          background: #2563eb;
          border-radius: 6px;
          transition: width 0.2s;
        }
        .dvc-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          background: #f9fafb;
          border-radius: 8px;
          overflow: hidden;
        }
        .dvc-table th, .dvc-table td {
          padding: 12px 10px;
          text-align: left;
        }
        .dvc-table th {
          background: #e0e7ff;
          color: #1e293b;
          font-weight: 700;
        }
        .dvc-table tr {
          border-bottom: 1px solid #e5e7eb;
        }
        .dvc-table tr:last-child {
          border-bottom: none;
        }
        .dvc-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 0.95rem;
          font-weight: 700;
        }
        .dvc-badge-current {
          background: #bbf7d0;
          color: #166534;
        }
        .dvc-badge-previous {
          background: #e5e7eb;
          color: #334155;
        }
        .dvc-action-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1.1rem;
          margin-right: 8px;
          color: #2563eb;
          transition: color 0.18s;
        }
        .dvc-action-btn:last-child {
          margin-right: 0;
        }
        .dvc-action-btn:disabled {
          color: #cbd5e1;
          cursor: not-allowed;
        }
        .dvc-modal-bg {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.18);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .dvc-modal {
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 8px 32px rgba(30,64,175,0.16);
          padding: 32px 24px 24px 24px;
          max-width: 350px;
          width: 100%;
        }
        .dvc-modal-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 10px;
        }
        .dvc-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 18px;
        }
        .dvc-modal-btn {
          padding: 8px 18px;
          border-radius: 7px;
          font-weight: 700;
          font-size: 1rem;
          border: none;
          cursor: pointer;
          transition: background 0.18s;
        }
        .dvc-modal-btn.cancel {
          background: #e5e7eb;
          color: #223;
        }
        .dvc-modal-btn.confirm {
          background: #ef4444;
          color: #fff;
        }
        .dvc-modal-btn:disabled {
          background: #cbd5e1;
          color: #64748b;
          cursor: not-allowed;
        }
      `}</style>
      <div className="dvc-header">
        <Clock style={{ color: '#fbbf24', fontSize: 32 }} />
        Document Version Control
      </div>
      {/* Upload Section */}
      <div>
        <div className="dvc-section-title">Upload New Version</div>
        <div
          className="dvc-upload-area"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => !uploading && fileInputRef.current.click()}
          style={{ opacity: uploading ? 0.7 : 1 }}
        >
          <UploadCloud size={38} className="dvc-upload-icon" />
          <div>Drag & drop a .pdf or .docx file here, or click to select</div>
          <input
            ref={fileInputRef}
            id="versionFile"
            type="file"
            accept=".docx,.pdf"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: 'none' }}
            disabled={uploading}
          />
          {file && (
            <div className="dvc-file-preview">
              <span>{file.name}</span>
              <button
                className="dvc-remove-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                disabled={uploading}
                title="Remove file"
              >
                ✕
              </button>
            </div>
          )}
          {uploading && (
            <div className="dvc-progress-bar">
              <div
                className="dvc-progress-fill"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
        </div>
        <button
          onClick={handleUpload}
          disabled={uploading || !file}
          className="dvc-upload-btn"
        >
          {uploading ? 'Saving…' : 'Save Version'}
        </button>
      </div>
      {/* Version History Section */}
      <div style={{ marginTop: 32 }}>
        <div className="dvc-section-title">Version History</div>
        {versions.length === 0 ? (
          <p style={{ color: '#64748b', marginTop: 12 }}>
            No versions found for this document.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="dvc-table">
              <thead>
                <tr>
                  <th>Version</th>
                  <th>Date</th>
                  <th>User</th>
                  <th>Summary</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {versions.map((v, idx) => (
                  <tr key={v._id}>
                    <td>
                      <span
                        className={`dvc-badge ${idx === versions.length - 1 ? 'dvc-badge-current' : 'dvc-badge-previous'}`}
                        title={
                          idx === versions.length - 1
                            ? 'Current Version'
                            : 'Previous Version'
                        }
                      >
                        v{versions.length - idx}
                        {idx === versions.length - 1 && <span> (current)</span>}
                      </span>
                    </td>
                    <td>
                      {v.timestamp
                        ? new Date(v.timestamp).toLocaleString()
                        : '-'}
                    </td>
                    <td
                      style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <User
                        size={16}
                        style={{ color: '#2563eb', marginRight: 2 }}
                      />
                      {v.updatedBy || '—'}
                    </td>
                    <td>{v.changeSummary || '-'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="dvc-action-btn"
                        title="Download this version"
                        onClick={() => handleDownload(v)}
                      >
                        <Download size={18} />
                      </button>
                      <button
                        className="dvc-action-btn"
                        title="Rollback to this version"
                        onClick={() => handleRollback(v)}
                        disabled={rollingBack || idx === versions.length - 1}
                      >
                        <RotateCw size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Rollback Confirmation Modal */}
      {showConfirm && (
        <div className="dvc-modal-bg">
          <div className="dvc-modal">
            <div className="dvc-modal-title">Confirm Rollback</div>
            <div style={{ color: '#64748b', marginBottom: 18 }}>
              Are you sure you want to rollback to this version? This will
              overwrite the current document.
            </div>
            <div className="dvc-modal-actions">
              <button
                className="dvc-modal-btn cancel"
                onClick={() => setShowConfirm(false)}
                disabled={rollingBack}
              >
                Cancel
              </button>
              <button
                className="dvc-modal-btn confirm"
                onClick={confirmRollback}
                disabled={rollingBack}
              >
                {rollingBack ? 'Rolling back…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// src/components/DocumentVersionControl.jsx

import axios from 'axios';
import { motion } from 'framer-motion';
import { Clock, RotateCw, UploadCloud } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';

export default function DocumentVersionControl({ docId }) {
  const [versions, setVersions] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [rollingBack, setRollingBack] = useState(false);

  // just the API host (no trailing slash)
  const API_BASE = (
    process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1'
  ).replace(/\/+$/, '');
  // 1️⃣ Fetch version history
  const fetchVersions = async () => {
    if (!docId) return;
    try {
      const res = await axios.get(`${API_BASE}/${docId}/versions`);
      setVersions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading versions:', err);
      toast.error('Failed to load versions');
    }
  };

  useEffect(() => {
    fetchVersions();
  }, [docId]);

  // 2️⃣ Upload new version
  const handleUpload = async () => {
    if (!file) {
      return toast.error('Select a file first');
    }
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    form.append('changeSummary', 'User uploaded new version');

    try {
      await axios.put(`${API_BASE}/version/${docId}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Version saved');
      setFile(null);
      fetchVersions();
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // 3️⃣ Rollback
  const handleRollback = async (versionNumber) => {
    setRollingBack(true);
    try {
      await axios.post(
        `${API_BASE}/version/${docId}/rollback/${versionNumber}`
      );
      toast.success(`Rolled back to v${versionNumber}`);
      fetchVersions();
    } catch (err) {
      console.error('Rollback error:', err);
      toast.error('Rollback failed');
    } finally {
      setRollingBack(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 rounded-lg shadow-md max-w-3xl mx-auto">
      {/* Upload New Version */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <h2 className="text-xl font-semibold mb-4">Upload New Version</h2>
        <div className="flex items-center gap-4">
          <label
            htmlFor="versionFile"
            className="flex items-center gap-2 cursor-pointer text-blue-600"
          >
            <UploadCloud size={24} />
            <span>{file ? file.name : 'Choose file...'}</span>
          </label>
          <input
            id="versionFile"
            type="file"
            accept=".docx,.pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          >
            {uploading ? 'Saving…' : 'Save Version'}
          </button>
        </div>
      </motion.div>

      {/* Version History */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <h2 className="text-xl font-semibold mb-4">Version History</h2>
        {versions.length === 0 ? (
          <p className="text-gray-500">No versions found for this document.</p>
        ) : (
          <ul className="space-y-4">
            {versions.map((v) => (
              <li
                key={v._id}
                className="flex items-center justify-between bg-white p-4 rounded-lg shadow"
              >
                <div className="flex items-center gap-3">
                  <Clock className="text-gray-500" />
                  <div>
                    <p className="font-medium">v{v.versionNumber}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(v.savedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleRollback(v.versionNumber)}
                  disabled={rollingBack}
                  className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                >
                  <RotateCw size={16} /> Rollback
                </button>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
}

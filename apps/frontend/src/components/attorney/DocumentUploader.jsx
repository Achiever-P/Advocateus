// src/components/DocumentUploadForm.jsx

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FiUploadCloud } from 'react-icons/fi';
import documentService from '../../services/client/documentService';

const DocumentUploadForm = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFiles([...e.target.files]);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one file to upload.');
      return;
    }

    setIsUploading(true);

    // Iterate through each selected file
    const uploadPromises = selectedFiles.map(async (file) => {
      // Build the "extra" object that MUST contain title & uploadedBy
      const extra = {
        title: file.name, // you can change this to a user entered title
        uploadedBy: 'devUser123', // replace with actual user ID when you have auth
        // If you want to send sharedWith, do:
        // sharedWith: JSON.stringify(['userA', 'userB']),
      };

      try {
        // Call our service which does POST /documents/upload
        const document = await documentService.uploadDocument(file, extra);

        toast.success(
          <span>
            705 Uploaded <strong>{file.name}</strong>
            <br />
            <a
              href={`/view/${document._id}`}
              className="underline text-blue-500"
              target="_blank"
              rel="noopener noreferrer"
            >
              View Now
            </a>
          </span>
        );
      } catch (err) {
        toast.error(`74c Failed to upload ${file.name}`);
        console.error(err);
      }
    });

    await Promise.all(uploadPromises);
    setSelectedFiles([]);
    setIsUploading(false);
  };

  return (
    <>
      <style>{`
        .docuploader-bg {
          min-height: 40vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px 2px;
        }
        .docuploader-card {
          width: 190%;
          max-width: 400px;
          background: #fff;
          border-radius: 20px;
          box-shadow: 0 6px 24px rgba(30, 64, 175, 0.10), 0 1.5px 6px rgba(0,0,0,0.06);
          border: 1.5px solid #e5e7eb;
          padding: 28px 20px 24px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .docuploader-title {
          font-size: 1.6rem;
          font-weight: 800;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }
        .docuploader-label {
          width: 100%;
          margin-bottom: 14px;
        }
        .docuploader-file-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .docuploader-file-input {
          display: none;
        }
        .docuploader-file-btn {
          display: inline-flex;
          align-items: center;
          padding: 10px 18px;
          background: #2563eb;
          color: #fff;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1rem;
          border: none;
          box-shadow: 0 1.5px 6px rgba(37,99,235,0.10);
          cursor: pointer;
          transition: background 0.18s;
        }
        .docuploader-file-btn:hover {
          background: #1e40af;
        }
        .docuploader-upload-btn {
          width: 100%;
          margin-top: 12px;
          padding: 12px 0;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 700;
          color: #fff;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          border: none;
          box-shadow: 0 1.5px 6px rgba(37,99,235,0.10);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: background 0.18s, opacity 0.18s;
        }
        .docuploader-upload-btn:disabled {
          background: #cbd5e1;
          color: #64748b;
          cursor: not-allowed;
          opacity: 0.7;
        }
        .docuploader-files-list {
          margin-top: 16px;
          width: 100%;
          background: #f1f5f9;
          border-radius: 7px;
          padding: 10px 12px;
          font-size: 0.97rem;
          color: #334155;
          box-shadow: 0 1px 4px rgba(30,64,175,0.05);
        }
        .docuploader-files-list li {
          margin-bottom: 4px;
          font-weight: 500;
        }
      `}</style>
      <div className="docuploader-bg">
        <div className="docuploader-card">
          <h2 className="docuploader-title">
            <FiUploadCloud style={{ color: '#2563eb', fontSize: 34 }} /> Upload
            Documents
          </h2>

          <div className="docuploader-label">
            <div className="docuploader-file-row">
              <input
                id="file-upload"
                type="file"
                multiple
                onChange={handleFileChange}
                className="docuploader-file-input"
              />
              <label htmlFor="file-upload" className="docuploader-file-btn">
                <FiUploadCloud style={{ marginRight: 8 }} /> Choose Files
              </label>
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="docuploader-upload-btn"
          >
            <FiUploadCloud style={{ marginRight: 8 }} />
            {isUploading ? 'Uploading...' : 'Upload Selected Files'}
          </button>

          {selectedFiles.length > 0 && (
            <ul className="docuploader-files-list">
              {selectedFiles.map((file, idx) => (
                <li key={idx}>{file.name}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default DocumentUploadForm;

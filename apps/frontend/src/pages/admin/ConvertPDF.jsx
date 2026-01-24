import axios from 'axios';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheckCircle, FaFilePdf, FaFileUpload } from 'react-icons/fa';

const ConvertPDF = () => {
  const [file, setFile] = useState(null);
  const [convertedUrl, setConvertedUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleUpload = async () => {
    if (!file) {
      toast.error('Select a file first!');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setProgress(0);
    setConvertedUrl('');

    try {
      const token = localStorage.getItem('authToken');
      const base = (
        process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1'
      ).replace(/\/+$/, '');
      const res = await axios.post(`${base}/convert`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        onUploadProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total);
          setProgress(percent);
        },
      });

      setConvertedUrl(res.data.convertedUrl);
      toast.success('Converted successfully!');

      // Trigger download using Blob fetch (handles auth and CORS)
      if (res.data.convertedUrl) {
        const token = localStorage.getItem('authToken');
        fetch(res.data.convertedUrl, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
          .then((response) => response.blob())
          .then((blob) => {
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = file.name.replace(/\.[^/.]+$/, '.pdf');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
          });
      }
    } catch (err) {
      console.error('Conversion error:', err);
      toast.error('Conversion failed');
    } finally {
      setLoading(false);
      setProgress(100);
    }
  };

  return (
    <>
      <style>{`
        .convertpdf-bg {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e0e7ef 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 12px;
        }
        .convertpdf-card {
          width: 100%;
          max-width: 650px;
          background: #fff;
          border-radius: 32px;
          box-shadow: 0 12px 48px rgba(30, 64, 175, 0.10), 0 2px 12px rgba(0,0,0,0.06);
          border: 1.5px solid #e5e7eb;
          padding: 56px 48px 48px 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .convertpdf-title {
          font-size: 2.8rem;
          font-weight: 900;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 18px;
          line-height: 1.1;
        }
        .convertpdf-desc {
          color: #64748b;
          margin-bottom: 38px;
          text-align: center;
          font-size: 1.25rem;
          line-height: 1.6;
        }
        .convertpdf-label {
          width: 100%;
          margin-bottom: 28px;
        }
        .convertpdf-label-text {
          display: block;
          font-size: 1.15rem;
          font-weight: 600;
          color: #334155;
          margin-bottom: 12px;
        }
        .convertpdf-file-row {
          display: flex;
          align-items: center;
          gap: 18px;
        }
        .convertpdf-file-input {
          display: none;
        }
        .convertpdf-file-btn {
          display: inline-flex;
          align-items: center;
          padding: 14px 28px;
          background: #2563eb;
          color: #fff;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1.15rem;
          border: none;
          box-shadow: 0 2px 12px rgba(37,99,235,0.10);
          cursor: pointer;
          transition: background 0.18s;
        }
        .convertpdf-file-btn:hover {
          background: #1e40af;
        }
        .convertpdf-file-name {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #059669;
          font-size: 1.08rem;
          font-weight: 600;
          max-width: 260px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .convertpdf-action-btn {
          width: 100%;
          margin-top: 18px;
          padding: 20px 0;
          border-radius: 16px;
          font-size: 1.25rem;
          font-weight: 800;
          color: #fff;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          border: none;
          box-shadow: 0 2px 16px rgba(37,99,235,0.13);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          cursor: pointer;
          transition: background 0.18s, opacity 0.18s;
        }
        .convertpdf-action-btn:disabled {
          background: #cbd5e1;
          color: #64748b;
          cursor: not-allowed;
          opacity: 0.7;
        }
        .convertpdf-progress {
          width: 100%;
          background: #e5e7eb;
          border-radius: 12px;
          height: 28px;
          margin-top: 38px;
          overflow: hidden;
        }
        .convertpdf-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          transition: width 0.3s;
        }
        .convertpdf-success {
          margin-top: 48px;
          display: flex;
          align-items: center;
          gap: 18px;
          background: #f0fdf4;
          color: #166534;
          border: 2px solid #bbf7d0;
          border-radius: 18px;
          padding: 26px 28px;
          font-size: 1.22rem;
          font-weight: 700;
          width: 100%;
          justify-content: center;
          box-shadow: 0 2px 12px rgba(16,185,129,0.10);
        }
      `}</style>
      <div className="convertpdf-bg">
        <div className="convertpdf-card">
          <h2 className="convertpdf-title">
            <FaFilePdf style={{ color: '#ef4444', fontSize: 36 }} /> Convert
            Office File to PDF
          </h2>
          <p className="convertpdf-desc">
            Easily convert Word, Excel, or PowerPoint files to PDF. Your file
            will be processed securely and automatically downloaded.
          </p>

          <label className="convertpdf-label">
            <span className="convertpdf-label-text">
              Select a file to convert
            </span>
            <div className="convertpdf-file-row">
              <input
                id="file-upload"
                type="file"
                accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp"
                onChange={(e) => {
                  setFile(e.target.files[0]);
                  setProgress(0);
                  setConvertedUrl('');
                }}
                className="convertpdf-file-input"
              />
              <label htmlFor="file-upload" className="convertpdf-file-btn">
                <FaFileUpload style={{ marginRight: 6 }} />
                {file ? 'Change File' : 'Choose File'}
              </label>
              {file && (
                <span className="convertpdf-file-name">
                  <FaCheckCircle /> {file.name}
                </span>
              )}
            </div>
          </label>

          <button
            onClick={handleUpload}
            disabled={loading || !file}
            className="convertpdf-action-btn"
          >
            <FaFileUpload />
            {loading
              ? progress < 100
                ? `Uploading… ${progress}%`
                : 'Processing…'
              : 'Convert to PDF'}
          </button>

          {loading && (
            <div className="convertpdf-progress">
              <div
                className="convertpdf-progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {convertedUrl && !loading && (
            <div className="convertpdf-success">
              <FaCheckCircle style={{ color: '#22c55e', fontSize: 22 }} />
              <span>Your PDF is ready and has been downloaded!</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ConvertPDF;

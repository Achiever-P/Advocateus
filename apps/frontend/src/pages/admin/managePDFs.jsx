import axios from 'axios';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FaCompress, FaCut, FaFilePdf, FaLink } from 'react-icons/fa';
import { toast } from 'react-toastify';

const BACKEND_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1';
const ManagePDFs = () => {
  const [mergeFiles, setMergeFiles] = useState([]);
  const [splitFile, setSplitFile] = useState(null);
  const [compressFile, setCompressFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDropMerge = useCallback(
    (acceptedFiles) => setMergeFiles(acceptedFiles),
    []
  );
  const onDropSplit = useCallback(
    (acceptedFiles) =>
      acceptedFiles.length > 0 && setSplitFile(acceptedFiles[0]),
    []
  );
  const onDropCompress = useCallback(
    (acceptedFiles) =>
      acceptedFiles.length > 0 && setCompressFile(acceptedFiles[0]),
    []
  );

  const { getRootProps: getMergeRootProps, getInputProps: getMergeInputProps } =
    useDropzone({
      onDrop: onDropMerge,
      accept: { 'application/pdf': [] },
      multiple: true,
    });

  const { getRootProps: getSplitRootProps, getInputProps: getSplitInputProps } =
    useDropzone({
      onDrop: onDropSplit,
      accept: { 'application/pdf': [] },
      multiple: false,
    });

  const {
    getRootProps: getCompressRootProps,
    getInputProps: getCompressInputProps,
  } = useDropzone({
    onDrop: onDropCompress,
    accept: { 'application/pdf': [] },
    multiple: false,
  });

  const handleUpload = async (endpoint, formData, outputName) => {
    setUploadProgress(0);
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.post(`${BACKEND_URL}${endpoint}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        responseType: 'blob',
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percent);
        },
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = outputName;
      a.click();
      toast.success('Operation completed successfully!');
    } catch (err) {
      toast.error('Operation failed');
      console.error(err);
    } finally {
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleMergeUpload = () => {
    if (mergeFiles.length < 2)
      return toast.error('Select at least 2 files to merge');
    const formData = new FormData();
    mergeFiles.forEach((file) => formData.append('files', file));
    handleUpload('/merge', formData, 'merged.pdf');
  };

  const handleSplitUpload = () => {
    if (!splitFile) return toast.error('Select a file to split');
    const formData = new FormData();
    formData.append('file', splitFile);
    handleUpload('/split', formData, 'split.pdf');
  };

  const handleCompressUpload = () => {
    if (!compressFile) return toast.error('Select a file to compress');
    const formData = new FormData();
    formData.append('file', compressFile);
    handleUpload('/compress', formData, 'compressed.pdf');
  };

  return (
    <>
      <style>{`
        .managepdf-bg {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e0e7ef 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 48px 12px;
        }
        .managepdf-title {
          font-size: 2.3rem;
          font-weight: 900;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 38px;
        }
        .managepdf-card-section {
          width: 100%;
          max-width: 480px;
          background: #fff;
          border-radius: 24px;
          box-shadow: 0 8px 32px rgba(30, 64, 175, 0.10), 0 2px 12px rgba(0,0,0,0.06);
          border: 1.5px solid #e5e7eb;
          padding: 32px 28px 28px 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 36px;
        }
        .managepdf-section-title {
          font-size: 1.3rem;
          font-weight: 800;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }
        .managepdf-dropzone {
          border: 2px dashed #2563eb;
          background: #f1f5f9;
          border-radius: 14px;
          padding: 28px 18px;
          text-align: center;
          color: #334155;
          font-size: 1.08rem;
          margin-bottom: 10px;
          cursor: pointer;
          transition: border-color 0.18s, background 0.18s;
        }
        .managepdf-dropzone:hover {
          border-color: #1e40af;
          background: #e0e7ef;
        }
        .managepdf-btn {
          width: 100%;
          margin-top: 10px;
          padding: 14px 0;
          border-radius: 12px;
          font-size: 1.13rem;
          font-weight: 700;
          color: #fff;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          border: none;
          box-shadow: 0 2px 8px rgba(37,99,235,0.10);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          transition: background 0.18s, opacity 0.18s;
        }
        .managepdf-btn:disabled {
          background: #cbd5e1;
          color: #64748b;
          cursor: not-allowed;
          opacity: 0.7;
        }
        .managepdf-files-list {
          margin-top: 10px;
          width: 100%;
          background: #f1f5f9;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 1.01rem;
          color: #334155;
          box-shadow: 0 1.5px 6px rgba(30,64,175,0.06);
        }
        .managepdf-files-list li {
          margin-bottom: 4px;
          font-weight: 500;
        }
        .managepdf-progress {
          width: 100%;
          background: #e5e7eb;
          border-radius: 12px;
          height: 24px;
          margin-bottom: 18px;
          overflow: hidden;
        }
        .managepdf-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          transition: width 0.3s;
        }
      `}</style>
      <div className="managepdf-bg">
        <div className="managepdf-title">
          <FaFilePdf style={{ color: '#2563eb', fontSize: 38 }} /> Manage Your
          PDFs
        </div>

        {/* Merge PDFs Card */}
        <div className="managepdf-card-section">
          <div className="managepdf-section-title">
            <FaLink style={{ color: '#6366f1' }} /> Merge PDFs
          </div>
          {uploadProgress > 0 && mergeFiles.length > 1 && (
            <div className="managepdf-progress">
              <div
                className="managepdf-progress-bar"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
          <div {...getMergeRootProps()} className="managepdf-dropzone">
            <input {...getMergeInputProps()} />
            <p>Drag & drop PDFs here, or click to select</p>
          </div>
          {mergeFiles.length > 0 && (
            <ul className="managepdf-files-list">
              {mergeFiles.map((file, idx) => (
                <li key={idx}>{file.name}</li>
              ))}
            </ul>
          )}
          <button onClick={handleMergeUpload} className="managepdf-btn">
            <FaLink style={{ marginRight: 8 }} /> Merge Files
          </button>
        </div>

        {/* Split PDF Card */}
        <div className="managepdf-card-section">
          <div className="managepdf-section-title">
            <FaCut style={{ color: '#a21caf' }} /> Split PDF
          </div>
          {uploadProgress > 0 && splitFile && (
            <div className="managepdf-progress">
              <div
                className="managepdf-progress-bar"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
          <div {...getSplitRootProps()} className="managepdf-dropzone">
            <input {...getSplitInputProps()} />
            <p>Drag & drop a PDF here, or click to select</p>
          </div>
          {splitFile && (
            <ul className="managepdf-files-list">
              <li>{splitFile.name}</li>
            </ul>
          )}
          <button
            onClick={handleSplitUpload}
            className="managepdf-btn"
            style={{
              background: 'linear-gradient(90deg, #a21caf 0%, #f472b6 100%)',
            }}
          >
            <FaCut style={{ marginRight: 8 }} /> Split File
          </button>
        </div>

        {/* Compress PDF Card */}
        <div className="managepdf-card-section">
          <div className="managepdf-section-title">
            <FaCompress style={{ color: '#22c55e' }} /> Compress PDF
          </div>
          {uploadProgress > 0 && compressFile && (
            <div className="managepdf-progress">
              <div
                className="managepdf-progress-bar"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
          <div {...getCompressRootProps()} className="managepdf-dropzone">
            <input {...getCompressInputProps()} />
            <p>Drag & drop a PDF here, or click to select</p>
          </div>
          {compressFile && (
            <ul className="managepdf-files-list">
              <li>{compressFile.name}</li>
            </ul>
          )}
          <button
            onClick={handleCompressUpload}
            className="managepdf-btn"
            style={{
              background: 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)',
            }}
          >
            <FaCompress style={{ marginRight: 8 }} /> Compress File
          </button>
        </div>
      </div>
    </>
  );
};

export default ManagePDFs;

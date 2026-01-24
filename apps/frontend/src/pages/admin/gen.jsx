import { motion } from 'framer-motion';
import { CheckCircle, FileText, UploadCloud } from 'lucide-react';
import { useState } from 'react';

const VAKALATNAMA_URL = '/templates/vakalatnama.docx';

export default function PdfGenerationLanding() {
  const [templateType, setTemplateType] = useState('vakalatnama'); // 'vakalatnama' or 'custom'
  const [templateFile, setTemplateFile] = useState(null);
  const [jsonData, setJsonData] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  // Vakalatnama form state (updated to match all placeholders)
  const [vakForm, setVakForm] = useState({
    courtName: '',
    district: '',
    caseNumber: '',
    year: '',
    appellant: '',
    respondent: '',
    clientName: '',
    advocateName: '',
    date: '',
    month: '',
  });

  // Handle template selection
  const handleTemplateTypeChange = (e) => {
    setTemplateType(e.target.value);
    setTemplateFile(null);
    setError('');
    setDownloadUrl('');
    setJsonData('');
  };

  // Handle file upload
  const handleTemplateChange = (e) => {
    setTemplateFile(e.target.files[0]);
    setError('');
    setDownloadUrl('');
  };

  // Handle vakalatnama form change
  const handleVakFormChange = (e) => {
    setVakForm({ ...vakForm, [e.target.name]: e.target.value });
  };

  const handleJsonChange = (e) => {
    setJsonData(e.target.value);
    setError('');
    setDownloadUrl('');
  };

  // Fetch the vakalatnama template as a File object
  const fetchVakalatnamaFile = async () => {
    const response = await fetch(VAKALATNAMA_URL);
    const blob = await response.blob();
    return new File([blob], 'vakalatnama.docx', { type: blob.type });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let fileToUse = templateFile;
    let dataToSend = {};
    if (templateType === 'vakalatnama') {
      // Fetch the vakalatnama template from public folder
      fileToUse = await fetchVakalatnamaFile();
      // Convert form to JSON
      dataToSend = { ...vakForm };
      // Simple validation
      if (
        !vakForm.courtName ||
        !vakForm.district ||
        !vakForm.caseNumber ||
        !vakForm.year ||
        !vakForm.appellant ||
        !vakForm.respondent ||
        !vakForm.clientName ||
        !vakForm.advocateName ||
        !vakForm.date ||
        !vakForm.month
      ) {
        setError('Please fill all required fields.');
        return;
      }
    } else {
      dataToSend = jsonData;
    }
    if (!fileToUse) {
      setError(
        'Please upload a .docx template or select the Vakalatnama template.'
      );
      return;
    }
    let parsed;
    try {
      parsed =
        templateType === 'vakalatnama' ? dataToSend : JSON.parse(jsonData);
    } catch {
      setError('Invalid JSON data.');
      return;
    }

    const formData = new FormData();
    formData.append('template', fileToUse);
    formData.append('data', JSON.stringify(parsed));

    setLoading(true);
    setError('');
    setProgress(0);

    try {
      const base =
        process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1';
      const token = localStorage.getItem('token');
      const resp = await fetch(`${base}/gen`, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!resp.ok) {
        const body = await resp.json();
        throw new Error(body.error || 'Generation failed');
      }
      setProgress(100);
      const { url } = await resp.json();
      setDownloadUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pdfgen-bg">
      <style>{`
        .pdfgen-bg {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .pdfgen-card {
          background: #fff;
          border-radius: 38px;
          box-shadow: 0 8px 32px rgba(30, 64, 175, 0.13), 0 2px 12px rgba(0,0,0,0.07);
          max-width: 850px;
          width: 130%;
          min-height: 600px;
          padding: 64px 48px 48px 48px;
          border: 1.5px solid #e5e7eb;
          display: flex;
          flex-direction: column;
          gap: 48px;
          transition: box-shadow 0.25s, transform 0.22s;
        }
        .pdfgen-card:hover, .pdfgen-card:focus-within {
          box-shadow: 0 16px 48px 0 rgba(99,102,241,0.18), 0 4px 18px rgba(30, 64, 175, 0.18);
          transform: translateY(-6px) scale(1.025);
        }
        .pdfgen-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .pdfgen-title {
          font-size: 2.8rem;
          font-weight: 900;
          color: #1e293b;
          text-align: center;
          margin: 0;
          letter-spacing: -1px;
        }
        .pdfgen-subtitle {
          color: #64748b;
          font-size: 1.25rem;
          text-align: center;
          margin: 0;
        }
        .pdfgen-form {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .pdfgen-label {
          font-size: 1.15rem;
          font-weight: 700;
          color: #334155;
          margin-bottom: 10px;
        }
        .pdfgen-upload {
          display: flex;
          align-items: center;
          gap: 18px;
          border: 2.5px dashed #a5b4fc;
          border-radius: 22px;
          padding: 28px 22px;
          background: #eef2ff;
          cursor: pointer;
          transition: border 0.22s, box-shadow 0.22s, background 0.22s;
          font-size: 1.15rem;
        }
        .pdfgen-upload:hover, .pdfgen-upload:focus {
          border-color: #6366f1;
          background: #e0e7ff;
          box-shadow: 0 2px 12px rgba(99,102,241,0.10);
        }
        .pdfgen-upload input[type="file"] {
          display: none;
        }
        .pdfgen-upload-text {
          color: #64748b;
          font-size: 1.08rem;
        }
        .pdfgen-upload-file {
          color: #1e293b;
          font-weight: 600;
        }
        .pdfgen-textarea {
          width: 100%;
          border: 2px solid #cbd5e1;
          border-radius: 18px;
          padding: 18px;
          font-size: 1.13rem;
          font-family: 'Fira Mono', 'Consolas', monospace;
          background: #f1f5f9;
          color: #1e293b;
          resize: none;
          transition: border 0.22s, box-shadow 0.22s;
          min-height: 120px;
        }
        .pdfgen-textarea:focus {
          border-color: #6366f1;
          outline: none;
          box-shadow: 0 0 0 2px #a5b4fc55;
        }
        .pdfgen-error {
          color: #ef4444;
          font-size: 1.08rem;
          font-weight: 700;
          text-align: center;
        }
        .pdfgen-btn {
          width: 100%;
          padding: 22px 0;
          background: linear-gradient(90deg, #6366f1 0%, #3730a3 100%);
          color: #fff;
          font-size: 1.35rem;
          font-weight: 800;
          border: none;
          border-radius: 18px;
          box-shadow: 0 4px 18px rgba(99,102,241,0.13);
          cursor: pointer;
          transition: background 0.22s, box-shadow 0.22s, transform 0.18s;
          letter-spacing: 0.5px;
        }
        .pdfgen-btn:hover, .pdfgen-btn:focus {
          background: #3730a3;
          outline: none;
          box-shadow: 0 8px 32px rgba(99,102,241,0.18);
          transform: scale(1.03);
        }
        .pdfgen-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .pdfgen-progress-bar {
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          height: 7px;
          background: #c7d2fe;
          border-radius: 0 0 18px 18px;
          overflow: hidden;
        }
        .pdfgen-progress {
          height: 100%;
          background: #6366f1;
          transition: width 0.3s;
        }
        .pdfgen-success {
          margin-top: 28px;
          padding: 22px 24px;
          background: #dcfce7;
          border: 2px solid #bbf7d0;
          border-radius: 18px;
          display: flex;
          align-items: center;
          gap: 18px;
          box-shadow: 0 4px 18px rgba(16,185,129,0.10);
        }
        .pdfgen-success-text {
          color: #166534;
          font-weight: 700;
          font-size: 1.13rem;
        }
        .pdfgen-success-link {
          color: #15803d;
          text-decoration: underline;
          font-weight: 700;
          margin-left: 12px;
          font-size: 1.13rem;
        }
        .pdfgen-template-select {
          display: flex;
          gap: 32px;
          align-items: center;
          justify-content: center;
          margin-bottom: 18px;
        }
        .pdfgen-radio-label {
          font-size: 1.13rem;
          font-weight: 600;
          color: #334155;
          display: flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
        }
        .pdfgen-radio {
          accent-color: #6366f1;
          width: 1.1em;
          height: 1.1em;
        }
        .pdfgen-vakalat-link {
          color: #6366f1;
          text-decoration: underline;
          font-size: 1.01rem;
          margin-left: 8px;
        }
        .pdfgen-form-row {
          display: flex;
          gap: 18px;
        }
        .pdfgen-form-col {
          flex: 1;
        }
        .pdfgen-form-input, .pdfgen-form-textarea {
          width: 100%;
          border: 2px solid #cbd5e1;
          border-radius: 12px;
          padding: 12px 14px;
          font-size: 1.08rem;
          background: #f1f5f9;
          color: #1e293b;
          margin-bottom: 10px;
          transition: border 0.22s, box-shadow 0.22s;
        }
        .pdfgen-form-input:focus, .pdfgen-form-textarea:focus {
          border-color: #6366f1;
          outline: none;
          box-shadow: 0 0 0 2px #a5b4fc55;
        }
        .pdfgen-form-label {
          font-size: 1rem;
          font-weight: 600;
          color: #334155;
          margin-bottom: 4px;
          display: block;
        }
        @media (max-width: 900px) {
          .pdfgen-card {
            padding: 18px 2vw 18px 2vw;
            max-width: 98vw;
            min-height: 0;
          }
        }
        @media (max-width: 600px) {
          .pdfgen-card {
            padding: 10px 2vw 10px 2vw;
            max-width: 99vw;
            min-height: 0;
          }
          .pdfgen-title {
            font-size: 2rem;
          }
          .pdfgen-btn {
            font-size: 1.1rem;
            padding: 15px 0;
          }
        }
      `}</style>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="pdfgen-card"
      >
        <div className="pdfgen-header">
          <FileText color="#6366f1" size={52} />
          <h1 className="pdfgen-title">Auto Document Generation</h1>
          <p className="pdfgen-subtitle">
            Generate professional documents from your templates in seconds.
          </p>
        </div>
        {/* Template selection UI */}
        <div className="pdfgen-template-select">
          <label className="pdfgen-radio-label">
            <input
              type="radio"
              className="pdfgen-radio"
              value="vakalatnama"
              checked={templateType === 'vakalatnama'}
              onChange={handleTemplateTypeChange}
            />
            Use Vakalatnama Template
            <a
              href={VAKALATNAMA_URL}
              download
              className="pdfgen-vakalat-link"
              tabIndex={-1}
            >
              (Preview/Download)
            </a>
          </label>
          <label className="pdfgen-radio-label">
            <input
              type="radio"
              className="pdfgen-radio"
              value="custom"
              checked={templateType === 'custom'}
              onChange={handleTemplateTypeChange}
            />
            Upload Custom Template
          </label>
        </div>
        <form onSubmit={handleSubmit} className="pdfgen-form">
          {/* Only show file input if custom template is selected */}
          {templateType === 'custom' && (
            <div>
              <label className="pdfgen-label">Upload .docx Template</label>
              <div
                className="pdfgen-upload"
                onClick={() => document.getElementById('templateInput').click()}
                tabIndex={0}
                role="button"
                aria-label="Upload .docx Template"
                onKeyDown={(e) =>
                  (e.key === 'Enter' || e.key === ' ') &&
                  document.getElementById('templateInput').click()
                }
              >
                <UploadCloud color="#6366f1" size={36} />
                {templateFile ? (
                  <span className="pdfgen-upload-file">
                    {templateFile.name}
                  </span>
                ) : (
                  <span className="pdfgen-upload-text">
                    Click or tap to select a .docx file
                  </span>
                )}
                <input
                  id="templateInput"
                  type="file"
                  accept=".docx"
                  onChange={handleTemplateChange}
                />
              </div>
            </div>
          )}
          {/* Vakalatnama form fields (updated) */}
          {templateType === 'vakalatnama' && (
            <div>
              <div className="pdfgen-form-row">
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Court Name *</label>
                  <input
                    type="text"
                    name="courtName"
                    className="pdfgen-form-input"
                    value={vakForm.courtName}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">District *</label>
                  <input
                    type="text"
                    name="district"
                    className="pdfgen-form-input"
                    value={vakForm.district}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
              </div>
              <div className="pdfgen-form-row">
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Case Number *</label>
                  <input
                    type="text"
                    name="caseNumber"
                    className="pdfgen-form-input"
                    value={vakForm.caseNumber}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Year *</label>
                  <input
                    type="text"
                    name="year"
                    className="pdfgen-form-input"
                    value={vakForm.year}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
              </div>
              <div className="pdfgen-form-row">
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Appellant *</label>
                  <input
                    type="text"
                    name="appellant"
                    className="pdfgen-form-input"
                    value={vakForm.appellant}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Respondent *</label>
                  <input
                    type="text"
                    name="respondent"
                    className="pdfgen-form-input"
                    value={vakForm.respondent}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
              </div>
              <div className="pdfgen-form-row">
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Client Name *</label>
                  <input
                    type="text"
                    name="clientName"
                    className="pdfgen-form-input"
                    value={vakForm.clientName}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Advocate Name *</label>
                  <input
                    type="text"
                    name="advocateName"
                    className="pdfgen-form-input"
                    value={vakForm.advocateName}
                    onChange={handleVakFormChange}
                    required
                  />
                </div>
              </div>
              <div className="pdfgen-form-row">
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Date *</label>
                  <input
                    type="text"
                    name="date"
                    className="pdfgen-form-input"
                    value={vakForm.date}
                    onChange={handleVakFormChange}
                    placeholder="e.g. 25-07-2025"
                    required
                  />
                </div>
                <div className="pdfgen-form-col">
                  <label className="pdfgen-form-label">Month *</label>
                  <input
                    type="text"
                    name="month"
                    className="pdfgen-form-input"
                    value={vakForm.month}
                    onChange={handleVakFormChange}
                    placeholder="e.g. July"
                    required
                  />
                </div>
              </div>
            </div>
          )}
          {/* JSON textarea for custom template */}
          {templateType === 'custom' && (
            <div>
              <label className="pdfgen-label">Merge JSON Data</label>
              <textarea
                rows={8}
                value={jsonData}
                onChange={handleJsonChange}
                placeholder='e.g. { "firstName": "John", "orderId": 1234 }'
                className="pdfgen-textarea"
              />
            </div>
          )}
          {error && <p className="pdfgen-error">{error}</p>}
          <div style={{ position: 'relative' }}>
            <button type="submit" disabled={loading} className="pdfgen-btn">
              {loading
                ? progress < 100
                  ? `Uploading… ${progress}%`
                  : 'Processing…'
                : 'Generate Document'}
            </button>
            {loading && (
              <div className="pdfgen-progress-bar">
                <div
                  className="pdfgen-progress"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        </form>
        {downloadUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="pdfgen-success"
          >
            <CheckCircle color="#22c55e" size={32} />
            <div>
              <span className="pdfgen-success-text">
                Your document is ready!
              </span>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pdfgen-success-link"
              >
                Download PDF
              </a>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { CheckCircle, FileText, UploadCloud } from 'lucide-react';
import { useState } from 'react';

export default function PdfGenerationLanding() {
  const [templateFile, setTemplateFile] = useState(null);
  const [jsonData, setJsonData] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const handleTemplateChange = (e) => {
    setTemplateFile(e.target.files[0]);
    setError('');
    setDownloadUrl('');
  };

  const handleJsonChange = (e) => {
    setJsonData(e.target.value);
    setError('');
    setDownloadUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!templateFile) {
      setError('Please upload a .docx template.');
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(jsonData);
    } catch {
      setError('Invalid JSON data.');
      return;
    }

    const formData = new FormData();
    formData.append('template', templateFile);
    formData.append('data', JSON.stringify(parsed));

    setLoading(true);
    setError('');
    setProgress(0);

    try {
      const base = process.env.REACT_APP_API_URL.replace(/\/+$/, '');
      const resp = await fetch(`${base}/gen`, {
        method: 'POST',
        body: formData,
      });
      if (!resp.ok) {
        const body = await resp.json();
        throw new Error(body.error || 'Generation failed');
      }

      // Mark progress complete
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl shadow-lg max-w-2xl w-full p-6 space-y-6"
      >
        <h1 className="text-3xl font-bold text-center text-indigo-600">
          <FileText className="inline-block mr-2" />
          Auto Document Generator
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Upload .docx Template
          </label>
          <div
            className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-indigo-500"
            onClick={() => document.getElementById('templateInput').click()}
          >
            <UploadCloud className="text-gray-400 mr-2" size={32} />
            {templateFile ? (
              <span className="text-gray-700">{templateFile.name}</span>
            ) : (
              <span className="text-gray-500">
                Click to select a .docx file
              </span>
            )}
            <input
              id="templateInput"
              type="file"
              accept=".docx"
              onChange={handleTemplateChange}
              className="hidden"
            />
          </div>

          <label className="block text-sm font-medium text-gray-700">
            Merge JSON Data
          </label>
          <textarea
            rows={6}
            value={jsonData}
            onChange={handleJsonChange}
            placeholder='e.g. { "firstName": "John", "orderId": 1234 }'
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="relative">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading
                ? progress < 100
                  ? `Uploading… ${progress}%`
                  : 'Processing…'
                : 'Generate Document'}
            </button>
            {loading && (
              <div className="absolute left-0 bottom-0 w-full h-1 bg-indigo-200 rounded-b-lg overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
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
            className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center"
          >
            <CheckCircle className="text-green-600 mr-2" size={24} />
            <div>
              <p className="text-green-800 font-medium">
                Your document is ready!
              </p>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 underline"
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

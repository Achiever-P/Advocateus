import axios from 'axios';
import { useState } from 'react';
import { toast } from 'react-hot-toast';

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
      const base = process.env.REACT_APP_API_URL.replace(/\/+$/, '');
      const res = await axios.post(`${base}/convert`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total);
          setProgress(percent);
        },
      });

      setConvertedUrl(res.data.convertedUrl);
      toast.success('Converted successfully!');
    } catch (err) {
      console.error('Conversion error:', err);
      toast.error('Conversion failed');
    } finally {
      setLoading(false);
      setProgress(100);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white shadow rounded mt-10">
      <h2 className="text-2xl font-bold mb-4">Convert Office File to PDF</h2>

      <input
        type="file"
        onChange={(e) => {
          setFile(e.target.files[0]);
          setProgress(0);
          setConvertedUrl('');
        }}
        className="block mb-4"
      />

      <button
        onClick={handleUpload}
        disabled={loading}
        className={`mt-2 px-4 py-2 rounded text-white ${
          loading
            ? 'bg-gray-500 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {loading
          ? progress < 100
            ? `Uploading… ${progress}%`
            : 'Processing…'
          : 'Convert'}
      </button>

      {loading && (
        <div className="w-full bg-gray-200 rounded-full h-2 mt-4 overflow-hidden">
          <div
            className="h-2 bg-blue-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {convertedUrl && (
        <p className="mt-4 text-green-600">
          Download PDF:{' '}
          <a
            href={convertedUrl}
            className="underline"
            target="_blank"
            rel="noreferrer"
          >
            View
          </a>
        </p>
      )}
    </div>
  );
};

export default ConvertPDF;

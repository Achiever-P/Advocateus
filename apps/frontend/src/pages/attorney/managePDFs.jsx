import axios from 'axios';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';

const BACKEND_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';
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
      const res = await axios.post(`${BACKEND_URL}${endpoint}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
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
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-8">📁 Manage Your PDFs</h2>

      {uploadProgress > 0 && (
        <div className="w-full bg-gray-200 h-4 rounded mb-6">
          <div
            className="bg-blue-600 h-4 rounded"
            style={{ width: `${uploadProgress}%` }}
          ></div>
        </div>
      )}

      <div className="mb-10">
        <h3 className="text-2xl font-semibold mb-2">🔗 Merge PDFs</h3>
        <div
          {...getMergeRootProps()}
          className="border border-dashed p-4 rounded cursor-pointer bg-white"
        >
          <input {...getMergeInputProps()} />
          <p>Drag & drop PDFs here, or click to select</p>
        </div>
        <button
          onClick={handleMergeUpload}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Merge Files
        </button>
      </div>

      <div className="mb-10">
        <h3 className="text-2xl font-semibold mb-2">✂️ Split PDF</h3>
        <div
          {...getSplitRootProps()}
          className="border border-dashed p-4 rounded cursor-pointer bg-white"
        >
          <input {...getSplitInputProps()} />
          <p>Drag & drop a PDF here, or click to select</p>
        </div>
        <button
          onClick={handleSplitUpload}
          className="mt-4 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        >
          Split File
        </button>
      </div>

      <div>
        <h3 className="text-2xl font-semibold mb-2">📉 Compress PDF</h3>
        <div
          {...getCompressRootProps()}
          className="border border-dashed p-4 rounded cursor-pointer bg-white"
        >
          <input {...getCompressInputProps()} />
          <p>Drag & drop a PDF here, or click to select</p>
        </div>
        <button
          onClick={handleCompressUpload}
          className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Compress File
        </button>
      </div>
    </div>
  );
};

export default ManagePDFs;

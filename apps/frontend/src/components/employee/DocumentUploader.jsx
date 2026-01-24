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
        title: file.name, // you can change this to a user‐entered title
        uploadedBy: 'devUser123', // replace with actual user ID when you have auth
        // If you want to send sharedWith, do:
        // sharedWith: JSON.stringify(['userA', 'userB']),
      };

      try {
        // Call our service which does POST /documents/upload
        const document = await documentService.uploadDocument(file, extra);

        toast.success(
          <span>
            ✅ Uploaded <strong>{file.name}</strong>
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
        toast.error(`❌ Failed to upload ${file.name}`);
        console.error(err);
      }
    });

    await Promise.all(uploadPromises);
    setSelectedFiles([]);
    setIsUploading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md mt-10">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
        <FiUploadCloud className="mr-2 text-blue-600" /> Upload Documents
      </h2>

      <div className="flex flex-col gap-4">
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-700
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-lg file:border-0
                     file:text-sm file:font-semibold
                     file:bg-blue-50 file:text-blue-700
                     hover:file:bg-blue-100"
        />

        <button
          onClick={handleUpload}
          disabled={isUploading}
          className="px-5 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Uploading...' : 'Upload Selected Files'}
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <ul className="mt-4 text-sm text-gray-700 list-disc pl-5">
          {selectedFiles.map((file, idx) => (
            <li key={idx}>{file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default DocumentUploadForm;

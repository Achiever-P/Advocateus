// src/pages/DocumentPage.jsx
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import CommentsSection from '../components/CommentsSection';
import RealTimeEditor from '../components/RealTimeEditor';

const DocumentPage = () => {
  const { docId } = useParams();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto px-4 py-8"
    >
      {/* Header */}
      <motion.h2
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="text-3xl font-serif font-bold text-gray-800 mb-6 text-center sm:text-left"
      >
        Editing Document:
        <span className="font-mono text-indigo-600 break-all ml-2">
          {docId}
        </span>
      </motion.h2>

      {/* Editor Card */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="bg-white border border-gray-200 rounded-lg shadow-md p-6 mb-8"
      >
        <h3 className="text-xl font-semibold text-gray-700 mb-4">
          Live Editor
        </h3>
        <RealTimeEditor documentId={docId} />
      </motion.div>

      {/* Comments Card */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.6 }}
        className="bg-white border border-gray-200 rounded-lg shadow-md p-6"
      >
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Comments</h3>
        <CommentsSection documentId={docId} />
      </motion.div>
    </motion.div>
  );
};

export default DocumentPage;

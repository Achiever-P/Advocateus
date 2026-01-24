import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { FiEdit3, FiMessageCircle, FiUsers } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { db } from '../components/firebase'; // Adjust path based on actual location

const RealTimeCollaborationLanding = () => {
  const navigate = useNavigate();

  const handleGetStarted = async () => {
    try {
      // Create a new Firestore document with a random ID
      const newDocRef = doc(db, 'documents', crypto.randomUUID());
      await setDoc(newDocRef, {
        title: 'Untitled Document',
        content: '',
        createdAt: new Date(),
      });
      // Navigate to the newly created document page
      navigate(`/documents/${newDocRef.id}`);
    } catch (error) {
      console.error('Error creating new document:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center">
      <div className="container mx-auto px-4 py-10 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl font-bold text-gray-800 mb-4"
        >
          Collaborate in Real-Time
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-xl text-gray-600 mb-10"
        >
          Edit, comment, and review documents simultaneously with your team.
        </motion.p>

        <div className="flex justify-center gap-10 flex-wrap">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-white shadow-xl rounded-2xl p-6 w-72"
          >
            <FiEdit3 className="mx-auto text-4xl text-purple-500 mb-3" />
            <h3 className="text-2xl font-semibold mb-2">Live Editing</h3>
            <p className="text-gray-500">
              Make real-time changes with instant updates.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-white shadow-xl rounded-2xl p-6 w-72"
          >
            <FiMessageCircle className="mx-auto text-4xl text-blue-500 mb-3" />
            <h3 className="text-2xl font-semibold mb-2">Instant Comments</h3>
            <p className="text-gray-500">
              Provide feedback and discuss without delays.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-white shadow-xl rounded-2xl p-6 w-72"
          >
            <FiUsers className="mx-auto text-4xl text-green-500 mb-3" />
            <h3 className="text-2xl font-semibold mb-2">Team Visibility</h3>
            <p className="text-gray-500">
              See who is viewing or editing documents right now.
            </p>
          </motion.div>
        </div>

        <motion.button
          onClick={handleGetStarted}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-10 px-8 py-3 bg-purple-500 text-white rounded-full text-lg shadow-lg hover:bg-purple-600"
        >
          Start Collaborating
        </motion.button>
      </div>
    </div>
  );
};

export default RealTimeCollaborationLanding;

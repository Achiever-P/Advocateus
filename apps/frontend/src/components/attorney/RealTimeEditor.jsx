// src/components/RealTimeEditor.jsx
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

const RealTimeEditor = ({ documentId }) => {
  const [content, setContent] = useState('');

  useEffect(() => {
    const docRef = doc(db, 'documents', documentId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setContent(docSnap.data().content);
      }
    });
    return () => unsubscribe();
  }, [documentId]);

  const handleChange = async (e) => {
    const newValue = e.target.value;
    setContent(newValue);
    const docRef = doc(db, 'documents', documentId);
    await updateDoc(docRef, { content: newValue });
  };

  return (
    <div className="flex flex-col">
      <textarea
        value={content}
        onChange={handleChange}
        placeholder="Start typing here..."
        className="w-full h-60 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none text-gray-800"
      />
      <div className="mt-2 text-sm text-gray-500 text-right">
        {content.length} character{content.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default RealTimeEditor;

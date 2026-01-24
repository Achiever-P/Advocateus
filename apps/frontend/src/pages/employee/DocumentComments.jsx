import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

const DocumentComments = ({ docId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (!docId) return;

    const unsub = onSnapshot(
      collection(db, `documents/${docId}/comments`),
      (snapshot) => {
        const liveComments = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setComments(liveComments);
      }
    );

    return () => unsub(); // cleanup
  }, [docId]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    await addDoc(collection(db, `documents/${docId}/comments`), {
      user: 'Anonymous', // Replace with actual user if needed
      text: newComment,
      timestamp: serverTimestamp(),
    });

    setNewComment('');
  };

  return (
    <div className="p-4 border rounded bg-white shadow mt-6">
      <h2 className="text-xl font-bold mb-4">💬 Comments</h2>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-100 p-2 rounded">
            <strong>{comment.user}</strong>: {comment.text}
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 border p-2 rounded"
        />
        <button
          onClick={handleAddComment}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Post
        </button>
      </div>
    </div>
  );
};

export default DocumentComments;

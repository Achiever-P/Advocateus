// src/components/CommentsSection.jsx
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { db } from '../firebase';

const CommentsSection = ({ documentId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const inputRef = useRef();

  useEffect(() => {
    const commentsQuery = query(
      collection(db, 'documents', documentId, 'comments'),
      orderBy('createdAt', 'asc')
    );
    const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setComments(docs);
    });
    return () => unsubscribe();
  }, [documentId]);

  const submitComment = async () => {
    if (!newComment.trim()) return;
    await addDoc(collection(db, 'documents', documentId, 'comments'), {
      content: newComment.trim(),
      createdAt: serverTimestamp(),
    });
    setNewComment('');
    inputRef.current.focus();
  };

  return (
    <div className="flex flex-col">
      {/* Scrollable comment list */}
      <div className="max-h-64 overflow-y-auto space-y-3 mb-4">
        {comments.length === 0 ? (
          <p className="text-gray-500 italic">No comments yet…</p>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className="bg-gray-50 border border-gray-200 rounded-md p-3"
            >
              <p className="text-gray-800">{c.content}</p>
            </div>
          ))
        )}
      </div>

      {/* Input & button */}
      <div className="flex space-x-2">
        <input
          ref={inputRef}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') submitComment();
          }}
          placeholder="Write a comment…"
          className="flex-1 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <button
          onClick={submitComment}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
        >
          Post
        </button>
      </div>
    </div>
  );
};

export default CommentsSection;

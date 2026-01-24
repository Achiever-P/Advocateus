// CommentsSection.jsx
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from './firebase';

const CommentsSection = ({ documentId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'documents', documentId, 'comments'),
      orderBy('createdAt')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [documentId]);

  const submitComment = async () => {
    await addDoc(collection(db, 'documents', documentId, 'comments'), {
      content: newComment,
      createdAt: new Date(),
      authorId: 'user_id',
    });
    setNewComment('');
  };

  return (
    <div className="p-4 border rounded shadow">
      <div className="comments-list mb-4">
        {comments.map((c) => (
          <div key={c.id}>{c.content}</div>
        ))}
      </div>
      <input
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
        placeholder="Write a comment..."
        className="border rounded p-2 w-full"
      />
      <button
        onClick={submitComment}
        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
      >
        Comment
      </button>
    </div>
  );
};

export default CommentsSection;

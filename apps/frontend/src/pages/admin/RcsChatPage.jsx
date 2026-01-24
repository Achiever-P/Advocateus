// src/pages/admin/RcsChatPage.jsx
import React from 'react';
import RcsChatRoom from '../../components/attorney/shared/RcsChatRoom';
import { useAuth } from '../../context/client/AuthContext';

const RcsChatPage = () => {
  const { currentUser } = useAuth();
  return (
    <div style={{ padding: 24 }}>
      <h2>Real-Time Communication System</h2>
      <RcsChatRoom
        currentUser={currentUser}
        onClose={() => window.history.back()}
      />
    </div>
  );
};

export default RcsChatPage;

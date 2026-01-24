// src/pages/VerifyEmail.jsx

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const [message, setMessage] = useState('Verifying...');

  useEffect(() => {
    axios
      .get(`/api/v1/auth/verify-email/${token}`)
      .then((res) => setMessage(res.data.message))
      .catch((err) => {
        const msg = err.response?.data?.message || 'Verification failed.';
        setMessage(msg);
      });
  }, [token]);

  return (
    <div className="min-h-screen flex justify-center items-center">
      <div className="text-xl font-semibold">{message}</div>
    </div>
  );
};

export default VerifyEmail;

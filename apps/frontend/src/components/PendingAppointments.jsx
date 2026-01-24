import React, { useEffect, useState } from 'react';
import api from '../config/api.js';

const PendingAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    api
      .get('/v1/attorney/requests')
      .then((res) => {
        console.log('Appointments response:', res.data);
        setAppointments(res.data);
      })
      .catch((err) => {
        console.error('Error fetching appointments:', err);
        setError(err.response?.data?.error || 'Failed to fetch requests');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Pending Appointment Requests</h2>
        <div className="border p-3 mb-2 rounded shadow">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Pending Appointment Requests</h2>
        <div className="border p-3 mb-2 rounded shadow">
          <p style={{ color: 'red' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Pending Appointment Requests</h2>
      {appointments.length === 0 ? (
        <div className="border p-3 mb-2 rounded shadow">
          <p>No pending appointment requests found.</p>
        </div>
      ) : (
        appointments.map((appt, idx) => (
          <div key={idx} className="border p-3 mb-2 rounded shadow">
            <p>
              <strong>Client:</strong> {appt.clientName}
            </p>
            <p>
              <strong>Time:</strong> {new Date(appt.time).toLocaleString()}
            </p>
            <p>
              <strong>Type:</strong> {appt.type}
            </p>
            <p>
              <strong>Status:</strong> {appt.status}
            </p>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleAccept(appt._id)}
                className="bg-green-500 text-white px-3 py-1 rounded"
              >
                Accept
              </button>
              <button
                onClick={() => handleDecline(appt._id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Decline
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  function handleAccept(id) {
    api
      .post(`/v1/attorney/requests/${id}/accept`)
      .then(() => window.location.reload())
      .catch(console.error);
  }

  function handleDecline(id) {
    api
      .post(`/v1/attorney/requests/${id}/reject`)
      .then(() => window.location.reload())
      .catch(console.error);
  }
};

export default PendingAppointments;

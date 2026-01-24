import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const API = process.env.REACT_APP_API_URL;

const TimeTracking = () => {
  const { currentUser } = useAuth();
  const [message, setMessage] = useState('');
  const [workTimes, setWorkTimes] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);

  const clockIn = async () => {
    const res = await fetch(`${API}/clock-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId: currentUser.employeeId }),
    });
    const data = await res.json();
    setMessage(data.message);
  };

  const clockOut = async () => {
    const res = await fetch(`${API}/clock-out`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId: currentUser.employeeId }),
    });
    const data = await res.json();
    setMessage(data.message);
  };

  const submitLeave = async (e) => {
    e.preventDefault();
    const form = e.target;
    const body = {
      employeeId: currentUser.employeeId,
      startDate: form.startDate.value,
      endDate: form.endDate.value,
      reason: form.reason.value,
    };
    const res = await fetch(`${API}/leave-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setMessage(data.message);
  };

  return (
    <div>
      <h2>Time Tracking ({currentUser.role})</h2>
      <button onClick={clockIn}>Clock In</button>
      <button onClick={clockOut}>Clock Out</button>

      <form onSubmit={submitLeave}>
        <h3>Leave Request</h3>
        <input name="startDate" type="date" required />
        <input name="endDate" type="date" required />
        <input name="reason" type="text" placeholder="Reason" required />
        <button type="submit">Submit Leave</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
};

export default TimeTracking;

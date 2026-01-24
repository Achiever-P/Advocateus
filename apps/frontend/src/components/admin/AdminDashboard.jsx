import React, { useState } from 'react';

const API = process.env.REACT_APP_API_URL;

const AdminDashboard = () => {
  const [employeeId, setEmployeeId] = useState('');
  const [records, setRecords] = useState(null);

  const fetchData = async () => {
    const res = await fetch(`${API}/admin/employee/${employeeId}/work-times`);
    const data = await res.json();
    setRecords(data);
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <input
        value={employeeId}
        onChange={(e) => setEmployeeId(e.target.value)}
        placeholder="Enter Employee ID"
      />
      <button onClick={fetchData}>Fetch</button>

      {records && (
        <>
          <h3>Clock Records</h3>
          <ul>
            {records.workTimes.map((w, i) => (
              <li key={i}>
                In: {new Date(w.clockIn).toLocaleString()} — Out:{' '}
                {w.clockOut ? new Date(w.clockOut).toLocaleString() : 'N/A'}
              </li>
            ))}
          </ul>
          <h3>Leave Requests</h3>
          <ul>
            {records.leaveRequests.map((l, i) => (
              <li key={i}>
                {l.startDate.slice(0, 10)} to {l.endDate.slice(0, 10)}:{' '}
                {l.reason} ({l.status})
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

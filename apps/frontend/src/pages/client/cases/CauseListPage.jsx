import React, { useState, useEffect } from 'react';
import '../../../styles/pages/dashboard.css';
import { FaArrowLeft } from 'react-icons/fa';

const CauseListPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setCases([
        {
          id: 'CIV-2025-001',
          title: 'Smith v. Johnson',
          court: 'Supreme Court',
          date: '2025-05-15',
          status: 'Scheduled',
          judge: 'Hon. Robert Greene',
          time: '10:30 AM',
        },
        {
          id: 'CRM-2025-042',
          title: 'State v. Williams',
          court: 'District Court',
          date: '2025-05-12',
          status: 'Scheduled',
          judge: 'Hon. Maria Rodriguez',
          time: '9:00 AM',
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="dashboard-page">
      <FaArrowLeft
        style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }}
        onClick={() => window.history.back()}
      />
      <div className="dashboard-header">
        <h1>Cause List</h1>
      </div>
      <div className="dashboard-grid">
        {loading ? (
          <div className="empty-message">Loading cause list...</div>
        ) : cases.length === 0 ? (
          <div className="empty-message">No cases in cause list.</div>
        ) : (
          cases.map((item) => (
            <div className="dashboard-card" key={item.id}>
              <div className="card-header">
                <h3>{item.title}</h3>
                <span className={`case-status ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
              </div>
              <div className="card-content">
                <p>
                  <strong>Court:</strong> {item.court}
                </p>
                <p>
                  <strong>Judge:</strong> {item.judge}
                </p>
                <p>
                  <strong>Date:</strong> {item.date}
                </p>
                <p>
                  <strong>Time:</strong> {item.time}
                </p>
                <p>
                  <strong>Case ID:</strong> {item.id}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CauseListPage;

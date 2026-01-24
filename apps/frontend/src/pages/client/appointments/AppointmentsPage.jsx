import React, { useState, useEffect } from 'react';
import '../../../styles/pages/dashboard.css';
import ClientNavbar from '../../../components/navbars/ClientNavbar';

const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setAppointments([
        {
          id: 'appt-001',
          lawyer: 'Sarah Johnson',
          specialty: 'Family Law',
          date: '2025-05-10',
          time: '10:00 AM',
          status: 'confirmed',
        },
        {
          id: 'appt-002',
          lawyer: 'Michael Chen',
          specialty: 'Property Law',
          date: '2025-04-15',
          time: '2:30 PM',
          status: 'completed',
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    // Removed <ClientNavbar /> to prevent double navbar
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Appointments</h1>
      </div>
      <div className="dashboard-grid">
        {loading ? (
          <div className="empty-message">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="empty-message">No appointments found.</div>
        ) : (
          appointments.map((appt) => (
            <div className="dashboard-card" key={appt.id}>
              <div className="card-header">
                <h3>{appt.lawyer}</h3>
                <span className={`appointment-status ${appt.status}`}>
                  {appt.status}
                </span>
              </div>
              <div className="card-content">
                <p>
                  <strong>Specialty:</strong> {appt.specialty}
                </p>
                <p>
                  <strong>Date:</strong> {appt.date}
                </p>
                <p>
                  <strong>Time:</strong> {appt.time}
                </p>
                <p>
                  <strong>Appointment ID:</strong> {appt.id}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AppointmentsPage;

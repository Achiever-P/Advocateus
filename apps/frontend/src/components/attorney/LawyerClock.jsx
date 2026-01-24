import { useEffect, useState } from 'react';
import {
  FaCalendarAlt,
  FaClock,
  FaHistory,
  FaSignInAlt,
  FaSignOutAlt,
  FaUserClock,
  FaUserTie,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../AuthContext';

const API_BASE = (
  process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1'
).replace(/\/+$/, '');

// ————— Styled Components —————

const TimeTrackingContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  h1 {
    font-size: 2rem;
    color: #2c3e50;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
`;

const Tabs = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid #e2e8f0;
`;

const Tab = styled.button`
  padding: 0.75rem 1.5rem;
  background: ${({ active }) => (active ? '#f1f5f9' : 'transparent')};
  border: none;
  border-radius: 8px 8px 0 0;
  font-weight: 600;
  color: ${({ active }) => (active ? '#2c3e50' : '#64748b')};
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  &:hover {
    background: #f1f5f9;
    color: #2c3e50;
  }
`;

const ContentCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const TimeDisplay = styled.div`
  font-size: 1.5rem;
  text-align: center;
  margin: 2rem 0;
  font-weight: 600;
  color: #2c3e50;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
`;

const ClockButton = styled.button`
  padding: 1rem 2rem;
  font-size: 1.25rem;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 auto;
  transition: all 0.2s ease;
  background: ${({ isClockedIn, disabled }) =>
    disabled ? '#95a5a6' : isClockedIn ? '#e74c3c' : '#2ecc71'};
  color: white;
  opacity: ${({ disabled }) => (disabled ? 0.7 : 1)};

  &:hover {
    transform: ${({ disabled }) => (disabled ? 'none' : 'translateY(-2px)')};
    box-shadow: ${({ disabled }) =>
      disabled ? 'none' : '0 4px 12px rgba(0,0,0,0.1)'};
    background: ${({ isClockedIn, disabled }) =>
      disabled ? '#95a5a6' : isClockedIn ? '#c0392b' : '#27ae60'};
  }
`;

const StatusMessage = styled.div`
  padding: 1rem;
  margin: 1rem 0;
  border-radius: 8px;
  background: ${({ type }) =>
    type === 'error' ? '#fdecea' : type === 'success' ? '#edf7ed' : '#e3f2fd'};
  color: ${({ type }) =>
    type === 'error' ? '#d32f2f' : type === 'success' ? '#1e4620' : '#1565c0'};
  text-align: center;
`;

const LeaveRequestForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    label {
      font-weight: 600;
      color: #475569;
    }
    input,
    select,
    textarea {
      padding: 0.75rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 1rem;
      &:focus {
        outline: none;
        border-color: #3498db;
        box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
      }
    }
  }
  .submit-btn {
    padding: 1rem;
    background: ${({ disabled }) => (disabled ? '#95a5a6' : '#3498db')};
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    transition: all 0.2s ease;
    opacity: ${({ disabled }) => (disabled ? 0.7 : 1)};
    &:hover {
      background: ${({ disabled }) => (disabled ? '#95a5a6' : '#2980b9')};
    }
  }
`;

const TimeRecordsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 1.5rem;
  th,
  td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }
  th {
    background: #f8fafc;
    font-weight: 600;
    color: #475569;
  }
`;

// ————— Helpers —————

function calculateHours(startDate, endDate) {
  if (!endDate || !startDate) return 'N/A';

  // Ensure we're working with Date objects
  const start = startDate instanceof Date ? startDate : new Date(startDate);
  const end = endDate instanceof Date ? endDate : new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'N/A';

  const diffMs = end - start;
  if (diffMs < 0) return 'N/A';

  const hrs = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hrs}h ${mins}m`;
}

// — Component —
const LawyerClock = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const employeeId = currentUser?.employeeId;

  const [activeTab, setActiveTab] = useState('clock');
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeRecords, setTimeRecords] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isAdmin, setIsAdmin] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    startDate: '',
    endDate: '',
    leaveType: 'vacation',
    reason: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  // tick clock
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // initial data load
  useEffect(() => {
    if (!employeeId) return;
    const token = localStorage.getItem('accessToken');
    async function load() {
      setIsLoading(true);
      try {
        // clock status
        let res = await fetch(
          `${API_BASE}/time/clock-status?employeeId=${employeeId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || 'Failed to fetch clock status');
        }
        let j = await res.json();
        setIsClockedIn(j.isClockedIn);

        // time records
        res = await fetch(
          `${API_BASE}/time/time-records?employeeId=${employeeId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || 'Failed to fetch time records');
        }
        const raw = await res.json();
        const arr = Array.isArray(raw) ? raw : raw.workTimes || [];
        setTimeRecords(
          arr.map((e) => ({
            id: e._id,
            date: new Date(e.clockIn).toLocaleDateString(),
            clockIn: new Date(e.clockIn).toLocaleTimeString(),
            clockOut: e.clockOut
              ? new Date(e.clockOut).toLocaleTimeString()
              : '--',
            clockInDate: new Date(e.clockIn),
            clockOutDate: e.clockOut ? new Date(e.clockOut) : null,
          }))
        );

        // leave requests
        res = await fetch(
          `${API_BASE}/time/leave-requests?employeeId=${employeeId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(
            errorData.message || 'Failed to fetch leave requests'
          );
        }
        const rawLeaves = await res.json();
        const leavesArr = Array.isArray(rawLeaves)
          ? rawLeaves
          : rawLeaves.leaveRequests || [];
        setLeaveRequests(
          leavesArr.map((l) => ({
            id: l._id,
            startDate: new Date(l.startDate).toLocaleDateString(),
            endDate: new Date(l.endDate).toLocaleDateString(),
            type: l.leaveType,
            reason: l.reason,
            status: l.status,
          }))
        );
      } catch (err) {
        console.error('Error loading data:', err);
        setMessage({ text: err.message, type: 'error' });
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [employeeId]);

  // clock in/out
  const handleClockInOut = async () => {
    if (!employeeId) {
      setMessage({ text: 'No employeeId', type: 'error' });
      return;
    }

    // Prevent multiple rapid clicks
    const button = document.querySelector('[data-clock-button]');
    if (button) {
      button.disabled = true;
      setTimeout(() => {
        button.disabled = false;
      }, 2000);
    }

    const token = localStorage.getItem('accessToken');
    const endpoint = isClockedIn ? 'clock-out' : 'clock-in';
    try {
      const res = await fetch(`${API_BASE}/time/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ employeeId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.message);

      setIsClockedIn(!isClockedIn);
      setMessage({ text: json.message, type: 'success' });

      const e = json.entry;
      const fmt = {
        id: e._id,
        date: new Date(e.clockIn).toLocaleDateString(),
        clockIn: new Date(e.clockIn).toLocaleTimeString(),
        clockOut: e.clockOut ? new Date(e.clockOut).toLocaleTimeString() : '--',
        clockInDate: new Date(e.clockIn),
        clockOutDate: e.clockOut ? new Date(e.clockOut) : null,
      };
      setTimeRecords((tr) =>
        !isClockedIn ? [fmt, ...tr] : tr.map((r) => (r.id === fmt.id ? fmt : r))
      );
    } catch (err) {
      console.error('Clock error:', err);
      setMessage({ text: err.message, type: 'error' });
    }
  };

  // submit leave with optimistic insert
  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    if (!employeeId) {
      setMessage({ text: 'No employeeId', type: 'error' });
      return;
    }

    // Validate form data
    if (!leaveForm.startDate || !leaveForm.endDate || !leaveForm.reason) {
      setMessage({ text: 'Please fill in all required fields', type: 'error' });
      return;
    }

    // Validate dates
    const startDate = new Date(leaveForm.startDate);
    const endDate = new Date(leaveForm.endDate);
    if (startDate > endDate) {
      setMessage({
        text: 'Start date cannot be after end date',
        type: 'error',
      });
      return;
    }

    const token = localStorage.getItem('accessToken');
    try {
      const res = await fetch(`${API_BASE}/time/leave-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ employeeId, ...leaveForm }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.message);

      setMessage({ text: json.message, type: 'success' });
      setLeaveForm({
        startDate: '',
        endDate: '',
        leaveType: 'vacation',
        reason: '',
      });

      const l = json.entry;
      const fmt = {
        id: l._id,
        startDate: new Date(l.startDate).toLocaleDateString(),
        endDate: new Date(l.endDate).toLocaleDateString(),
        type: l.leaveType,
        reason: l.reason,
        status: l.status,
      };
      setLeaveRequests((lr) => [fmt, ...lr]);
    } catch (err) {
      console.error('Leave error:', err);
      setMessage({ text: err.message, type: 'error' });
    }
  };

  // clear messages
  useEffect(() => {
    if (!message.text) return;
    const t = setTimeout(() => setMessage({ text: '', type: '' }), 5000);
    return () => clearTimeout(t);
  }, [message]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLeaveForm((f) => ({ ...f, [name]: value }));
  };

  return (
    <TimeTrackingContainer>
      <Header>
        <h1>
          <FaUserClock /> Lawyer Time Tracking
        </h1>
      </Header>

      <Tabs>
        <Tab
          active={activeTab === 'clock'}
          onClick={() => setActiveTab('clock')}
        >
          <FaClock /> Time Tracking
        </Tab>
        <Tab
          active={activeTab === 'leave'}
          onClick={() => setActiveTab('leave')}
        >
          <FaCalendarAlt /> Leave Request
        </Tab>
        {isAdmin && (
          <Tab
            active={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
          >
            <FaUserTie /> Admin Dashboard
          </Tab>
        )}
      </Tabs>

      {message.text && (
        <StatusMessage type={message.type}>{message.text}</StatusMessage>
      )}

      {activeTab === 'clock' && (
        <ContentCard>
          <TimeDisplay>
            <FaClock /> {currentTime.toLocaleDateString()} –{' '}
            {currentTime.toLocaleTimeString()}
          </TimeDisplay>
          <ClockButton
            isClockedIn={isClockedIn}
            onClick={handleClockInOut}
            data-clock-button
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <FaClock /> Loading...
              </>
            ) : isClockedIn ? (
              <>
                <FaSignOutAlt /> Clock Out
              </>
            ) : (
              <>
                <FaSignInAlt /> Clock In
              </>
            )}
          </ClockButton>

          <h3>
            <FaHistory /> Your Time Records
          </h3>
          <TimeRecordsTable>
            <thead>
              <tr>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Total Hours</th>
              </tr>
            </thead>
            <tbody>
              {timeRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    style={{ textAlign: 'center', padding: '1rem' }}
                  >
                    No records
                  </td>
                </tr>
              ) : (
                timeRecords.map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>{r.clockIn}</td>
                    <td>{r.clockOut}</td>
                    <td>
                      {r.clockOut === '--'
                        ? 'N/A'
                        : calculateHours(r.clockInDate, r.clockOutDate)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </TimeRecordsTable>
        </ContentCard>
      )}

      {activeTab === 'leave' && (
        <ContentCard>
          <h2>
            <FaCalendarAlt /> Request Leave
          </h2>
          <LeaveRequestForm onSubmit={handleLeaveSubmit}>
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={leaveForm.startDate}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={leaveForm.endDate}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Leave Type</label>
              <select
                name="leaveType"
                value={leaveForm.leaveType}
                onChange={handleInputChange}
              >
                <option value="vacation">Vacation</option>
                <option value="sick">Sick Leave</option>
                <option value="personal">Personal</option>
                <option value="court">Court Appearance</option>
                <option value="client">Client Meeting</option>
              </select>
            </div>
            <div className="form-group">
              <label>Reason</label>
              <textarea
                name="reason"
                rows="3"
                placeholder="Briefly explain…"
                value={leaveForm.reason}
                onChange={handleInputChange}
                required
              />
            </div>
            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? (
                <>
                  <FaClock /> Submitting...
                </>
              ) : (
                <>
                  <FaCalendarAlt /> Submit Leave Request
                </>
              )}
            </button>
          </LeaveRequestForm>

          <h3>Your Leave History</h3>
          <TimeRecordsTable>
            <thead>
              <tr>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leaveRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{ textAlign: 'center', padding: '1rem' }}
                  >
                    No leave requests
                  </td>
                </tr>
              ) : (
                leaveRequests.map((l) => (
                  <tr key={l.id}>
                    <td>{l.startDate}</td>
                    <td>{l.endDate}</td>
                    <td>{l.type}</td>
                    <td>{l.reason}</td>
                    <td>{l.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </TimeRecordsTable>
        </ContentCard>
      )}

      {activeTab === 'admin' && isAdmin && (
        <ContentCard>
          <h2>
            <FaUserTie /> Admin Dashboard
          </h2>
        </ContentCard>
      )}
    </TimeTrackingContainer>
  );
};

export default LawyerClock;

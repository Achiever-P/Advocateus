import { useEffect, useState } from 'react';
import {
  FaBell,
  FaCalendarAlt,
  FaChartLine,
  FaCheck,
  FaChevronRight,
  FaClock,
  FaComments,
  FaFileAlt,
  FaPlus,
  FaUsers,
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import styled, { keyframes } from 'styled-components';
import DocumentFeatureCard from '../../components/attorney/DocumentFeatureCard';
import DocumentUploader from '../../components/attorney/DocumentUploader';
// import RcsChatRoom from '../../components/attorney/shared/RcsChatRoom';
import { useSocket } from '../../context/SocketContext';
import InvoiceBillingSystem from '../../pages/attorney/InvoiceBillingSystem'; // Adjusted import path
import { listDocuments } from '../../services/legal/documentService';
import DocumentVersionControl from './Version';

import clientApi from '../../api/legal/clientManagementApi'; // adjust path if needed
import { useAuth } from '../../context/client/AuthContext'; // (attorney dashboard)

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.03); }
  100% { transform: scale(1); }
`;

const gradientBG = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

// Styled Components
const DashboardPage = styled.div`
  padding: 2rem 2.5rem 4rem;
  max-width: 1600px;
  margin: 0 auto;
  min-height: calc(100vh - 80px);
  background-color: #f8fafc;
`;

const DashboardLoading = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh; /* Ensure it covers the whole screen during loading */
`;

const SpinnerLarge = styled.div`
  width: 3.5rem;
  height: 3.5rem;
  border: 4px solid rgba(99, 102, 241, 0.1);
  border-radius: 50%;
  // border-top-color: #6366f1;
  border-top-color: var(--primary);
  animation:
    ${spin} 1s linear infinite,
    ${pulse} 2s ease infinite;
  margin-bottom: 1.5rem;
`;

const DashboardHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
  gap: 1.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 2rem;
  }
`;

const WelcomeContainer = styled.div`
  h1 {
    margin-bottom: 0.5rem;
    font-size: 2.4rem;
    font-weight: 700;
    color: #1e293b;
    // background: linear-gradient(90deg, #6366f1, #8b5cf6);
    background: var(--primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const DashboardSubtitle = styled.p`
  color: #64748b;
  font-size: 1.1rem;
  margin-bottom: 0;
  font-weight: 500;
`;

const QuickActions = styled.div`
  display: flex;
  gap: 0.75rem;

  .btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 1rem;
    font-size: 0.9rem;
    border-radius: 6px;
    font-weight: 600;
    transition: all 0.2s ease;
    border: 1px solid transparent;

    &.btn-primary {
      background-color: #1e3a8a;
      color: white;
      border-color: #1e3a8a;

      &:hover {
        background-color: #1e40af;
      }
    }

    &.btn-secondary {
      background-color: white;
      color: #1e3a8a;
      border: 1px solid #e2e8f0;

      &:hover {
        background-color: #f3f4f6;
        border-color: #cbd5e1;
      }
    }
  }

  @media (max-width: 768px) {
    flex-direction: column;
    .btn {
      width: 100%;
      justify-content: center;
    }
  }
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1.75rem;

  @media (max-width: 1400px) {
    grid-template-columns: repeat(6, 1fr);
  }

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
`;

const DashboardCard = styled.div`
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  padding: 1.75rem;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
  animation: ${fadeInUp} 0.5s ease forwards;
  opacity: 0;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
    border-color: #c7d2fe;
  }

  h3 {
    margin-bottom: 1.5rem;
    font-size: 1.25rem;
    color: #1e293b;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ViewAll = styled.a`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: var(--primary);
  font-weight: 600;
  transition: all 0.2s ease;

  svg {
    transition: transform 0.2s ease;
    font-size: 0.7rem;
  }

  &:hover {
    color: #8b5cf6;
    text-decoration: none;
    svg {
      transform: translateX(2px);
    }
  }
`;

// Stats Card
const StatsCard = styled(DashboardCard)`
  grid-column: span 12;
  animation-delay: 0.1s;
  padding: 1.5rem 1.75rem;
  background: linear-gradient(135deg, #f9fafb, #f3f4f6);
  border: none;

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  background-color: white;
  border-radius: 10px;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.1);
    border-color: #c7d2fe;
  }
`;

const StatIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: white;
  background: ${({ type }) =>
    type === 'client'
      ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
      : type === 'case'
        ? 'linear-gradient(135deg, #ec4899, #f43f5e)'
        : type === 'matter'
          ? 'linear-gradient(135deg, #10b981, #14b8a6)'
          : 'linear-gradient(135deg, #f59e0b, #ef4444)'};
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
`;

const StatInfo = styled.div`
  h4 {
    font-size: 1.8rem;
    margin: 0;
    line-height: 1;
    font-weight: 700;
    color: #1e293b;
    letter-spacing: -0.5px;
  }

  p {
    margin: 0.25rem 0 0;
    color: #64748b;
    font-size: 0.9rem;
    font-weight: 500;
  }
`;

// Activity Card
const ActivityCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.2s;

  @media (max-width: 1400px) {
    grid-column: span 3;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ActivityItem = styled.div`
  display: flex;
  gap: 1.25rem;
  padding: 1rem;
  border-radius: 8px;
  background-color: white;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: ${({ type }) =>
      type === 'case' ? '#6366f1' : type === 'meeting' ? '#ec4899' : '#10b981'};
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    border-color: #c7d2fe;
  }
`;

const ActivityIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ type }) =>
    type === 'case' ? '#e0e7ff' : type === 'meeting' ? '#fce7f3' : '#d1fae5'};
  color: ${({ type }) =>
    type === 'case' ? '#6366f1' : type === 'meeting' ? '#ec4899' : '#10b981'};
  font-size: 1rem;
`;

const ActivityContent = styled.div`
  flex: 1;
  h4 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: #1e293b;
  }

  p {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
    color: #64748b;
  }
`;

const ActivityDate = styled.span`
  display: inline-block;
  margin-top: 0.5rem;
  font-size: 0.8rem;
  color: #94a3b8;
  background-color: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
`;

// Calendar Card
const CalendarCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.3s;

  @media (max-width: 1400px) {
    grid-column: span 3;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const EventsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const EventItem = styled.div`
  display: flex;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 8px;
  background-color: white;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: linear-gradient(to right, var(--primary));
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    border-color: #c7d2fe;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.75rem;
  }
`;

const EventDate = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  color: var(--primary);
  font-size: 0.9rem;
  min-width: 80px;

  svg {
    font-size: 1.1rem;
    color: #8b5cf6;
  }

  @media (max-width: 768px) {
    flex-direction: row;
    justify-content: flex-start;
    gap: 0.75rem;
  }
`;

const EventDetails = styled.div`
  flex: 1;
  h4 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: #1e293b;
  }
`;

const EventMeta = styled.div`
  display: flex;
  gap: 1.25rem;
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: #64748b;

  span {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  svg {
    font-size: 0.8rem;
    color: #94a3b8;
  }
`;

// Tasks Card
const TasksCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.4s;

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

const TasksContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const TaskProgress = styled.div`
  margin-bottom: 0.5rem;
`;

const ProgressInfo = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
`;

const ProgressBar = styled.div`
  height: 8px;
  background-color: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(to right, var(--primary));
  border-radius: 4px;
  transition: width 0.5s ease;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.1) 0%,
      rgba(255, 255, 255, 0.3) 50%,
      rgba(255, 255, 255, 0.1) 100%
    );
    animation: ${gradientBG} 2s ease infinite;
    background-size: 200% 100%;
  }
`;

const TaskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const TaskItem = styled.div`
  position: relative;
`;

const TaskCheckbox = styled.input.attrs({ type: 'checkbox' })`
  position: absolute;
  opacity: 0;
`;

const TaskLabel = styled.label`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem 1rem 3rem;
  border-radius: 8px;
  background-color: white;
  cursor: pointer;
  position: relative;
  font-weight: 500;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;

  &:hover {
    border-color: #c7d2fe;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  }

  &::before {
    content: '';
    position: absolute;
    left: 1.25rem;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    border: 2px solid #e2e8f0;
    border-radius: 4px;
    transition: all 0.2s ease;
  }

  ${TaskCheckbox}:checked + &::before {
    background-color: #10b981;
    border-color: #10b981;
  }

  ${TaskCheckbox}:checked + &::after {
    content: '';
    position: absolute;
    left: 1.25rem;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
  }

  ${TaskCheckbox}:checked + & .task-title {
    color: #94a3b8;
    text-decoration: line-through;
  }
`;

const TaskTitle = styled.span`
  color: #1e293b;
  transition: color 0.2s ease;
`;

const TaskDue = styled.span`
  font-size: 0.85rem;
  color: #64748b;
  background-color: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
`;

// Document Card
const DocumentCard = styled(DashboardCard)`
  grid-column: span 12;
  animation-delay: 0.5s;
  padding: 2rem;

  .document-header {
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #e2e8f0;

    h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    p {
      color: #64748b;
      font-size: 0.95rem;
      margin: 0;
    }
  }

  .document-selector {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2rem;
    gap: 1rem;
    flex-wrap: wrap; /* Allow wrapping on small screens */

    label {
      font-weight: 500;
      color: #475569;
      white-space: nowrap; /* Prevent label from wrapping */
    }

    select {
      flex: 1;
      max-width: 400px; /* Limit max width for select box */
      padding: 0.75rem 1rem;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background-color: white;
      font-size: 0.95rem;
      color: #1e293b;
      transition: all 0.2s ease;

      &:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }
    }
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .version-history {
    margin-top: 3rem;

    h4 {
      font-size: 1.25rem;
      margin-bottom: 1.5rem;
      color: #1e293b;
      position: relative;
      padding-bottom: 0.75rem;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 40px;
        height: 3px;
        //background: linear-gradient(90deg, #6366f1, #8b5cf6);
        background: var(--primary);
        border-radius: 3px;
      }
    }
  }

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }
`;

// Styled Component for the Billing Section
const BillingCard = styled(DashboardCard)`
  grid-column: span 12; /* Full width on larger screens */
  animation-delay: 0.6s; /* Stagger animation */
  padding: 0; /* BillingInvoicePage has its own internal padding */
  overflow: hidden; /* Ensure no overflow from inner content */

  @media (max-width: 1400px) {
    grid-column: span 6;
  }

  @media (max-width: 992px) {
    grid-column: span 1;
  }

  /* Adjustments to make the BillingInvoicePage's internal elements fit nicely */
  & h1 {
    /* Targeting the H1 inside BillingInvoicePage */
    font-size: 1.75rem; /* Slightly smaller than dashboard H1 for hierarchy */
    margin: 1.5rem 0 1rem; /* Adjust margin to fit within the card */
    padding: 0 1.75rem; /* Add horizontal padding matching other cards */
    color: var(
      --primary
    ); /* Use primary color from :root for consistency with billing page */
    text-align: left; /* Align to left within the card */
  }

  /* Adjust the top/bottom padding of the inner billing-page-container to match the card's padding */
  & .billing-page-container {
    padding: 1.5rem 1.75rem; /* Match dashboard card padding for its content sections */
    /* Ensure the background color is explicitly set here if it was defined in billing-page-container but overridden by parent card */
    background-color: var(
      --gray-light
    ); /* Or whatever is defined in billinginvoice.css for .billing-page-container */
  }
  /* Remove the top margin from the internal billing page's h1 if it's already provided by the card */
  & .billing-page-container > h1 {
    padding-top: 0;
    margin-top: 0;
  }

  /* Adjust padding for inner sections to maintain consistency if BillingInvoicePage has its own padding */
  & .billing-summary-section,
  & .invoice-history-section {
    /* If BillingInvoicePage already has sufficient internal padding, these might not be needed or need slight adjustment */
    padding: 1.5rem; /* Example: to match a common inner padding */
  }
`;

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [docs, setDocs] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState(null);
  const [timeRecords, setTimeRecords] = useState(() => {
    const saved = localStorage.getItem('timeRecords');
    return saved ? JSON.parse(saved) : [];
  });
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [inviteNotifications, setInviteNotifications] = useState([]);
  const [reminderNotifications, setReminderNotifications] = useState([]);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifError, setNotifError] = useState('');
  // Remove rcsOpen state, we will use navigation

  // 👇 ADD THESE 3 LINES HERE
  const [employeeId, setEmployeeId] = useState('');
  const [firmName, setFirmName] = useState('');
  const [attendanceMsg, setAttendanceMsg] = useState('');
  const API_BASE = process.env.REACT_APP_API_URL?.replace(/\/+$/, '');
  const API_URL = 'http://localhost:5001'; // or your backend URL
  const { socket, isConnected } = useSocket();
  const { currentUser } = useAuth(); // currentUser should have _id, name, etc.

  // Add debugging for token and socket status
  console.log('Employee dashboard - currentUser:', currentUser);
  console.log('Employee dashboard - socket connected:', socket?.connected);
  console.log('Employee dashboard - isConnected:', isConnected);
  console.log(
    'Employee dashboard - token available:',
    !!localStorage.getItem('token')
  );
  const [userData, setUserData] = useState({
    activeClients: 0,
    pendingCases: 0,
    notifications: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const clientRes = await clientApi.get(); // fetch all clients
        const clients = clientRes.data || [];

        const activeClients = clients.filter(
          (c) => c.status === 'active'
        ).length;

        setUserData((prev) => ({
          ...prev,
          activeClients,
        }));
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    const savedIsClockedIn = localStorage.getItem('isClockedIn') === 'true';
    const savedClockInTime = localStorage.getItem('clockInTime');

    if (savedIsClockedIn && savedClockInTime) {
      setIsClockedIn(true);
      setClockInTime(new Date(savedClockInTime));
      setAttendanceMsg(
        'Resumed session - Clocked in at ' +
          new Date(savedClockInTime).toLocaleTimeString()
      );
    }
  }, []);

  const handleClockToggle = () => {
    const now = new Date();
    console.log('handleClockToggle called, isClockedIn:', isClockedIn);
    console.log('socket:', socket, 'currentUser:', currentUser);

    if (!isClockedIn) {
      console.log('Clock in process started');
      setClockInTime(now);
      setIsClockedIn(true);
      setAttendanceMsg('Clocked in at ' + now.toLocaleTimeString());

      localStorage.setItem('isClockedIn', 'true');
      localStorage.setItem('clockInTime', now.toISOString());

      // ⬇ Emit online status for employee
      if (socket && currentUser?._id) {
        console.log('Emitting employeeOnline event with ID:', currentUser._id);
        socket.emit('employeeOnline', currentUser._id);
      } else {
        console.log(
          'Cannot emit employeeOnline - socket:',
          socket,
          'currentUser._id:',
          currentUser?._id
        );
      }
    } else {
      const clockOutTime = now;
      const duration = Math.floor(
        (clockOutTime - new Date(clockInTime)) / 60000
      );

      const newRecord = {
        date: new Date(clockInTime).toLocaleDateString(),
        clockIn: new Date(clockInTime).toLocaleTimeString(),
        clockOut: clockOutTime.toLocaleTimeString(),
        totalMinutes: duration,
      };

      const updatedRecords = [newRecord, ...timeRecords];
      setTimeRecords(updatedRecords);
      localStorage.setItem('timeRecords', JSON.stringify(updatedRecords));

      setClockInTime(null);
      setIsClockedIn(false);
      setAttendanceMsg('Clocked out at ' + clockOutTime.toLocaleTimeString());

      localStorage.removeItem('isClockedIn');
      localStorage.removeItem('clockInTime');

      // ⬇ Emit offline status for employee
      if (socket && currentUser?._id) {
        console.log('Emitting employeeOffline event with ID:', currentUser._id);
        socket.emit('employeeOffline', currentUser._id);
      } else {
        console.log(
          'Cannot emit employeeOffline - socket:',
          socket,
          'currentUser._id:',
          currentUser?._id
        );
      }
    }
  };

  const handleTaskToggle = (taskId, currentStatus) => {
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');

    // Toggle task in LMD system
    fetch(
      `http://localhost:5001/api/v1/lawyers/${currentUser._id}/tasks/${taskId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !currentStatus }),
      }
    )
      .then((res) => res.json())
      .then(() => {
        setTasksLoading(true);
        // Re-fetch all LMD tasks after toggle
        fetch(`http://localhost:5001/api/v1/lawyers/${currentUser._id}/tasks`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => res.json())
          .then((data) => setTasks(Array.isArray(data) ? data : []))
          .finally(() => setTasksLoading(false));
      });
  };

  useEffect(() => {
    // This useEffect hook was previously used to set RGB CSS variables.
    // As per your instruction to not change dashboard.jsx CSS, especially colors,
    // and since the original styled components used hardcoded colors,
    // this block is no longer needed.
    // The BillingCard itself uses the --primary etc. variables, which are
    // expected to be defined in your global CSS (e.g., app.css or billinginvoice.css)
    // as per your initial root variable setup.
  }, []);

  useEffect(() => {
    console.log(
      'Employee dashboard socket useEffect running. currentUser:',
      currentUser
    );
    console.log('isConnected:', isConnected, 'socket:', socket);
    if (!currentUser?._id || !isConnected) {
      console.log(
        'Early return - currentUser._id:',
        currentUser?._id,
        'isConnected:',
        isConnected
      );
      return;
    }

    const handleConnect = () => {
      console.log('Socket.IO connected:', socket.id);
      console.log('Emitting employeeOnline', currentUser._id);
      socket.emit('employeeOnline', currentUser._id);
    };
    const handleReconnect = () => {
      console.log('Socket.IO reconnected:', socket.id);
      console.log('Emitting employeeOnline (reconnect)', currentUser._id);
      socket.emit('employeeOnline', currentUser._id);
    };
    const handleConnectError = (err) => {
      console.error('Socket.IO connect_error:', err);
    };

    socket.on('connect', handleConnect);
    socket.on('reconnect', handleReconnect);
    socket.on('connect_error', handleConnectError);

    // On window/tab close, emit offline
    const handleBeforeUnload = () => {
      console.log('Emitting employeeOffline', currentUser._id);
      socket.emit('employeeOffline', currentUser._id);
      // Do not disconnect the socket here; let the provider manage it
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      socket.off('connect', handleConnect);
      socket.off('reconnect', handleReconnect);
      socket.off('connect_error', handleConnectError);
    };
  }, [currentUser?._id]);

  async function loadDocuments() {
    setLoadingDocs(true);
    try {
      const arr = await listDocuments();
      setDocs(arr);
      if (arr.length > 0 && !selectedDocId) {
        setSelectedDocId(arr[0]._id);
      }
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setLoadingDocs(false);
    }
  }

  useEffect(() => {
    loadDocuments();
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');
    console.log('Fetching user data with token:', !!token);

    fetch('http://localhost:5001/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        console.log('User data API response status:', res.status);
        return res.json();
      })
      .then((data) => {
        console.log('User data API response:', data);
        const userDataToSet = data.user || data;
        console.log('Setting userData to:', userDataToSet);
        console.log('userData.firmId:', userDataToSet.firmId);
        setUserData(userDataToSet);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch user data', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!currentUser?._id) {
      console.log('No currentUser._id available, skipping task fetch');
      return;
    }
    console.log(
      'Fetching LMD tasks for user:',
      currentUser._id,
      'with role:',
      currentUser.role
    );
    setTasksLoading(true);
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');
    console.log('Using token:', token ? 'Token available' : 'No token');

    // Fetch tasks from LMD system (LawyerTask)
    fetch(`http://localhost:5001/api/v1/lawyers/${currentUser._id}/tasks`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        console.log('LMD Task fetch response status:', res.status);
        console.log('LMD Task fetch response headers:', res.headers);
        return res.json();
      })
      .then((data) => {
        console.log('Fetched LMD tasks raw response:', data);
        console.log(
          'LMD Response structure - data length:',
          Array.isArray(data) ? data.length : 'Not an array'
        );
        const tasksArray = Array.isArray(data) ? data : [];
        console.log('Final LMD tasks array:', tasksArray);
        setTasks(tasksArray);
      })
      .catch((err) => {
        console.error('Failed to load LMD tasks:', err);
        console.error('Error details:', err.message, err.stack);
      })
      .finally(() => setTasksLoading(false));
  }, [currentUser?._id]);

  // Function to fetch firm data
  const fetchFirmData = async (firmId) => {
    try {
      const token =
        localStorage.getItem('authToken') || localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5001/api/v1/firms/${firmId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        const firmData = await response.json();
        if (firmData.firmName) {
          setFirmName(firmData.firmName);
        }
      }
    } catch (err) {
      console.error('Failed to fetch firm data:', err);
    }
  };

  useEffect(() => {
    console.log('Firm name useEffect triggered. userData:', userData);
    console.log('userData?.firmId:', userData?.firmId);

    if (userData?.firmId && userData.firmId.firmName) {
      console.log(
        'Setting firmName from populated data:',
        userData.firmId.firmName
      );
      setFirmName(userData.firmId.firmName);
    } else if (userData?.firmId && typeof userData.firmId === 'string') {
      // If firmId is still a string (not populated), fetch firm data separately
      console.log('firmId is a string, fetching firm data');
      fetchFirmData(userData.firmId);
    } else {
      console.log('No firmName available in populated userData');
      setFirmName('');
    }
  }, [userData]);

  // Mock data
  const recentActivity = [
    {
      id: 1,
      type: 'case',
      title: 'Wilson v. State',
      date: '3 hours ago',
      action: 'Document uploaded',
    },
    {
      id: 2,
      type: 'meeting',
      title: 'Client consultation',
      date: 'Yesterday',
      action: 'Meeting notes added',
    },
    {
      id: 3,
      type: 'case',
      title: 'Hernandez Estate',
      date: '2 days ago',
      action: 'New deadline set',
    },
    {
      id: 4,
      type: 'document',
      title: 'Contract Review',
      date: '3 days ago',
      action: 'Completed review',
    },
  ];

  const docFeatures = [
    {
      title: '📄 PDF Viewing & Collaboration',
      api: 'PDF Embed API',
      description: 'View PDFs in-browser with annotations.',
      action: 'View PDF',
      icon: <FaFileAlt />,
    },
    {
      title: '🔄 PDF Conversion',
      api: 'PDF Services API',
      description: 'Convert Word/Excel/PowerPoint to PDF.',
      action: 'Convert File',
      icon: <FaFileAlt />,
    },
    {
      title: '🧩 Merge/Split PDFs',
      api: 'PDF Services API',
      description: 'Combine or split PDF documents.',
      action: 'Manage PDFs',
      icon: <FaFileAlt />,
    },
    {
      title: '✍️ E-signatures',
      api: 'Acrobat Sign API',
      description: 'Send and track legal signatures.',
      action: 'Start Signing',
      icon: <FaFileAlt />,
    },
    {
      title: '📝 Auto Document Generation',
      api: 'Document Generation API',
      description: 'Generate documents from templates.',
      action: 'Generate Doc',
      icon: <FaFileAlt />,
    },
    {
      title: '📜 Version Control',
      api: 'Custom Backend',
      description: 'Track document versions & history.',
      action: 'View History',
      icon: <FaFileAlt />,
    },
    {
      title: '💬 Real-Time Collaboration',
      api: 'Socket.IO / Firebase',
      description: 'Edit and comment with others live.',
      action: 'Collaborate',
      icon: <FaFileAlt />,
    },
    {
      title: '📩 Auto-capture from Email/WhatsApp',
      api: 'Gmail/Twilio Webhooks',
      description: 'Auto-route attachments to folders.',
      action: 'Capture File',
      icon: <FaFileAlt />,
    },
  ];

  // Fetch invite notifications
  useEffect(() => {
    if (!currentUser?._id) return;
    setNotifLoading(true);
    setNotifError('');
    fetch(
      `http://localhost:5001/api/v1/lawyers/${currentUser._id}/notifications`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken') || localStorage.getItem('token')}`,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setInviteNotifications(list.filter((n) => n.type === 'invite'));
        setReminderNotifications(
          list.filter(
            (n) =>
              n.type === 'reminder' &&
              (n.status === 'pending' || n.status === 'info')
          )
        );
      })
      .catch((err) => setNotifError('Failed to load notifications'))
      .finally(() => setNotifLoading(false));
  }, [currentUser?._id]);

  // Accept/Reject an invite notification and refresh
  const handleInviteResponse = async (notificationId, status) => {
    setNotifLoading(true);
    setNotifError('');
    try {
      const token =
        localStorage.getItem('authToken') || localStorage.getItem('token');
      await fetch(
        `http://localhost:5001/api/v1/lawyers/notifications/${notificationId}/respond`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ response: status }),
        }
      );
      // Refresh notifications
      const res = await fetch(
        `http://localhost:5001/api/v1/lawyers/${currentUser._id}/notifications`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setInviteNotifications(list.filter((n) => n.type === 'invite'));
      setReminderNotifications(
        list.filter(
          (n) =>
            n.type === 'reminder' &&
            (n.status === 'pending' || n.status === 'info')
        )
      );
    } catch (err) {
      setNotifError('Failed to update notification');
    } finally {
      setNotifLoading(false);
    }
  };

  // Listen for calendar reminder via socket and push into notifications list
  useEffect(() => {
    if (!socket) return;
    const onReminder = (payload) => {
      // Normalize into existing notification shape
      const reminderNotif = {
        _id: payload?._id || `rem-${Date.now()}`,
        title: payload?.title || 'Event reminder',
        message: payload?.message || '',
        sentAt: payload?.sentAt || new Date().toISOString(),
        status: 'pending',
        type: 'reminder',
        event: payload?.event || null,
      };
      setReminderNotifications((prev) => [reminderNotif, ...prev]);
    };
    socket.on('calendar:reminder', onReminder);
    return () => socket.off('calendar:reminder', onReminder);
  }, [socket]);

  if (loading || loadingDocs) {
    return (
      <DashboardLoading>
        <SpinnerLarge />
        <p>Loading your dashboard...</p>
      </DashboardLoading>
    );
  }

  return (
    <DashboardPage>
      <DashboardHeader>
        <WelcomeContainer>
          <h1>
            Welcome back,{userData?.firstName} {userData?.lastName}
          </h1>
          {firmName && (
            <div
              style={{
                fontWeight: 500,
                color: '#64748b',
                fontSize: '1.1rem',
                marginBottom: 4,
              }}
            >
              <h2>Firm:{firmName}</h2>
            </div>
          )}
          <DashboardSubtitle>
            Here's what's happening with your practice today
          </DashboardSubtitle>
        </WelcomeContainer>
        <QuickActions>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/new-case-component')}
          >
            <FaPlus /> New Case
          </button>

          <Popup
            trigger={
              <button className="btn btn-secondary">
                <FaClock /> Clock In/Out
              </button>
            }
            position="bottom right"
            closeOnDocumentClick
          >
            <div
              style={{
                padding: '1.25rem',
                backgroundColor: 'white',
                boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                minWidth: '260px',
                fontFamily: 'inherit',
              }}
            >
              <div style={{ marginBottom: '0.75rem' }}>
                <label
                  style={{
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    color: '#334155',
                  }}
                >
                  Employee ID
                </label>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Enter ID"
                  style={{
                    marginTop: '0.35rem',
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.95rem',
                  }}
                />
              </div>

              <button
                onClick={handleClockToggle}
                style={{
                  width: '100%',
                  backgroundColor: isClockedIn ? '#f97316' : '#1e3a8a',
                  color: 'white',
                  padding: '0.65rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  marginBottom: attendanceMsg ? '0.75rem' : 0,
                  transition: 'background 0.3s ease',
                }}
              >
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </button>

              {attendanceMsg && (
                <div
                  style={{
                    backgroundColor: attendanceMsg.includes('out')
                      ? '#dcfce7'
                      : '#e0f2fe',
                    color: attendanceMsg.includes('out')
                      ? '#166534'
                      : '#075985',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  }}
                >
                  {attendanceMsg}
                </div>
              )}
            </div>
          </Popup>

          <button
            className="btn btn-secondary"
            onClick={() => navigate('/attorney/rcs')}
          >
            <FaComments /> Open Messages
          </button>
        </QuickActions>
      </DashboardHeader>

      <DashboardCard style={{ gridColumn: 'span 12' }}>
        <h3>
          <FaClock /> Your Recent Time Records
        </h3>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.95rem',
          }}
        >
          <thead>
            <tr
              style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}
            >
              <th>Date</th>
              <th>Clock In</th>
              <th>Clock Out</th>
              <th>Total Time</th>
            </tr>
          </thead>
          <tbody>
            {timeRecords.length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '1rem' }}>
                  No records yet
                </td>
              </tr>
            )}
            {timeRecords.map((rec, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.75rem' }}>{rec.date}</td>
                <td>{rec.clockIn}</td>
                <td>{rec.clockOut}</td>
                <td>
                  {Math.floor(rec.totalMinutes / 60)}h {rec.totalMinutes % 60}m
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DashboardCard>

      <DashboardGrid>
        {/* Stats Section */}
        <StatsCard>
          <h3>
            <FaChartLine /> Practice Overview
          </h3>
          <StatsGrid>
            <StatItem>
              <StatIcon type="client">
                <FaUsers />
              </StatIcon>
              <StatInfo>
                <h4>{userData.activeClients}</h4>
                <p>Active Clients</p>
              </StatInfo>
            </StatItem>

            <StatItem>
              <StatIcon type="case">
                <FaFileAlt />
              </StatIcon>
              <StatInfo>
                <h4>{userData.pendingCases}</h4>
                <p>Pending Cases</p>
              </StatInfo>
            </StatItem>

            {/* ⬇️ Your Pending Appointments component here */}

            <StatItem>
              <StatIcon type="matter">
                <FaChartLine />
              </StatIcon>
              <StatInfo>
                <h4>{userData.activeMatters}</h4>
                <p>Active Matters</p>
              </StatInfo>
            </StatItem>

            <StatItem
              style={{ cursor: 'pointer', position: 'relative' }}
              onClick={() => setNotifModalOpen(true)}
            >
              <StatIcon type="notification">
                <FaBell />
                {inviteNotifications.filter((n) => n.status === 'pending')
                  .length +
                  reminderNotifications.length >
                  0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      background: '#f59e0b',
                      color: 'white',
                      borderRadius: '50%',
                      padding: '2px 8px',
                      fontSize: 14,
                      fontWeight: 700,
                      zIndex: 2,
                    }}
                  >
                    {inviteNotifications.filter((n) => n.status === 'pending')
                      .length + reminderNotifications.length}
                  </span>
                )}
              </StatIcon>
              <StatInfo>
                <h4>
                  {inviteNotifications.filter((n) => n.status === 'pending')
                    .length + reminderNotifications.length}
                </h4>
                <p>Notifications</p>
              </StatInfo>
            </StatItem>
          </StatsGrid>
        </StatsCard>

        <ActivityCard>
          <CardHeader>
            <h3>
              <FaFileAlt /> Recent Activity
            </h3>
            <ViewAll to="/activity">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <ActivityList>
            {recentActivity.map((activity) => (
              <ActivityItem key={activity.id} type={activity.type}>
                <ActivityIcon type={activity.type}>
                  {activity.type === 'case' && <FaFileAlt />}
                  {activity.type === 'meeting' && <FaUsers />}
                  {activity.type === 'document' && <FaFileAlt />}
                </ActivityIcon>
                <ActivityContent>
                  <h4>{activity.title}</h4>
                  <p>{activity.action}</p>
                  <ActivityDate>{activity.date}</ActivityDate>
                </ActivityContent>
              </ActivityItem>
            ))}
          </ActivityList>
        </ActivityCard>

        <CalendarCard>
          <CardHeader>
            <h3>
              <FaCalendarAlt /> Upcoming Events
            </h3>
            <Link to="/calendar" className="view-all">
              View All
            </Link>
          </CardHeader>
          <EventsList>
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <EventItem key={event.event_id || event._id}>
                  <EventDate>
                    <FaCalendarAlt />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </EventDate>
                  <EventDetails>
                    <h4>{event.title}</h4>
                    <EventMeta>
                      <span>
                        <FaClock />{' '}
                        {event.startTime
                          ? new Date(event.startTime).toLocaleTimeString()
                          : ''}
                      </span>
                      <span>{event.location || ''}</span>
                    </EventMeta>
                  </EventDetails>
                </EventItem>
              ))
            ) : (
              <p className="empty-message">No upcoming events</p>
            )}
          </EventsList>
        </CalendarCard>

        <TasksCard>
          <CardHeader>
            <h3>
              <FaCheck /> Priority Tasks
            </h3>
            <ViewAll to="/task-section">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <TasksContent>
            <TaskProgress>
              <ProgressInfo>
                <span>Overall Progress</span>
                <span>
                  {tasks.length
                    ? `${Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100)}%`
                    : '0%'}
                </span>
              </ProgressInfo>
              <ProgressBar>
                <ProgressFill
                  style={{
                    width: tasks.length
                      ? `${Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100)}%`
                      : '0%',
                  }}
                />
              </ProgressBar>
            </TaskProgress>
            <TaskList>
              {tasksLoading ? (
                <div>Loading tasks…</div>
              ) : tasks.length === 0 ? (
                <div>No tasks assigned.</div>
              ) : (
                tasks.slice(0, 5).map((task) => (
                  <TaskItem key={task._id}>
                    <TaskCheckbox
                      id={`task${task._id}`}
                      checked={task.status === 'completed'}
                      onChange={() =>
                        handleTaskToggle(task._id, task.status === 'completed')
                      }
                    />
                    <TaskLabel htmlFor={`task${task._id}`}>
                      <TaskTitle className="task-title">{task.title}</TaskTitle>
                      <TaskDue>
                        {task.status === 'completed'
                          ? 'Completed'
                          : `Due ${task.dueDate}`}
                      </TaskDue>
                    </TaskLabel>
                  </TaskItem>
                ))
              )}
            </TaskList>
          </TasksContent>
        </TasksCard>

        {/* Integration of the BillingInvoicePage within a styled card */}
        <BillingCard>
          {/* The BillingInvoicePage component will render its own content and styles */}
          <InvoiceBillingSystem />
        </BillingCard>

        <DocumentCard>
          <div className="document-header">
            <h3>📁 Document Management System</h3>
            <p>
              Access and manage legal documents using integrated Adobe features
            </p>
          </div>

          <div className="mb-4">
            <DocumentUploader
              onUploaded={(doc) => {
                loadDocuments();
                setSelectedDocId(doc._id);
              }}
            />
          </div>

          <div className="document-selector">
            <label>Choose Document:</label>
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
            >
              {docs.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.metadata?.title || doc.fileUrl.split('/').pop()}
                </option>
              ))}
            </select>
          </div>

          <div className="features-grid">
            {docFeatures.map((f, idx) => (
              <DocumentFeatureCard
                key={idx}
                title={f.title}
                api={f.api}
                description={f.description}
                action={f.action}
                icon={f.icon}
                docId={selectedDocId}
                onClick={
                  f.title === '📜 Version Control'
                    ? () => navigate(`/versions/${selectedDocId}`)
                    : undefined
                }
              />
            ))}
          </div>

          {selectedDocId && (
            <div className="version-history">
              <h4>Version History</h4>
              <DocumentVersionControl docId={selectedDocId} />
            </div>
          )}
        </DocumentCard>
      </DashboardGrid>

      {/* Invite Notification Modal */}
      {notifModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(30,41,59,0.32)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            transition: 'background 0.3s',
          }}
          onClick={() => setNotifModalOpen(false)}
          aria-modal="true"
          role="dialog"
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
              borderRadius: 22,
              boxShadow: '0 8px 32px #1e293b33',
              padding: '32px 24px 24px 24px',
              minWidth: 320,
              maxWidth: 420,
              width: '100%',
              position: 'relative',
              border: '2.5px solid #60a5fa',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              animation: 'fadeIn 0.4s cubic-bezier(0.4,0,0.2,1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: '#1e3a8a',
                  margin: 0,
                  letterSpacing: 0.5,
                }}
              >
                Pending Notifications
              </h2>
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 26,
                  color: '#64748b',
                  cursor: 'pointer',
                  fontWeight: 700,
                  marginLeft: 8,
                  transition: 'color 0.2s',
                }}
                onClick={() => setNotifModalOpen(false)}
                aria-label="Close"
                onMouseOver={(e) => (e.currentTarget.style.color = '#1e3a8a')}
                onMouseOut={(e) => (e.currentTarget.style.color = '#64748b')}
              >
                ×
              </button>
            </div>
            <hr
              style={{
                border: 'none',
                borderTop: '1.5px solid #dbeafe',
                margin: '0 0 18px 0',
              }}
            />
            {notifLoading ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: 24,
                  color: '#2563eb',
                  fontWeight: 600,
                  fontSize: 18,
                }}
              >
                Loading...
              </div>
            ) : notifError ? (
              <div
                style={{
                  color: '#dc2626',
                  marginBottom: 12,
                  textAlign: 'center',
                  fontWeight: 600,
                }}
              >
                {notifError}
              </div>
            ) : inviteNotifications.filter((n) => n.status === 'pending')
                .length === 0 ? (
              reminderNotifications.length === 0 ? (
                <div
                  style={{
                    color: '#64748b',
                    textAlign: 'center',
                    fontSize: 18,
                    fontWeight: 500,
                  }}
                >
                  No pending notifications.
                </div>
              ) : (
                <>
                  <div style={{ fontWeight: 800, color: '#1e3a8a' }}>
                    Upcoming Reminders
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    {reminderNotifications.map((n) => (
                      <div
                        key={n._id}
                        style={{
                          border: '1.5px solid #60a5fa',
                          borderRadius: 14,
                          padding: '12px 14px',
                          background: '#f8fafc',
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#1e3a8a' }}>
                          {n.title}
                        </div>
                        <div style={{ color: '#334155' }}>{n.message}</div>
                        <div style={{ color: '#64748b', fontSize: 13 }}>
                          When:{' '}
                          {n.event?.startTime
                            ? new Date(n.event.startTime).toLocaleString()
                            : '-'}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )
            ) : (
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
              >
                {reminderNotifications.length > 0 && (
                  <>
                    <div style={{ fontWeight: 800, color: '#1e3a8a' }}>
                      Upcoming Reminders
                    </div>
                    {reminderNotifications.map((n) => (
                      <div
                        key={n._id}
                        style={{
                          border: '1.5px solid #60a5fa',
                          borderRadius: 14,
                          padding: '12px 14px',
                          background: '#f8fafc',
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#1e3a8a' }}>
                          {n.title}
                        </div>
                        <div style={{ color: '#334155' }}>{n.message}</div>
                        <div style={{ color: '#64748b', fontSize: 13 }}>
                          When:{' '}
                          {n.event?.startTime
                            ? new Date(n.event.startTime).toLocaleString()
                            : '-'}
                        </div>
                      </div>
                    ))}
                    <hr
                      style={{
                        border: 'none',
                        borderTop: '1.5px solid #dbeafe',
                        margin: '8px 0',
                      }}
                    />
                    <div style={{ fontWeight: 800, color: '#1e3a8a' }}>
                      Pending Invites
                    </div>
                  </>
                )}
                {inviteNotifications
                  .filter((n) => n.status === 'pending')
                  .map((n) => (
                    <div
                      key={n._id}
                      style={{
                        border: '1.5px solid #60a5fa',
                        borderRadius: 14,
                        padding: '18px 16px',
                        background: '#f1f5f9',
                        marginBottom: 0,
                        boxShadow: '0 2px 8px #93c5fd22',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        transition: 'box-shadow 0.2s',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          color: '#1e40af',
                          fontSize: 17,
                          marginBottom: 2,
                          letterSpacing: 0.2,
                        }}
                      >
                        {n.title}
                      </div>
                      <div
                        style={{
                          color: '#334155',
                          marginBottom: 2,
                          fontSize: 15,
                        }}
                      >
                        {n.message}
                      </div>
                      <div
                        style={{
                          color: '#64748b',
                          fontSize: 13,
                          marginBottom: 6,
                        }}
                      >
                        Sent:{' '}
                        {n.sentAt ? new Date(n.sentAt).toLocaleString() : '-'}
                      </div>
                      <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                        <button
                          style={{
                            background:
                              'linear-gradient(90deg, #22c55e 0%, #bbf7d0 100%)',
                            color: '#166534',
                            fontWeight: 700,
                            border: 'none',
                            borderRadius: 8,
                            padding: '8px 18px',
                            cursor: 'pointer',
                            fontSize: 15,
                            boxShadow: '0 2px 8px #bbf7d055',
                            transition: 'background 0.2s, box-shadow 0.2s',
                          }}
                          onClick={() =>
                            handleInviteResponse(n._id, 'accepted')
                          }
                          disabled={notifLoading}
                          onMouseOver={(e) =>
                            (e.currentTarget.style.background =
                              'linear-gradient(90deg, #16a34a 0%, #4ade80 100%)')
                          }
                          onMouseOut={(e) =>
                            (e.currentTarget.style.background =
                              'linear-gradient(90deg, #22c55e 0%, #bbf7d0 100%)')
                          }
                        >
                          Accept
                        </button>
                        <button
                          style={{
                            background:
                              'linear-gradient(90deg, #f87171 0%, #fecaca 100%)',
                            color: '#991b1b',
                            fontWeight: 700,
                            border: 'none',
                            borderRadius: 8,
                            padding: '8px 18px',
                            cursor: 'pointer',
                            fontSize: 15,
                            boxShadow: '0 2px 8px #fecaca55',
                            transition: 'background 0.2s, box-shadow 0.2s',
                          }}
                          onClick={() =>
                            handleInviteResponse(n._id, 'rejected')
                          }
                          disabled={notifLoading}
                          onMouseOver={(e) =>
                            (e.currentTarget.style.background =
                              'linear-gradient(90deg, #dc2626 0%, #fca5a5 100%)')
                          }
                          onMouseOut={(e) =>
                            (e.currentTarget.style.background =
                              'linear-gradient(90deg, #f87171 0%, #fecaca 100%)')
                          }
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <style>{`
            @media (max-width: 600px) {
              .modal-content {
                min-width: 0 !important;
                max-width: 98vw !important;
                padding: 18px 4px !important;
              }
            }
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(20px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      )}
    </DashboardPage>
  );
};

export default Dashboard;

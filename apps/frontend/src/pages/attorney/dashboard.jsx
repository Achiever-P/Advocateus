import React, { useEffect, useMemo, useState } from 'react';
import {
  FaBell,
  FaCalendarAlt,
  FaChartLine,
  FaCheck,
  FaChevronRight,
  FaClock,
  FaComments,
  FaEnvelopeOpenText,
  FaFileAlt,
  FaFilePdf,
  FaHistory,
  FaMagic,
  FaPenNib,
  FaPlus,
  FaPuzzlePiece,
  FaUsers,
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import 'reactjs-popup/dist/index.css';
import styled, { keyframes } from 'styled-components';
import DocumentFeatureCard from '../../components/attorney/DocumentFeatureCard';
import DocumentUploader from '../../components/attorney/DocumentUploader';
// import RcsChatRoom from '../../components/attorney/shared/RcsChatRoom';

import { useSocket } from '../../context/SocketContext';
import InvoiceBillingSystem from '../../pages/attorney/InvoiceBillingSystem'; // Adjusted import path
import { listDocuments } from '../../services/legal/documentService';
import DocumentVersionControl from './Version';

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

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 2rem;
    gap: 1.5rem; /* ✅ optional: add smaller gap for mobile */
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

const ViewAll = styled(Link)`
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
  padding: clamp(1rem, 4vw, 2rem);

  .document-header {
    margin-bottom: clamp(1.5rem, 4vw, 2rem);
    padding-bottom: clamp(1rem, 3vw, 1.5rem);
    border-bottom: 1px solid #e2e8f0;

    h3 {
      font-size: clamp(1.25rem, 3vw, 1.5rem);
      margin-bottom: clamp(0.375rem, 1.5vw, 0.5rem);
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: clamp(0.5rem, 2vw, 0.75rem);
      line-height: 1.3;
      word-wrap: break-word;
      hyphens: auto;
    }

    p {
      color: #64748b;
      font-size: clamp(0.875rem, 2vw, 0.95rem);
      margin: 0;
      line-height: 1.5;
      word-wrap: break-word;
    }
    
    @media (max-width: 480px) {
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      
      h3 {
        font-size: 1.25rem;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }
    }
    
    @media (min-width: 481px) and (max-width: 768px) {
      h3 {
        font-size: 1.35rem;
      }
    }
  }

  .document-selector {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: clamp(1.5rem, 4vw, 2rem);
    gap: clamp(0.75rem, 2vw, 1rem);
    flex-wrap: wrap;
    width: 100%;

    label {
      font-weight: 500;
      color: #475569;
      white-space: nowrap;
      font-size: clamp(0.875rem, 2vw, 1rem);
      flex-shrink: 0;
    }

    select {
      flex: 1;
      min-width: 200px;
      max-width: 100%;
      padding: clamp(0.625rem, 2vw, 0.75rem) clamp(0.75rem, 2vw, 1rem);
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background-color: white;
      font-size: clamp(0.875rem, 2vw, 0.95rem);
      color: #1e293b;
      transition: all 0.2s ease;
      width: 100%;

      &:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }
    }
    
    @media (max-width: 480px) {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
      
      label {
        font-size: 0.875rem;
        margin-bottom: 0.25rem;
      }
      
      select {
        width: 100%;
        min-width: unset;
        font-size: 0.875rem;
        padding: 0.75rem;
      }
    }
    
    @media (min-width: 481px) and (max-width: 768px) {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
      
      label {
        font-size: 0.9rem;
      }
      
      select {
        width: 100%;
        min-width: unset;
        font-size: 0.9rem;
      }
    }
    
    @media (min-width: 769px) {
      flex-direction: row;
      align-items: center;
      
      select {
        max-width: 400px;
      }
    }
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
    gap: clamp(1rem, 3vw, 1.5rem);
    margin-bottom: 2rem;
    width: 100%;
    
    /* Mobile-first responsive grid */
    @media (max-width: 480px) {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
    
    @media (min-width: 481px) and (max-width: 768px) {
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
    }
    
    @media (min-width: 769px) and (max-width: 1024px) {
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }
    
    @media (min-width: 1025px) and (max-width: 1400px) {
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }
    
    @media (min-width: 1401px) {
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.75rem;
    }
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

const Dashboard = React.memo(() => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  const [docs, setDocs] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState(null);

  const markAllAsRead = () => {
    try {
      // Example: if you keep invites + reminders together
      const allNotifIds = [
        ...inviteNotifications.map((n) => n._id),
        ...reminderNotifications.map((n) => n._id),
      ];

      if (allNotifIds.length === 0) return;

      // Call your API to mark all notifications as read
      // Example:
      // await axios.post('/api/notifications/markAllRead', { ids: allNotifIds });

      console.log('Marked all notifications as read:', allNotifIds);

      // Optionally update local state so UI refreshes
      // setInviteNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
      // setReminderNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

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
  const [requestsModalOpen, setRequestsModalOpen] = useState(false);
  const [requests, setRequests] = useState([]);
  const [selectedRequestIndex, setSelectedRequestIndex] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);
  // Remove rcsOpen state, we will use navigation

  // 👇 ADD THESE 3 LINES HERE
  const [employeeId, setEmployeeId] = useState('');
  const [attendanceMsg, setAttendanceMsg] = useState('');
  const API_BASE = (
    process.env.REACT_APP_API_URL || 'http://localhost:5001'
  ).replace(/\/+$/, '');
  const API_URL = 'http://localhost:5001'; // or your backend URL
  const { socket, isConnected } = useSocket();
  const { currentUser, loading: authLoading } = useAuth(); // Add authLoading from useAuth
  // Initial fetch of attorney requests to power My Requests card and modal
  useEffect(() => {
    if (!currentUser?._id) return;
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');
    fetch('http://localhost:5001/api/v1/attorney/requests', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const arr = Array.isArray(data) ? data : [];
        setRequests(arr);
        const pendingCount = arr.filter((r) => r.status === 'Pending').length;
        setUserData((prev) => ({ ...prev, pendingRequests: pendingCount }));
      })
      .catch((err) => console.error('Failed to fetch attorney requests', err));
  }, [currentUser?._id]);

  // Real-time invite notification updates
  useEffect(() => {
    if (!socket || !currentUser?._id) return;

    try {
      // Join the lawyer's room
      socket.emit('joinLawyerRoom', currentUser._id);
      // Listen for new invite notifications
      const handleNewInviteNotification = (notification) => {
        console.log('Received newInviteNotification:', notification);
        setInviteNotifications((prev) => {
          // Avoid duplicates
          if (prev.some((n) => n._id === notification._id)) return prev;
          return [notification, ...prev];
        });
      };
      // Listen for calendar reminders
      const handleCalendarReminder = (notification) => {
        console.log('Received calendar:reminder:', notification);
        setReminderNotifications((prev) => {
          if (!notification) return prev;
          const id = notification._id || notification.id;
          if (id && prev.some((n) => String(n._id || n.id) === String(id)))
            return prev;
          // Keep reminders at the top
          return [notification, ...prev];
        });
        // Optionally open the modal when a reminder arrives
        // setNotifModalOpen(true);
      };
      socket.on('newInviteNotification', handleNewInviteNotification);
      socket.on('calendar:reminder', handleCalendarReminder);
      // Cleanup on unmount
      return () => {
        try {
          socket.emit('leaveLawyerRoom', currentUser._id);
          socket.off('newInviteNotification', handleNewInviteNotification);
          socket.off('calendar:reminder', handleCalendarReminder);
        } catch (error) {
          console.error('Error cleaning up socket listeners:', error);
        }
      };
    } catch (error) {
      console.error('Error setting up socket listeners:', error);
    }
  }, [socket, currentUser?._id]);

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

    if (!isClockedIn) {
      setClockInTime(now);
      setIsClockedIn(true);
      setAttendanceMsg('Clocked in at ' + now.toLocaleTimeString());

      localStorage.setItem('isClockedIn', 'true');
      localStorage.setItem('clockInTime', now.toISOString());

      // ⬇ Emit online status
      if (socket && currentUser?._id) {
        try {
          socket.emit('lawyerOnline', currentUser._id);
        } catch (error) {
          console.error('Error emitting lawyerOnline:', error);
        }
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

      // ⬇ Emit offline status
      if (socket && currentUser?._id) {
        try {
          socket.emit('lawyerOffline', currentUser._id);
        } catch (error) {
          console.error('Error emitting lawyerOffline:', error);
        }
      }
    }
  };

  const handleTaskToggle = (taskId, currentStatus) => {
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');
    fetch(`http://localhost:5001/api/v1/tasks/${taskId}/toggle`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then(() => {
        setTasksLoading(true);
        fetch(`http://localhost:5001/api/v1/tasks`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => res.json())
          .then((data) =>
            setTasks(Array.isArray(data) ? data : data.data || data.tasks || [])
          )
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
      'Attorney dashboard socket useEffect running. currentUser:',
      currentUser
    );
    if (!currentUser?._id || !isConnected) return;

    try {
      const handleConnect = () => {
        console.log('Socket.IO connected:', socket.id);
        console.log('Emitting lawyerOnline', currentUser._id);
        try {
          socket.emit('lawyerOnline', currentUser._id);
        } catch (error) {
          console.error('Error emitting lawyerOnline on connect:', error);
        }
      };
      const handleReconnect = () => {
        console.log('Socket.IO reconnected:', socket.id);
        console.log('Emitting lawyerOnline (reconnect)', currentUser._id);
        try {
          socket.emit('lawyerOnline', currentUser._id);
        } catch (error) {
          console.error('Error emitting lawyerOnline on reconnect:', error);
        }
      };
      const handleConnectError = (err) => {
        console.error('Socket.IO connect_error:', err);
      };

      socket.on('connect', handleConnect);
      socket.on('reconnect', handleReconnect);
      socket.on('connect_error', handleConnectError);

      // Listen for new appointment requests pushed from backend
      const handleNewAttorneyRequest = (payload) => {
        try {
          // Only append if not duplicate
          setRequests((prev) => {
            const exists = prev.some(
              (r) => String(r._id) === String(payload._id)
            );
            if (exists) return prev;
            return [payload, ...prev];
          });
          // Bump the visible "My Requests" count if present in userData
          setUserData((prev) => ({
            ...prev,
            pendingRequests: (prev?.pendingRequests || 0) + 1,
          }));
          // Optionally pop open the modal to inform the lawyer
          // setRequestsModalOpen(true);
        } catch (e) {
          console.error('Error handling attorney:request:new', e);
        }
      };
      socket.on('attorney:request:new', handleNewAttorneyRequest);

      // On window/tab close, emit offline
      const handleBeforeUnload = () => {
        console.log('Emitting lawyerOffline', currentUser._id);
        try {
          socket.emit('lawyerOffline', currentUser._id);
        } catch (error) {
          console.error('Error emitting lawyerOffline on beforeunload:', error);
        }
        // Do not disconnect the socket here; let the provider manage it
      };
      window.addEventListener('beforeunload', handleBeforeUnload);

      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
        try {
          socket.off('connect', handleConnect);
          socket.off('reconnect', handleReconnect);
          socket.off('connect_error', handleConnectError);
          socket.off('attorney:request:new', handleNewAttorneyRequest);
        } catch (error) {
          console.error('Error cleaning up socket event listeners:', error);
        }
      };
    } catch (error) {
      console.error('Error setting up socket event listeners:', error);
    }
  }, [currentUser?._id, isConnected, socket]);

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

  // Initialize dashboard data when auth is ready and currentUser is available
  useEffect(() => {
    // Wait for auth to be initialized and currentUser to be available
    if (authLoading || !currentUser) return;

    console.log('Initializing dashboard data for user:', currentUser);

    // Add a small delay to ensure auth context is fully ready
    const initTimer = setTimeout(() => {
      // Load documents
      loadDocuments();

      // Load user data with fallback to stored data
      const token =
        localStorage.getItem('authToken') || localStorage.getItem('token');
      fetch('http://localhost:5001/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          const userDataFromAPI = data.user || data;
          setUserData(userDataFromAPI);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Failed to fetch user data from API:', err);
          // Fallback to stored user data
          const storedUserData = localStorage.getItem('userData');
          if (storedUserData) {
            try {
              const parsedUserData = JSON.parse(storedUserData);
              setUserData(parsedUserData);
              console.log(
                'Using stored user data as fallback:',
                parsedUserData
              );
            } catch (parseError) {
              console.error('Failed to parse stored user data:', parseError);
              // Final fallback to currentUser
              setUserData(currentUser);
            }
          } else {
            // Final fallback to currentUser
            setUserData(currentUser);
          }
          setLoading(false);
        });
    }, 100); // Small delay to ensure auth context is fully ready

    return () => clearTimeout(initTimer);
  }, [authLoading, currentUser]);

  useEffect(() => {
    if (!currentUser?._id) return;
    setTasksLoading(true);
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');
    fetch(`http://localhost:5001/api/v1/tasks`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log('Fetched tasks:', data);
        setTasks(Array.isArray(data) ? data : data.data || data.tasks || []);
      })
      .catch((err) => console.error('Failed to load tasks', err))
      .finally(() => setTasksLoading(false));
  }, [currentUser?._id]);

  // Mock data
  const recentActivity = useMemo(
    () => [
      {
        id: 1,
        type: 'case',
        title: 'Wilson v. State',
        date: '3 hours ago',
        action: 'Document uploaded',
      },
    ],
    []
  );

  // Replace docFeatures array with admin version (icons and color styles)
  const docFeatures = useMemo(
    () => [
      {
        title: '📄 PDF Viewing & Collaboration',
        icon: <FaFileAlt style={{ color: '#6366f1' }} />,
        description: 'View PDFs in-browser with annotations.',
        action: 'View PDF',
      },
      {
        title: '🔄 PDF Conversion',
        icon: <FaFilePdf style={{ color: '#3b82f6' }} />,
        description: 'Convert Word/Excel/PowerPoint to PDF.',
        action: 'Convert File',
      },
      {
        title: '🧩 Merge/Split PDFs',
        icon: <FaPuzzlePiece style={{ color: '#22c55e' }} />,
        description: 'Combine or split PDF documents.',
        action: 'Manage PDFs',
      },
      {
        title: '✍️ E-signatures',
        icon: <FaPenNib style={{ color: '#f59e42' }} />,
        description: 'Send and track legal signatures.',
        action: 'Start Signing',
      },
      {
        title: '📝 Auto Document Generation',
        icon: <FaMagic style={{ color: '#f472b6' }} />,
        description: 'Generate documents from templates.',
        action: 'Generate Doc',
      },
      {
        title: '📜 Version Control',
        icon: <FaHistory style={{ color: '#fbbf24' }} />,
        description: 'Track document versions & history.',
        action: 'View History',
      },
      {
        title: '💬 Real-Time Collaboration',
        icon: <FaComments style={{ color: '#a21caf' }} />,
        description: 'Edit and comment with others live.',
        action: 'Collaborate',
      },
      {
        title: '📩 Auto-capture from Email/WhatsApp',
        icon: <FaEnvelopeOpenText style={{ color: '#ef4444' }} />,
        description: 'Auto-route attachments to folders.',
        action: 'Capture File',
      },
    ],
    []
  );

  // Fetch invite notifications
  useEffect(() => {
    if (!currentUser?._id) return;
    setNotifLoading(true);
    setNotifError('');
    fetch(
      `http://localhost:5001/api/v1/lawyers/${currentUser._id}/invite-notifications`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken') || localStorage.getItem('token')}`,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => setInviteNotifications(Array.isArray(data) ? data : []))
      .catch((err) => setNotifError('Failed to load notifications'))
      .finally(() => setNotifLoading(false));
  }, [currentUser?._id]);

  // Fetch existing reminder notifications for this lawyer
  useEffect(() => {
    if (!currentUser?._id) return;
    const token =
      localStorage.getItem('authToken') || localStorage.getItem('token');
    fetch(
      `http://localhost:5001/api/v1/lawyers/${currentUser._id}/notifications`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        const arr = Array.isArray(data) ? data : [];
        setReminderNotifications(arr.filter((n) => n.type === 'reminder'));
      })
      .catch((err) =>
        console.error('Failed to load reminder notifications', err)
      );
  }, [currentUser?._id]);

  // Handle Accept/Reject
  const handleInviteResponse = async (notificationId, status) => {
    setNotifLoading(true);
    setNotifError('');
    try {
      // Fetch CSRF token
      const csrfRes = await fetch('http://localhost:5001/api/csrf-token', {
        credentials: 'include',
      });
      const { csrfToken } = await csrfRes.json();
      await fetch(
        `http://localhost:5001/api/v1/lawyers/notifications/${notificationId}/respond`,
        {
          method: 'POST',
          credentials: 'include', // Ensure cookies are sent
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('authToken') || localStorage.getItem('token')}`,
            'X-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({ response: status }),
        }
      );
      // Refresh notifications
      const res = await fetch(
        `http://localhost:5001/api/v1/lawyers/${currentUser._id}/invite-notifications`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken') || localStorage.getItem('token')}`,
          },
        }
      );
      const data = await res.json();
      setInviteNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setNotifError('Failed to update notification');
    } finally {
      setNotifLoading(false);
    }
  };

  const handleRequestsCardClick = (requestsData) => {
    setRequests(requestsData);
    setSelectedRequestIndex(0);
    setRequestsModalOpen(true);
  };

  const handleRequestAction = async (id, action) => {
    setActionLoading(true);
    try {
      await fetch(
        `http://localhost:5001/api/v1/attorney/requests/${id}/${action}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('authToken') || localStorage.getItem('token')}`,
          },
        }
      );
      // Refresh requests
      const res = await fetch(
        'http://localhost:5001/api/v1/attorney/requests',
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken') || localStorage.getItem('token')}`,
          },
        }
      );
      const data = await res.json();
      setRequests(data);
      setRequestsModalOpen(false);
    } catch (err) {
      console.error('Error updating request:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const navigateRequest = (direction) => {
    if (direction === 'next' && selectedRequestIndex < requests.length - 1) {
      setSelectedRequestIndex(selectedRequestIndex + 1);
    } else if (direction === 'prev' && selectedRequestIndex > 0) {
      setSelectedRequestIndex(selectedRequestIndex - 1);
    }
  };

  // Show loading state while auth is initializing or data is loading
  if (authLoading) {
    return (
      <DashboardLoading>
        <SpinnerLarge />
        <p>Initializing authentication...</p>
      </DashboardLoading>
    );
  }

  // Show loading state if currentUser is not available yet
  if (!currentUser) {
    return (
      <DashboardLoading>
        <SpinnerLarge />
        <p>Loading user session...</p>
      </DashboardLoading>
    );
  }

  // Show loading state if essential data is not ready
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
            Welcome back,{' '}
            {currentUser?.firstName || currentUser?.name || userData?.firstName}{' '}
            {currentUser?.lastName || userData?.lastName}
          </h1>
          <DashboardSubtitle>
            Here's what's happening with your practice today
          </DashboardSubtitle>
        </WelcomeContainer>
        <QuickActions>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/attorney/new-case-component')}
          >
            <FaPlus /> New Case
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => navigate('/attorney/rcs')}
          >
            <FaComments /> Open Messages
          </button>
        </QuickActions>
      </DashboardHeader>
      <DashboardGrid>
        {/* Stats Section */}
        <StatsCard>
          <h3>
            <FaChartLine /> Practice Overview
          </h3>
          <StatsGrid>
            <StatItem as={Link} to="/attorney/clients">
              <StatIcon type="client">
                <FaUsers />
              </StatIcon>
              <StatInfo>
                <h4>{userData?.activeClients || 0}</h4>
                <p>Active Clients</p>
              </StatInfo>
            </StatItem>

            <StatItem as={Link} to="/attorney/cases">
              <StatIcon type="case">
                <FaFileAlt />
              </StatIcon>
              <StatInfo>
                <h4>{userData?.pendingCases || 0}</h4>
                <p>Pending Cases</p>
              </StatInfo>
            </StatItem>

            <StatItem
              style={{ cursor: 'pointer' }}
              onClick={() => handleRequestsCardClick(requests)}
            >
              <StatIcon type="request">
                <FaEnvelopeOpenText />
              </StatIcon>
              <StatInfo>
                <h4>{userData?.pendingRequests || 0}</h4>
                <p>My Requests</p>
              </StatInfo>
            </StatItem>

            {(() => {
              const pendingInviteCount = inviteNotifications.filter(
                (n) => n.status === 'pending'
              ).length;
              const pendingReminderCount = reminderNotifications.filter(
                (n) => n.status === 'pending'
              ).length;
              const pendingTotal = pendingInviteCount + pendingReminderCount;
              return (
                <StatItem
                  style={{ cursor: 'pointer', position: 'relative' }}
                  onClick={() => setNotifModalOpen(true)}
                >
                  <StatIcon type="notification">
                    <FaBell />
                    {pendingTotal > 0 && (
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
                        {pendingTotal}
                      </span>
                    )}
                  </StatIcon>
                  <StatInfo>
                    <h4>{pendingTotal}</h4>
                    <p>Notifications</p>
                  </StatInfo>
                </StatItem>
              );
            })()}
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
            <ViewAll to="/attorney/tasks">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <TasksContent>
            <TaskProgress>
              <ProgressInfo>
                <span>Priority Tasks Progress</span>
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
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    fontStyle: 'italic',
                    textAlign: 'center',
                    padding: '1rem',
                  }}
                >
                  No tasks found. Click "View All" to create your first task.
                </div>
              ) : (
                // Show all real tasks (not just high priority ones)
                tasks
                  .slice(0, 5) // Show only first 5 tasks to keep card compact
                  .map((task) => (
                    <TaskItem key={task._id}>
                      <TaskCheckbox
                        id={`task${task._id}`}
                        checked={task.status === 'completed'}
                        onChange={() =>
                          handleTaskToggle(
                            task._id,
                            task.status === 'completed'
                          )
                        }
                      />
                      <TaskLabel htmlFor={`task${task._id}`}>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.25rem',
                          }}
                        >
                          <TaskTitle className="task-title">
                            {task.title}
                            {task.priority === 'high' && (
                              <span
                                style={{
                                  backgroundColor: '#ef4444',
                                  color: 'white',
                                  fontSize: '0.6rem',
                                  padding: '0.1rem 0.3rem',
                                  borderRadius: '0.2rem',
                                  marginLeft: '0.5rem',
                                }}
                              >
                                HIGH
                              </span>
                            )}
                          </TaskTitle>
                          {task.description && (
                            <div
                              style={{ fontSize: '0.75rem', color: '#64748b' }}
                            >
                              {task.description}
                            </div>
                          )}
                          {task.dueDate && (
                            <div
                              style={{ fontSize: '0.75rem', color: '#64748b' }}
                            >
                              Due: {new Date(task.dueDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        <TaskDue>
                          {task.status === 'completed'
                            ? 'Completed'
                            : task.dueDate
                              ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                              : 'No due date'}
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
      {/* Notifications Modal */}
      // Replace the notifications modal section in your Dashboard component
      with this updated version:
      {/* Notifications Modal */}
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
              background: 'white',
              borderRadius: 12,
              boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
              padding: '2rem',
              minWidth: 480,
              maxWidth: 600,
              width: '90%',
              position: 'relative',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
              animation: 'fadeIn 0.4s cubic-bezier(0.4,0,0.2,1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '1rem',
              }}
            >
              <h2
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: '#1e293b',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <FaBell style={{ color: 'var(--primary)' }} />
                Pending Notifications
              </h2>
              <div
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'center',
                }}
              >
                <button
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.65rem 1rem',
                    fontSize: '0.9rem',
                    borderRadius: '6px',
                    fontWeight: 600,
                    transition: 'all 0.2s ease',
                    border: '1px solid #e2e8f0',
                    backgroundColor: 'white',
                    color: '#1e3a8a',
                    cursor: 'pointer',
                  }}
                  onClick={markAllAsRead}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                    e.currentTarget.style.borderColor = '#cbd5e1';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  <FaCheck style={{ fontSize: '0.8rem' }} />
                  Mark All as Read
                </button>
                <button
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    color: '#64748b',
                    cursor: 'pointer',
                    fontWeight: 400,
                    padding: '0.25rem',
                    borderRadius: '4px',
                    transition: 'all 0.2s ease',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onClick={() => setNotifModalOpen(false)}
                  aria-label="Close"
                  onMouseOver={(e) => {
                    e.currentTarget.style.color = '#1e293b';
                    e.currentTarget.style.backgroundColor = '#f1f5f9';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.color = '#64748b';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  ×
                </button>
              </div>
            </div>

            {/* Body */}
            <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {notifLoading ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <div
                    style={{
                      width: '1rem',
                      height: '1rem',
                      border: '2px solid #e2e8f0',
                      borderTop: '2px solid var(--primary)',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                    }}
                  />
                  Loading notifications...
                </div>
              ) : notifError ? (
                <div
                  style={{
                    color: '#dc2626',
                    textAlign: 'center',
                    padding: '1rem',
                    backgroundColor: '#fef2f2',
                    borderRadius: '8px',
                    border: '1px solid #fecaca',
                  }}
                >
                  {notifError}
                </div>
              ) : (
                (() => {
                  const pendingInvites = inviteNotifications.filter(
                    (n) => n.status === 'pending'
                  );
                  const pendingReminders = reminderNotifications.filter(
                    (n) => n.status === 'pending'
                  );
                  if (
                    pendingInvites.length === 0 &&
                    pendingReminders.length === 0
                  ) {
                    return (
                      <div
                        style={{
                          color: '#64748b',
                          textAlign: 'center',
                          padding: '2rem',
                          fontSize: '1rem',
                        }}
                      >
                        No pending notifications.
                      </div>
                    );
                  }
                  return (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.5rem',
                      }}
                    >
                      {/* Reminders */}
                      {pendingReminders.length > 0 && (
                        <div>
                          <h3
                            style={{
                              fontWeight: 700,
                              color: '#1e293b',
                              marginBottom: '1rem',
                              fontSize: '1.1rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                            }}
                          >
                            <FaClock style={{ color: '#f59e0b' }} />
                            Reminders
                          </h3>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.75rem',
                            }}
                          >
                            {pendingReminders.map((n) => (
                              <div
                                key={n._id}
                                style={{
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '8px',
                                  padding: '1rem',
                                  background: '#f8fafc',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                  transition: 'all 0.2s ease',
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.borderColor = '#c7d2fe';
                                  e.currentTarget.style.boxShadow =
                                    '0 4px 12px rgba(0,0,0,0.05)';
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.borderColor = '#e2e8f0';
                                  e.currentTarget.style.boxShadow =
                                    '0 1px 3px rgba(0,0,0,0.05)';
                                }}
                              >
                                <div
                                  style={{
                                    fontWeight: 600,
                                    color: '#1e293b',
                                    marginBottom: '0.25rem',
                                  }}
                                >
                                  {n.title || 'Upcoming event'}
                                </div>
                                <div
                                  style={{
                                    color: '#64748b',
                                    fontSize: '0.9rem',
                                    marginBottom: '0.5rem',
                                  }}
                                >
                                  {n.message}
                                </div>
                                {n.event?.startTime && (
                                  <div
                                    style={{
                                      color: '#94a3b8',
                                      fontSize: '0.8rem',
                                    }}
                                  >
                                    Starts:{' '}
                                    {new Date(
                                      n.event.startTime
                                    ).toLocaleString()}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Invites */}
                      {pendingInvites.length > 0 && (
                        <div>
                          <h3
                            style={{
                              fontWeight: 700,
                              color: '#1e293b',
                              marginBottom: '1rem',
                              fontSize: '1.1rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                            }}
                          >
                            <FaUsers style={{ color: 'var(--primary)' }} />
                            Invites
                          </h3>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.75rem',
                            }}
                          >
                            {pendingInvites.map((n) => (
                              <div
                                key={n._id}
                                style={{
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '8px',
                                  padding: '1rem',
                                  background: 'white',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                  transition: 'all 0.2s ease',
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.borderColor = '#c7d2fe';
                                  e.currentTarget.style.boxShadow =
                                    '0 4px 12px rgba(0,0,0,0.05)';
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.borderColor = '#e2e8f0';
                                  e.currentTarget.style.boxShadow =
                                    '0 1px 3px rgba(0,0,0,0.05)';
                                }}
                              >
                                <div
                                  style={{
                                    fontWeight: 600,
                                    color: '#1e293b',
                                    marginBottom: '0.25rem',
                                  }}
                                >
                                  {n.title}
                                </div>
                                <div
                                  style={{
                                    color: '#64748b',
                                    marginBottom: '0.5rem',
                                    fontSize: '0.9rem',
                                  }}
                                >
                                  {n.message}
                                </div>
                                <div
                                  style={{
                                    color: '#94a3b8',
                                    fontSize: '0.8rem',
                                    marginBottom: '1rem',
                                  }}
                                >
                                  Sent:{' '}
                                  {n.sentAt
                                    ? new Date(n.sentAt).toLocaleString()
                                    : '-'}
                                </div>
                                <div
                                  style={{ display: 'flex', gap: '0.75rem' }}
                                >
                                  <button
                                    style={{
                                      backgroundColor: '#22c55e',
                                      color: 'white',
                                      fontWeight: 600,
                                      border: 'none',
                                      borderRadius: '6px',
                                      padding: '0.5rem 1rem',
                                      cursor: 'pointer',
                                      fontSize: '0.9rem',
                                      transition: 'all 0.2s ease',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.25rem',
                                    }}
                                    onClick={() =>
                                      handleInviteResponse(n._id, 'accepted')
                                    }
                                    disabled={notifLoading}
                                    onMouseOver={(e) =>
                                      (e.currentTarget.style.backgroundColor =
                                        '#16a34a')
                                    }
                                    onMouseOut={(e) =>
                                      (e.currentTarget.style.backgroundColor =
                                        '#22c55e')
                                    }
                                  >
                                    <FaCheck style={{ fontSize: '0.7rem' }} />
                                    Accept
                                  </button>
                                  <button
                                    style={{
                                      backgroundColor: '#ef4444',
                                      color: 'white',
                                      fontWeight: 600,
                                      border: 'none',
                                      borderRadius: '6px',
                                      padding: '0.5rem 1rem',
                                      cursor: 'pointer',
                                      fontSize: '0.9rem',
                                      transition: 'all 0.2s ease',
                                    }}
                                    onClick={() =>
                                      handleInviteResponse(n._id, 'rejected')
                                    }
                                    disabled={notifLoading}
                                    onMouseOver={(e) =>
                                      (e.currentTarget.style.backgroundColor =
                                        '#dc2626')
                                    }
                                    onMouseOut={(e) =>
                                      (e.currentTarget.style.backgroundColor =
                                        '#ef4444')
                                    }
                                  >
                                    Reject
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '1rem',
              }}
            >
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  background: 'transparent',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => navigate('/attorney-dashboard/notifications')}
                onMouseOver={(e) =>
                  (e.currentTarget.style.backgroundColor = '#f1f5f9')
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor = 'transparent')
                }
              >
                View All Notifications
                <FaChevronRight style={{ fontSize: '0.7rem' }} />
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Requests Modal */}
      {requestsModalOpen && requests.length > 0 && (
        <div>...your requests modal JSX here...</div>
      )}
    </DashboardPage>
  );
});

export default Dashboard;

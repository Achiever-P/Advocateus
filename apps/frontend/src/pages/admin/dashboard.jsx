import axios from 'axios';
import { useEffect, useState } from 'react';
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
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import styled, { keyframes } from 'styled-components';
import clientApi from '../../api/legal/clientManagementApi'; // adjust path if needed
import DocumentFeatureCard from '../../components/admin/DocumentFeatureCard';
import DocumentUploader from '../../components/admin/DocumentUploader';
import { useAuth } from '../../context/client/AuthContext';
import { listDocuments } from '../../services/legal/documentService';

import InvoiceBillingSystem from '../../pages/attorney/InvoiceBillingSystem'; // Adjusted import path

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
  overflow-y: auto;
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
  align-items: flex-start;
  margin-bottom: 3rem;
  flex-wrap: wrap;
  gap: 1.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin-bottom: 2rem;
    gap: 2rem;
  }

  @media (max-width: 480px) {
    padding: 0 1rem;
    margin-bottom: 1.5rem;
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

  @media (max-width: 768px) {
    text-align: center;

    h1 {
      font-size: 2rem;
    }
  }

  @media (max-width: 480px) {
    h1 {
      font-size: 1.75rem;
    }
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
  width: 100%;
  justify-content: center;
  align-items: center;

  .btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.65rem 1rem;
    font-size: 0.9rem;
    border-radius: 6px;
    font-weight: 600;
    transition: all 0.2s ease;
    border: 1px solid transparent;
    flex: 1;
    min-width: 140px;
    white-space: nowrap;

    &.btn-primary {
      background-color: #1e3a8a;
      color: white;
      border-color: #1e3a8a;

      &:hover {
        background-color: #1e40af;
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(30, 58, 138, 0.2);
      }
    }

    &.btn-secondary {
      background-color: white;
      color: #1e3a8a;
      border: 1px solid #e2e8f0;

      &:hover {
        background-color: #f3f4f6;
        border-color: #cbd5e1;
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      }
    }
  }

  /* Large screens - buttons distribute evenly */
  @media (min-width: 1200px) {
    justify-content: space-between;
    max-width: 800px;

    .btn {
      flex: 1;
      max-width: 180px;
    }
  }

  /* Medium screens - buttons with equal spacing */
  @media (min-width: 769px) and (max-width: 1199px) {
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;

    .btn {
      flex: 1;
      min-width: 120px;
      max-width: 160px;
    }
  }

  /* Small screens - vertical stacking with centering */
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    max-width: 400px;
    margin: 0 auto;

    .btn {
      width: 100%;
      max-width: 280px;
      min-width: unset;
      justify-content: center;
      padding: 0.75rem 1.25rem;
      font-size: 0.95rem;
    }
  }

  /* Extra small screens - ensure proper spacing */
  @media (max-width: 480px) {
    padding: 0 1rem;

    .btn {
      padding: 0.7rem 1rem;
      font-size: 0.9rem;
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
  grid-template-columns: repeat(3, 1fr);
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
  cursor: pointer;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.1);
    border-color: #c7d2fe;
  }

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.75rem;
    padding: 1rem 0.5rem;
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

// Add this styled component for the Client Management Card
const ClientManagementCard = styled(DashboardCard)`
  grid-column: span 4;
  animation-delay: 0.1s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2rem 1.5rem;

  @media (max-width: 1400px) {
    grid-column: span 6;
  }
  @media (max-width: 992px) {
    grid-column: span 1;
  }
  @media (max-width: 600px) {
    padding: 1.25rem 0.75rem;
  }
`;

const ClientCardContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 2rem 1rem;
  gap: 1rem;

  @media (max-width: 600px) {
    padding: 1rem 0.25rem;
    gap: 0.75rem;
  }
`;

const ClientCardIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  margin-bottom: 1rem;

  @media (max-width: 600px) {
    width: 60px;
    height: 60px;
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }
`;

const ClientCardTitle = styled.h4`
  margin: 0 0 0.5rem;
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 700;
  @media (max-width: 600px) {
    font-size: 1rem;
  }
`;

const ClientCardDesc = styled.p`
  margin: 0 0 1.5rem;
  color: #64748b;
  font-size: 0.9rem;
  @media (max-width: 600px) {
    font-size: 0.85rem;
    margin-bottom: 1rem;
  }
`;

const ClientCardButton = styled.button`
  background-color: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 1rem;
  width: 100%;
  max-width: 260px;

  @media (max-width: 600px) {
    padding: 0.65rem 1rem;
    font-size: 0.95rem;
    max-width: 100%;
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

  // 👇 ADD THESE 3 LINES HERE
  const [employeeId, setEmployeeId] = useState('');
  const [attendanceMsg, setAttendanceMsg] = useState('');

  // Add authLoading from useAuth
  const { currentUser, loading: authLoading } = useAuth();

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

  // Dynamic, persistent tasks state
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('adminTasks');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 1,
            title: 'File motion in Wilson case',
            due: 'Due tomorrow',
            completed: false,
          },
          {
            id: 2,
            title: 'Prepare client documents',
            due: 'Due Apr 20',
            completed: false,
          },
          {
            id: 3,
            title: 'Review contract amendments',
            due: 'Completed',
            completed: false,
          },
          {
            id: 4,
            title: 'Contact expert witness',
            due: 'Due Apr 22',
            completed: false,
          },
        ];
  });

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('adminTasks', JSON.stringify(tasks));
  }, [tasks]);

  // Handle checkbox toggle
  const handleToggle = (id) => {
    setTasks((tasks) =>
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // Calculate progress
  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = Math.round((completedCount / tasks.length) * 100);

  // Navigation handlers for stat cards
  const handleStatNavigation = (type) => {
    switch (type) {
      case 'client':
        navigate('/admin/clients');
        break;
      case 'case':
        navigate('/admin/cases');
        break;
      case 'notification':
        navigate('/notifications');
        break;
      default:
        break;
    }
  };

  const handleClockToggle = () => {
    const now = new Date();

    if (!isClockedIn) {
      // Clock In
      setClockInTime(now);
      setIsClockedIn(true);
      setAttendanceMsg('Clocked in at ' + now.toLocaleTimeString());

      // ⬇ Save to localStorage
      localStorage.setItem('isClockedIn', 'true');
      localStorage.setItem('clockInTime', now.toISOString());
    } else {
      // Clock Out
      const clockOutTime = now;
      const duration = Math.floor(
        (clockOutTime - new Date(clockInTime)) / 60000
      ); // in minutes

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

      // ⬇ Clear from localStorage
      localStorage.removeItem('isClockedIn');
      localStorage.removeItem('clockInTime');
    }
  };

  // Real-time polling for upcoming events and tasks
  useEffect(() => {
    const fetchUpcomingEvents = async () => {
      try {
        console.log('Fetching upcoming events...');
        const raw = (
          localStorage.getItem('authToken') ||
          localStorage.getItem('token') ||
          ''
        ).trim();
        const token =
          raw &&
          raw.toLowerCase() !== 'null' &&
          raw.toLowerCase() !== 'undefined'
            ? raw
            : undefined;
        const res = await axios.get(
          'http://localhost:5001/api/calendarevent/events/all',
          token ? { headers: { Authorization: `Bearer ${token}` } } : {}
        );

        console.log('Raw events data:', res.data);

        const now = new Date();
        // Filter for both events and tasks, and sort by date/time
        const items = (res.data || [])
          .filter((ev) => {
            const eventDate = new Date(ev.date);
            const isValidDate = !isNaN(eventDate.getTime());
            const isFuture = eventDate >= now;
            const isValidType = ev.type === 'event' || ev.type === 'task';

            console.log(
              `Event: ${ev.title}, Date: ${ev.date}, Type: ${ev.type}, Valid: ${isValidDate}, Future: ${isFuture}, ValidType: ${isValidType}`
            );

            return isValidDate && isFuture && isValidType;
          })
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 5); // Show next 5 items

        console.log('Filtered upcoming events:', items);
        setUpcomingEvents(items);
      } catch (err) {
        console.error('Error fetching upcoming events:', err);
        setUpcomingEvents([]);
      }
    };

    // Initial fetch
    fetchUpcomingEvents();

    // Poll every 5 seconds for real-time updates
    const interval = setInterval(fetchUpcomingEvents, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // This useEffect hook was previously used to set RGB CSS variables.
    // As per your instruction to not change dashboard.jsx CSS, especially colors,
    // and since the original styled components used hardcoded colors,
    // this block is no longer needed.
    // The BillingCard itself uses the --primary etc. variables, which are
    // expected to be defined in your global CSS (e.g., app.css or billinginvoice.css)
    // as per your initial root variable setup.
  }, []);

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
    if (authLoading || !currentUser) return;

    console.log('Initializing admin dashboard data for user:', currentUser);

    // Add a small delay to ensure auth context is fully ready
    const initTimer = setTimeout(() => {
      // Load persisted clock state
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

      // Load documents and user data
      loadDocuments();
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
              setUserData(currentUser); // Final fallback
            }
          } else {
            setUserData(currentUser); // Final fallback
          }
          setLoading(false);
        });
    }, 100); // Small delay to ensure auth context is fully ready

    return () => clearTimeout(initTimer);
  }, [authLoading, currentUser]);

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
  ];

  // Show loading state while auth is initializing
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

  console.log('userData:', userData);
  return (
    <DashboardPage>
      <DashboardHeader>
        <WelcomeContainer>
          <h1>Welcome back, {userData?.firmName || ''}</h1>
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
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/admin/clients')}
          >
            <FaUsers /> Client Management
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

          <Popup
            trigger={
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/admin/rcs-chat')}
              >
                <FaComments /> Open Messages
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
              <h3>Messages</h3>
              <p>Connect with your legal team in real-time.</p>
              <button
                onClick={() => navigate('/admin/rcs-chat')}
                style={{
                  width: '100%',
                  backgroundColor: '#1e3a8a',
                  color: 'white',
                  padding: '0.65rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  marginTop: '1rem',
                }}
              >
                Open Chat
              </button>
            </div>
          </Popup>
        </QuickActions>
      </DashboardHeader>

      <DashboardGrid>
        {/* Stats Section */}
        <StatsCard>
          <h3>
            <FaChartLine /> Practice Overview
          </h3>
          <StatsGrid>
            <StatItem onClick={() => handleStatNavigation('client')}>
              <StatIcon type="client">
                <FaUsers />
              </StatIcon>
              <StatInfo>
                <h4>{userData?.activeClients ?? 0}</h4>
                <p>Active Clients</p>
              </StatInfo>
            </StatItem>
            <StatItem onClick={() => handleStatNavigation('case')}>
              <StatIcon type="case">
                <FaFileAlt />
              </StatIcon>
              <StatInfo>
                <h4>{userData?.pendingCases ?? 0}</h4>
                <p>Pending Cases</p>
              </StatInfo>
            </StatItem>
            <StatItem onClick={() => handleStatNavigation('notification')}>
              <StatIcon type="notification">
                <FaBell />
              </StatIcon>
              <StatInfo>
                <h4>{userData?.notifications ?? 0}</h4>
                <p>Notifications</p>
              </StatInfo>
            </StatItem>
          </StatsGrid>
        </StatsCard>

        {/* Client Management Quick Access Card */}
        <ClientManagementCard>
          <CardHeader>
            <h3>
              <FaUsers /> Client Management
            </h3>
            <ViewAll to="/admin/clients">
              View All <FaChevronRight />
            </ViewAll>
          </CardHeader>
          <ClientCardContent>
            <ClientCardIcon>
              <FaUsers />
            </ClientCardIcon>
            <ClientCardTitle>Manage Clients</ClientCardTitle>
            <ClientCardDesc>
              Add, edit, and manage client information
            </ClientCardDesc>
            <ClientCardButton onClick={() => navigate('/admin/clients')}>
              Open Client Management
            </ClientCardButton>
          </ClientCardContent>
        </ClientManagementCard>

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
                      <span
                        style={{
                          color:
                            event.type === 'task' ? 'orange' : 'var(--primary)',
                          fontWeight: 600,
                          marginLeft: 8,
                        }}
                      >
                        {event.type === 'task' ? 'Task' : 'Event'}
                      </span>
                    </EventMeta>
                  </EventDetails>
                </EventItem>
              ))
            ) : (
              <p className="empty-message">No upcoming events or tasks</p>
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
                <span>{progress}%</span>
              </ProgressInfo>
              <ProgressBar>
                <ProgressFill style={{ width: `${progress}%` }} />
              </ProgressBar>
            </TaskProgress>
            <TaskList>
              {tasks.map((task) => (
                <TaskItem key={task.id}>
                  <TaskCheckbox
                    id={`task${task.id}`}
                    checked={task.completed}
                    onChange={() => handleToggle(task.id)}
                  />
                  <TaskLabel htmlFor={`task${task.id}`}>
                    <TaskTitle className="task-title">{task.title}</TaskTitle>
                    <TaskDue>{task.due}</TaskDue>
                  </TaskLabel>
                </TaskItem>
              ))}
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
              <option value="">Select a document</option>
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
                description={f.description}
                action={f.action}
                icon={f.icon}
                docId={selectedDocId}
                onClick={
                  f.title === '📄 PDF Viewing & Collaboration'
                    ? () => {
                        if (selectedDocId) {
                          navigate(`/admin/view-document/${selectedDocId}`);
                        }
                      }
                    : f.title === '📜 Version Control'
                      ? () => navigate(`/versions/${selectedDocId}`)
                      : undefined
                }
                disabled={
                  f.title === '📄 PDF Viewing & Collaboration' && !selectedDocId
                }
              />
            ))}
          </div>
        </DocumentCard>
      </DashboardGrid>
      {/* Removed RcsChatRoom component as it's now a direct navigation */}
    </DashboardPage>
  );
};

export default Dashboard;

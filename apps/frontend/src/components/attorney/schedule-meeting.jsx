import axios from 'axios';
import format from 'date-fns/format';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  FaArrowLeft,
  FaCalendarTimes,
  FaCheck,
  FaChevronDown,
  FaClock,
  FaInfoCircle,
  FaMapMarkerAlt,
  FaPlusCircle,
  FaTrash,
  FaVideo,
} from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { useAuth } from '../../context/client/AuthContext';

// Styled components
const ScheduleMeetingContainer = styled.div`
  padding: 2rem 1rem;
  max-width: 1200px;
  margin: 0 auto;
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  color: #2d3748;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #2c4f7c;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  margin-bottom: 1.5rem;
  padding: 0.5rem 0;
  transition: color 0.2s ease;

  &:hover {
    color: #1a365d;
  }

  svg {
    font-size: 0.875rem;
  }
`;

const ScheduleMeetingCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow:
    0 10px 25px -5px rgba(0, 0, 0, 0.05),
    0 10px 10px -5px rgba(0, 0, 0, 0.02);
  padding: 2.5rem;
  margin: 0 auto 2rem auto;
  max-width: 100%;
  border: 1px solid #edf2f7;

  @media (max-width: 768px) {
    padding: 1.75rem;
  }

  @media (max-width: 480px) {
    padding: 1.25rem;
    border-radius: 12px;
  }
`;

// New styled components for availability management
const AvailabilityHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const AvailabilityTitle = styled.h2`
  color: #1e293b;
  font-size: 1.875rem;
  font-weight: 700;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  @media (max-width: 480px) {
    font-size: 1.5rem;
  }
`;

const AvailabilitySubtitle = styled.p`
  color: #64748b;
  font-size: 1rem;
  margin: 0.5rem 0 0 0;
  font-weight: 400;
`;

const SettingsPanel = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: space-between;
    width: 100%;
  }
`;

const SettingGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #f8fafc;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
`;

const SettingLabel = styled.label`
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
  white-space: nowrap;
`;

const SettingSelect = styled.select`
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background: white;
  min-width: 80px;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const WeekGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const DayCard = styled.div`
  background: #fafbfc;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: #d1d5db;
    transform: translateY(-1px);
  }
`;

const DayHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const DayName = styled.h3`
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
`;

const DayToggle = styled.button`
  background: ${(props) => (props.$active ? '#10b981' : '#e5e7eb')};
  color: ${(props) => (props.$active ? 'white' : '#6b7280')};
  border: none;
  border-radius: 20px;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  &:hover {
    background: ${(props) => (props.$active ? '#059669' : '#d1d5db')};
  }
`;

const AddSlotSection = styled.div`
  background: white;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: #9ca3af;
    background: #f9fafb;
  }
`;

const AddSlotRow = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const TimeInputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  min-width: 120px;
`;

const TimeInput = styled.input`
  border: none;
  outline: none;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  width: 100%;
  background: transparent;
`;

const ModeSelect = styled.select`
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background: white;
  color: #374151;
  min-width: 120px;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const AddButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  white-space: nowrap;

  &:hover {
    background: #2563eb;
    transform: translateY(-1px);
  }

  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
`;

const SlotsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-height: 100px;
`;

const SlotItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: #d1d5db;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  }
`;

const SlotInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
`;

const SlotTime = styled.span`
  font-weight: 600;
  color: #1f2937;
  font-size: 0.875rem;
`;

const SlotMode = styled.span`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
  background: #f3f4f6;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  text-transform: capitalize;
`;

const RemoveButton = styled.button`
  background: #fee2e2;
  color: #dc2626;
  border: none;
  border-radius: 6px;
  padding: 0.375rem 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;

  &:hover {
    background: #fecaca;
    transform: scale(1.05);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  color: #9ca3af;
  font-size: 0.875rem;
  padding: 2rem 1rem;
  border: 2px dashed #e5e7eb;
  border-radius: 8px;
  background: #fafbfc;
`;

const HolidaySection = styled.div`
  background: #fef7f0;
  border: 1px solid #fed7aa;
  border-radius: 12px;
  padding: 1.5rem;
  margin-top: 2rem;
`;

const HolidayHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const HolidayTitle = styled.h3`
  color: #ea580c;
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
`;

const HolidayControls = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
`;

const HolidayPicker = styled(DatePicker)`
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  width: 200px;
`;

const HolidayList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const HolidayItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  color: #374151;
`;

// Responsive table wrapper to prevent overflow on small screens
const ResponsiveTableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 1rem;
  min-width: 700px; /* force horizontal scroll on very small screens */

  thead tr {
    background: #f1f5f9;
    color: #334155;
  }

  th,
  td {
    padding: 0.75rem;
    text-align: left;
    vertical-align: middle;
    white-space: nowrap;
  }

  tbody tr {
    border-bottom: 1px solid #f1f5f9;
  }
`;

const SaveIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${(props) => (props.$saving ? '#f59e0b' : '#10b981')};
  font-size: 0.875rem;
  font-weight: 500;
`;

const InfoTooltip = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: help;

  &:hover::after {
    content: attr(data-tooltip);
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: #1f2937;
    color: white;
    padding: 0.5rem 0.75rem;
    border-radius: 6px;
    font-size: 0.75rem;
    white-space: nowrap;
    z-index: 1000;
    margin-bottom: 0.25rem;
  }
`;

// Rest of your existing styled components...
const MeetingHeader = styled.div`
  margin-bottom: 2.5rem;
  text-align: center;

  h2 {
    color: #0f2942;
    margin-bottom: 0.5rem;
    font-size: 1.875rem;
    font-weight: 700;
    letter-spacing: -0.025em;

    @media (max-width: 480px) {
      font-size: 1.5rem;
    }
  }

  p {
    color: #718096;
    margin: 0;
    font-size: 1.125rem;

    @media (max-width: 480px) {
      font-size: 1rem;
    }
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: relative;

  ${(props) =>
    props.$active &&
    css`
      label {
        color: #0f2942;
      }
    `}
`;

const Label = styled.label`
  font-weight: 600;
  color: #4a5568;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
`;

const Required = styled.span`
  color: #e53e3e;
  margin-left: 2px;
`;

const FormRow = styled.div`
  display: flex;
  gap: 1.25rem;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1.5rem;
  }

  ${FormGroup} {
    flex: 1;
  }
`;

const Input = styled.input`
  padding: 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  background-color: white;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const TextArea = styled.textarea`
  padding: 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  resize: vertical;
  min-height: 120px;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const SelectWrapper = styled.div`
  position: relative;
`;

const Select = styled.select`
  padding: 0.875rem 1rem;
  padding-right: 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  appearance: none;
  background-color: white;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }
`;

const InputWithIcon = styled.div`
  position: relative;
`;

const InputIcon = styled.span`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  pointer-events: none;
`;

const SelectArrow = styled(FaChevronDown)`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  pointer-events: none;
  font-size: 0.875rem;
`;

const CheckboxGroup = styled.div`
  margin-top: 0.5rem;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  user-select: none;
  color: #4a5568;
  font-size: 0.9375rem;
`;

const CheckboxInput = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

const CheckboxCustom = styled.span`
  position: relative;
  height: 1.25rem;
  width: 1.25rem;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  transition: all 0.2s ease;
  flex-shrink: 0;

  ${CheckboxLabel}:hover & {
    border-color: #2c4f7c;
  }

  ${CheckboxInput}:checked ~ & {
    background-color: #2c4f7c;
    border-color: #2c4f7c;
  }

  &:after {
    content: '';
    position: absolute;
    display: none;
    left: 7px;
    top: 3px;
    width: 5px;
    height: 10px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  ${CheckboxInput}:checked ~ &:after {
    display: block;
  }
`;

const Alert = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  font-weight: 500;
  font-size: 0.9375rem;
`;

const AlertError = styled(Alert)`
  background-color: #fff5f5;
  color: #e53e3e;
  border-left: 4px solid #e53e3e;
`;

const AlertSuccess = styled(Alert)`
  background-color: #f0fff4;
  color: #38a169;
  border-left: 4px solid #38a169;
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: flex-end;

  @media (max-width: 768px) {
    flex-direction: column-reverse;
  }
`;

const Button = styled.button`
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const PrimaryButton = styled(Button)`
  background-color: #1a365d;
  color: white;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:hover {
    background-color: #2c4f7c;
  }

  &:active {
    background-color: #2b6cb0;
  }

  &:disabled {
    background-color: #bee3f8;
    cursor: not-allowed;
  }
`;

const SecondaryButton = styled(Button)`
  background-color: white;
  color: #4a5568;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:hover {
    background-color: #f7fafc;
    border-color: #cbd5e0;
  }

  &:active {
    background-color: #edf2f7;
  }
`;

// Google-styled animated button for opening Calendar (icon, shimmer, ripple)
const shimmer = keyframes`
  0% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
`;

const glowPulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(66,133,244,.25); }
  70% { box-shadow: 0 0 0 10px rgba(66,133,244,0); }
  100% { box-shadow: 0 0 0 0 rgba(66,133,244,0); }
`;

const GoogleCalendarButton = styled(SecondaryButton)`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  border-radius: 12px;
  padding: 0.8rem 1.1rem;
  border: 1px solid #e2e8f0;
  background:
    linear-gradient(#fff, #fff) padding-box,
    linear-gradient(135deg, #4285f4, #34a853, #fbbc05, #ea4335) border-box;
  border: 1px solid transparent;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;

  .gc-icon {
    position: relative;
    width: 22px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    background: #fff;
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.06);
  }

  .gc-label {
    font-weight: 700;
    color: #1f2937;
    letter-spacing: 0.2px;
  }

  // moving highlight sheen
  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: 40%;
    background: linear-gradient(
      120deg,
      transparent 0%,
      rgba(66, 133, 244, 0.1) 35%,
      rgba(52, 168, 83, 0.1) 50%,
      rgba(251, 188, 5, 0.1) 65%,
      rgba(234, 67, 53, 0.1) 80%,
      transparent 100%
    );
    transform: translateX(-120%);
    pointer-events: none;
  }

  &:hover::before {
    animation: ${shimmer} 1.4s ease;
  }

  // underline grow on hover
  &::after {
    content: '';
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 6px;
    height: 2px;
    background: linear-gradient(90deg, #4285f4, #34a853, #fbbc05, #ea4335);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.25s ease;
  }

  &:hover::after {
    transform: scaleX(1);
  }

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 26px rgba(66, 133, 244, 0.16);
    border-color: rgba(66, 133, 244, 0.35);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 4px 12px rgba(66, 133, 244, 0.18) inset;
  }

  &:focus-visible {
    outline: none;
    animation: ${glowPulse} 1.8s ease-out;
  }

  // basic center ripple
  .ripple {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(
      80px 80px at center,
      rgba(66, 133, 244, 0.12),
      transparent 60%
    );
    opacity: 0;
    transition: opacity 0.35s ease;
    pointer-events: none;
  }

  &:active .ripple {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &::before,
    &::after {
      animation: none;
      transition: none;
    }
  }
`;

const Spinner = styled.span`
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: ${keyframes`
    to { transform: rotate(360deg); }
  `} 1s ease-in-out infinite;
`;

const Hint = styled.small`
  color: #718096;
  font-size: 0.8125rem;
  margin-top: 0.25rem;
  display: block;
`;

// Constants
const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const BUFFER_OPTIONS = [
  { value: 0, label: 'No buffer' },
  { value: 10, label: '10 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 20, label: '20 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
];

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

// Component
const ScheduleMeeting = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const lawyerId = currentUser?._id || localStorage.getItem('lawyerId');
  const BACKEND_URL = (
    process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1'
  ).replace(/\/+$/, '');
  const token =
    localStorage.getItem('token') || localStorage.getItem('authToken');

  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    duration: '',
    location: '',
    meetingType: '',
    participants: '',
    relatedCase: '',
    description: '',
    reminder: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [casesData, setCasesData] = useState([]);
  const [freeSlots, setFreeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [activeField, setActiveField] = useState(null);

  // --- Weekly Availability State ---
  const [availability, setAvailability] = useState(
    Array(7)
      .fill()
      .map((_, idx) => ({
        day_of_week: idx,
        available_slots: [],
        timezone: 'UTC',
        enabled: false,
      }))
  );
  const [bufferTime, setBufferTime] = useState(0);
  const [holidays, setHolidays] = useState([]);
  const [newSlot, setNewSlot] = useState({});
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [savingAvailability, setSavingAvailability] = useState(false);

  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  // Calendar connect state
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState('');
  const [isCalendarConnected, setIsCalendarConnected] = useState(false);
  const API_BASE = (
    process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001/v1'
  ).replace(/\/+$/, '');

  // Fetch "cases" (unchanged)
  useEffect(() => {
    const fetchCases = async () => {
      try {
        const mockCases = [
          { id: 1, title: 'Wilson v. State' },
          { id: 2, title: 'Hernandez Estate' },
          { id: 3, title: 'Johnson Contract Dispute' },
          { id: 4, title: 'Davis Family Trust' },
          { id: 5, title: 'Rivera Immigration Case' },
        ];
        setCasesData(mockCases);
      } catch (err) {
        console.error('Error fetching cases:', err);
      }
    };
    fetchCases();
  }, []);

  // Fetch free slots when date changes
  useEffect(() => {
    const fetchFreeSlots = async () => {
      if (!formData.date) {
        setFreeSlots([]);
        return;
      }
      setLoadingSlots(true);
      try {
        const response = await axios.get(
          `${BACKEND_URL}/availability/${lawyerId}?date=${formData.date}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFreeSlots(response.data.slots || []);
      } catch (err) {
        console.error('Error fetching free slots:', err);
        setFreeSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchFreeSlots();
  }, [formData.date, lawyerId]);

  // Fetch Weekly Availability on Mount
  useEffect(() => {
    const fetchAvailability = async () => {
      setLoadingAvailability(true);
      try {
        const today = new Date().toISOString().split('T')[0];
        const response = await axios.get(
          `${BACKEND_URL}/availability/${lawyerId}?date=${today}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const fetchedAvailability = Array.isArray(response.data)
          ? response.data
          : [];

        // Initialize availability array with fetched data
        const initializedAvailability = Array(7)
          .fill()
          .map((_, idx) => {
            const dayData = fetchedAvailability.find(
              (d) => d.day_of_week === idx
            );
            return {
              day_of_week: idx,
              available_slots: dayData?.available_slots || [],
              timezone: dayData?.timezone || 'UTC',
              enabled: dayData?.available_slots?.length > 0 || false,
            };
          });

        setAvailability(initializedAvailability);
      } catch (err) {
        console.error('Error fetching availability:', err);
      } finally {
        setLoadingAvailability(false);
      }
    };
    fetchAvailability();
  }, [lawyerId]);

  // Fetch appointments on mount
  useEffect(() => {
    async function fetchAppointments() {
      setAppointmentsLoading(true);
      try {
        const response = await axios.get(
          `${BACKEND_URL}/appointments/lawyer?date=${selectedDate}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAppointments(response.data.appointments || []);
      } catch (err) {
        setAppointments([]);
      } finally {
        setAppointmentsLoading(false);
      }
    }
    fetchAppointments();
  }, [selectedDate, lawyerId]);

  // Map appointments to calendar events
  const calendarEvents = (appointments || []).map((appt) => ({
    title: appt.clientName || appt.client?.name || 'Appointment',
    start: new Date(appt.start_datetime || appt.start),
    end: new Date(appt.end_datetime || appt.end),
    allDay: false,
    resource: appt,
  }));

  const handleConnectGoogleCalendar = async () => {
    setConnectError('');
    setConnectLoading(true);
    try {
      // Pass JWT in state so backend can associate callback with the user
      const res = await axios.get(`${API_BASE}/api/calendar/google/auth`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { state: token },
      });
      const url = res?.data?.url;
      if (url) {
        window.location.href = url;
      } else {
        setConnectError('Failed to get Google consent URL.');
      }
    } catch (e) {
      setConnectError(
        e?.response?.data?.error || e.message || 'Failed to start Google OAuth.'
      );
    } finally {
      setConnectLoading(false);
    }
  };

  // Detect successful OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('calendar') === 'connected') {
      setIsCalendarConnected(true);
      setSuccess('Google Calendar connected successfully.');
      // Clean the query string to avoid repeated banners on refresh
      navigate('/schedule-meeting', { replace: true });
    }
  }, [location.search, navigate]);

  // On mount, fetch current user to persist calendar connected state
  useEffect(() => {
    const fetchMe = async () => {
      try {
        if (!token) return;
        const me = await axios.get(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const linked =
          me?.data?.user?.calendar_linked &&
          me?.data?.user?.calendar_provider === 'google';
        setIsCalendarConnected(!!linked);
      } catch (e) {
        // ignore
      }
    };
    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openGoogleCalendar = () => {
    window.open(
      'https://calendar.google.com/calendar/u/0/r',
      '_blank',
      'noopener'
    );
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFocus = (fieldName) => {
    setActiveField(fieldName);
  };

  const handleBlur = () => {
    setActiveField(null);
  };

  // Toggle day availability
  const handleDayToggle = (dayIdx) => {
    setAvailability((prev) =>
      prev.map((day, idx) =>
        idx === dayIdx ? { ...day, enabled: !day.enabled } : day
      )
    );
  };

  // Add Slot with improved UX
  const handleAddSlot = async (dayIdx) => {
    const slot = newSlot[dayIdx];
    if (!slot || !slot.start || !slot.end) return;

    // Validate time range
    if (slot.start >= slot.end) {
      setError('End time must be after start time');
      return;
    }

    setSavingAvailability(true);
    setError('');

    try {
      const dayAvail = availability[dayIdx];
      const mode = slot.mode || 'in-person';

      // Generate individual 30-minute slots from the time range
      const newSlots = [];
      let current = dayjs(`2000-01-01T${slot.start}`);
      const end = dayjs(`2000-01-01T${slot.end}`);

      while (current.isBefore(end)) {
        newSlots.push(`${current.format('HH:mm')}|${mode}`);
        current = current.add(30, 'minute');
      }

      const updatedSlots = [...dayAvail.available_slots, ...newSlots];

      await axios.post(
        `${BACKEND_URL}/v1/availability/lawyer`,
        {
          lawyer_id: lawyerId,
          day_of_week: dayIdx,
          available_slots: updatedSlots,
          timezone: dayAvail.timezone,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAvailability((prev) =>
        prev.map((day, idx) =>
          idx === dayIdx
            ? {
                ...day,
                available_slots: updatedSlots,
                enabled: true,
              }
            : day
        )
      );

      setNewSlot((prev) => ({
        ...prev,
        [dayIdx]: { start: '', end: '', mode: 'in-person' },
      }));

      setSuccess('Time slot added successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error adding slot:', err);
      setError('Failed to add time slot. Please try again.');
    } finally {
      setSavingAvailability(false);
    }
  };

  // Remove Slot with confirmation
  const handleRemoveSlot = async (dayIdx, slotIdx) => {
    if (!window.confirm('Are you sure you want to remove this time slot?')) {
      return;
    }

    setSavingAvailability(true);
    try {
      const dayAvail = availability[dayIdx];
      const updatedSlots = dayAvail.available_slots.filter(
        (_, i) => i !== slotIdx
      );

      await axios.post(
        `${BACKEND_URL}/v1/availability/lawyer`,
        {
          lawyer_id: lawyerId,
          day_of_week: dayIdx,
          available_slots: updatedSlots,
          timezone: dayAvail.timezone,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAvailability((prev) =>
        prev.map((day, idx) =>
          idx === dayIdx
            ? {
                ...day,
                available_slots: updatedSlots,
                enabled: updatedSlots.length > 0,
              }
            : day
        )
      );

      setSuccess('Time slot removed successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error removing slot:', err);
      setError('Failed to remove time slot. Please try again.');
    } finally {
      setSavingAvailability(false);
    }
  };

  // Buffer Time Change
  const handleBufferChange = (e) => {
    setBufferTime(Number(e.target.value));
    // TODO: Save buffer time to backend if supported
  };

  // Holiday Management
  const handleAddHoliday = (date) => {
    if (!date) return;
    if (holidays.some((h) => h.getTime() === date.getTime())) {
      setError('This date is already marked as a holiday');
      return;
    }
    setHolidays((prev) => [...prev, date]);
    setSuccess('Holiday added successfully!');
    setTimeout(() => setSuccess(''), 3000);
    // TODO: Save to backend if supported
  };

  const handleRemoveHoliday = (idx) => {
    setHolidays((prev) => prev.filter((_, i) => i !== idx));
    setSuccess('Holiday removed successfully!');
    setTimeout(() => setSuccess(''), 3000);
    // TODO: Remove from backend if supported
  };

  // Format slot display
  const formatSlotDisplay = (slot) => {
    const [time, mode] = slot.split('|');
    return { time, mode: mode || 'in-person' };
  };

  // Get mode icon
  const getModeIcon = (mode) => {
    switch (mode) {
      case 'video':
        return <FaVideo />;
      case 'in-person':
        return <FaMapMarkerAlt />;
      default:
        return <FaMapMarkerAlt />;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    // Basic validation
    if (!formData.title || !formData.date || !formData.time) {
      setError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    try {
      // Map form data to backend booking payload
      const bookingPayload = {
        lawyer_id: lawyerId,
        date: formData.date,
        time: formData.time,
        mode:
          formData.meetingType === 'video' ||
          formData.meetingType === 'Video Call'
            ? 'video'
            : 'in-person',
        notes: formData.description || '',
      };

      console.log('📤 Booking appointment:', bookingPayload);
      const response = await axios.post(
        `${BACKEND_URL}/appointments/book`,
        bookingPayload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('📥 Response from backend:', response.data);

      const appointmentFromBackend = response.data.appointment;
      const newEvent = {
        _id: appointmentFromBackend._id,
        start_datetime: appointmentFromBackend.start_datetime,
        end_datetime: appointmentFromBackend.end_datetime,
        mode: appointmentFromBackend.mode,
        notes: appointmentFromBackend.notes,
      };

      setSuccess('Meeting scheduled successfully! Redirecting...');
      // Recheck calendar link status in case it changed
      try {
        const me = await axios.get(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const linked =
          me?.data?.user?.calendar_linked &&
          me?.data?.user?.calendar_provider === 'google';
        setIsCalendarConnected(!!linked);
      } catch {}
      setTimeout(() => {
        navigate('/dashboard', {
          state: {
            success: true,
            message: `Meeting "${formData.title}" scheduled successfully`,
            newEvent,
          },
        });
      }, 1500);
    } catch (err) {
      console.error('Error scheduling meeting:', err);
      if (err.response?.status === 409) {
        setError('That time slot is already booked.');
      } else {
        setError(
          err.message || 'Failed to schedule meeting. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScheduleMeetingContainer>
      <BackButton onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back to Dashboard
      </BackButton>

      {/* Error/Success Messages */}
      {error && <AlertError>{error}</AlertError>}
      {success && <AlertSuccess>{success}</AlertSuccess>}

      {/* Weekly Availability Management Section */}
      <ScheduleMeetingCard>
        <AvailabilityHeader>
          <div>
            <AvailabilityTitle>
              <FaClock />
              Weekly Availability Management
              <InfoTooltip data-tooltip="Set your weekly schedule and manage time slots">
                <FaInfoCircle size={16} color="#64748b" />
              </InfoTooltip>
            </AvailabilityTitle>
            <AvailabilitySubtitle>
              Configure your weekly schedule and manage available time slots for
              client appointments
            </AvailabilitySubtitle>
          </div>
          <SettingsPanel>
            <SettingGroup>
              <SettingLabel>Buffer Time:</SettingLabel>
              <SettingSelect value={bufferTime} onChange={handleBufferChange}>
                {BUFFER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </SettingSelect>
            </SettingGroup>
            <SaveIndicator $saving={savingAvailability}>
              {savingAvailability ? (
                <>
                  <Spinner />
                  Saving...
                </>
              ) : (
                <>
                  <FaCheck />
                  Changes saved
                </>
              )}
            </SaveIndicator>
          </SettingsPanel>
        </AvailabilityHeader>

        <WeekGrid>
          {WEEKDAYS.map((day, idx) => {
            const dayAvailability = availability[idx] || {
              available_slots: [],
              enabled: false,
            };
            const isEnabled = dayAvailability.enabled;

            return (
              <DayCard key={day}>
                <DayHeader>
                  <DayName>{day}</DayName>
                  <DayToggle
                    $active={isEnabled}
                    onClick={() => handleDayToggle(idx)}
                  >
                    {isEnabled ? 'Active' : 'Inactive'}
                  </DayToggle>
                </DayHeader>

                {isEnabled && (
                  <>
                    <AddSlotSection>
                      <AddSlotRow>
                        <TimeInputGroup>
                          <FaClock color="#6b7280" size={14} />
                          <TimeInput
                            type="time"
                            value={newSlot[idx]?.start || ''}
                            onChange={(e) =>
                              setNewSlot((prev) => ({
                                ...prev,
                                [idx]: { ...prev[idx], start: e.target.value },
                              }))
                            }
                            placeholder="Start time"
                          />
                        </TimeInputGroup>

                        <span style={{ color: '#6b7280', fontWeight: '500' }}>
                          to
                        </span>

                        <TimeInputGroup>
                          <FaClock color="#6b7280" size={14} />
                          <TimeInput
                            type="time"
                            value={newSlot[idx]?.end || ''}
                            onChange={(e) =>
                              setNewSlot((prev) => ({
                                ...prev,
                                [idx]: { ...prev[idx], end: e.target.value },
                              }))
                            }
                            placeholder="End time"
                          />
                        </TimeInputGroup>

                        <ModeSelect
                          value={newSlot[idx]?.mode || 'in-person'}
                          onChange={(e) =>
                            setNewSlot((prev) => ({
                              ...prev,
                              [idx]: { ...prev[idx], mode: e.target.value },
                            }))
                          }
                        >
                          <option value="in-person">In Person</option>
                          <option value="video">Video Call</option>
                        </ModeSelect>

                        <AddButton
                          type="button"
                          onClick={() => handleAddSlot(idx)}
                          disabled={
                            savingAvailability ||
                            !newSlot[idx]?.start ||
                            !newSlot[idx]?.end
                          }
                        >
                          <FaPlusCircle />
                          Add Slot
                        </AddButton>
                      </AddSlotRow>
                    </AddSlotSection>

                    <SlotsList>
                      {dayAvailability.available_slots.length === 0 ? (
                        <EmptyState>
                          No time slots configured for {day}.
                          <br />
                          Add your first time slot above to get started.
                        </EmptyState>
                      ) : (
                        dayAvailability.available_slots.map((slot, slotIdx) => {
                          const { time, mode } = formatSlotDisplay(slot);
                          return (
                            <SlotItem key={slotIdx}>
                              <SlotInfo>
                                <SlotTime>{time}</SlotTime>
                                <SlotMode>
                                  {getModeIcon(mode)}
                                  {mode}
                                </SlotMode>
                              </SlotInfo>
                              <RemoveButton
                                type="button"
                                onClick={() => handleRemoveSlot(idx, slotIdx)}
                                title="Remove this time slot"
                              >
                                <FaTrash size={12} />
                              </RemoveButton>
                            </SlotItem>
                          );
                        })
                      )}
                    </SlotsList>
                  </>
                )}

                {!isEnabled && (
                  <EmptyState>
                    {day} is currently inactive.
                    <br />
                    Click "Inactive" above to enable this day.
                  </EmptyState>
                )}
              </DayCard>
            );
          })}
        </WeekGrid>

        {/* Holiday Management */}
        <HolidaySection>
          <HolidayHeader>
            <FaCalendarTimes color="#ea580c" />
            <HolidayTitle>Holiday & Unavailable Dates</HolidayTitle>
            <InfoTooltip data-tooltip="Mark dates when you're unavailable for appointments">
              <FaInfoCircle size={14} color="#ea580c" />
            </InfoTooltip>
          </HolidayHeader>

          <HolidayControls>
            <HolidayPicker
              selected={null}
              onChange={handleAddHoliday}
              placeholderText="Select a date to mark as unavailable"
              minDate={new Date()}
              dateFormat="MMM dd, yyyy"
            />
          </HolidayControls>

          {holidays.length > 0 ? (
            <HolidayList>
              {holidays.map((date, idx) => (
                <HolidayItem key={idx}>
                  {date.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  <RemoveButton
                    type="button"
                    onClick={() => handleRemoveHoliday(idx)}
                    title="Remove this holiday"
                  >
                    <FaTrash size={10} />
                  </RemoveButton>
                </HolidayItem>
              ))}
            </HolidayList>
          ) : (
            <EmptyState style={{ marginTop: '1rem' }}>
              No holidays marked. Select dates above when you'll be unavailable.
            </EmptyState>
          )}
        </HolidaySection>
      </ScheduleMeetingCard>

      {/* Calendar View Section */}
      <ScheduleMeetingCard
        style={{
          background: '#f9fafb',
          boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
          border: 'none',
        }}
      >
        <MeetingHeader
          style={{
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2
            style={{
              fontWeight: 800,
              fontSize: '2.2rem',
              color: '#1e293b',
              marginBottom: 0,
              letterSpacing: '-1px',
            }}
          >
            Calendar View (Week)
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {isCalendarConnected ? (
              <>
                <GoogleCalendarButton
                  type="button"
                  onClick={openGoogleCalendar}
                  title="Open Google Calendar in a new tab"
                >
                  <span className="gc-icon" aria-hidden>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="3"
                        y="4"
                        width="18"
                        height="18"
                        rx="3.2"
                        fill="#fff"
                        stroke="#CBD5E1"
                      />
                      <rect
                        x="3"
                        y="8"
                        width="18"
                        height="2.4"
                        fill="#4285F4"
                      />
                      <rect
                        x="6.5"
                        y="12"
                        width="11"
                        height="7"
                        rx="1.4"
                        fill="#4285F4"
                      />
                      <path
                        d="M6 6h2"
                        stroke="#EA4335"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M10 6h2"
                        stroke="#FBBC05"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M14 6h2"
                        stroke="#34A853"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="gc-label">Open Google Calendar</span>
                  <span className="ripple" />
                </GoogleCalendarButton>
                <span
                  style={{
                    color: '#16a34a',
                    fontWeight: 600,
                    fontSize: 14,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <FaCheck /> Connected
                </span>
              </>
            ) : (
              <SecondaryButton
                type="button"
                onClick={handleConnectGoogleCalendar}
                disabled={connectLoading}
                title="Connect your Google Calendar to sync appointments"
              >
                {connectLoading ? <Spinner /> : null}
                {connectLoading ? 'Connecting...' : 'Connect Google Calendar'}
              </SecondaryButton>
            )}
          </div>
        </MeetingHeader>
        {connectError ? (
          <div
            style={{
              color: '#b91c1c',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              padding: '0.5rem 0.75rem',
              borderRadius: 8,
              marginBottom: '0.75rem',
            }}
          >
            {connectError}
          </div>
        ) : null}
        <div
          style={{
            minHeight: 400,
            background: '#fff',
            borderRadius: 10,
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            padding: '2rem',
          }}
        >
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 350 }}
            views={['week', 'day']}
            defaultView="week"
            onNavigate={(date) =>
              setSelectedDate(date.toISOString().split('T')[0])
            }
          />
        </div>
      </ScheduleMeetingCard>

      {/* Appointment Management Section */}
      <ScheduleMeetingCard
        style={{
          background: '#f9fafb',
          boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
          border: 'none',
        }}
      >
        <MeetingHeader>
          <h2
            style={{
              fontWeight: 800,
              fontSize: '2.2rem',
              color: '#1e293b',
              marginBottom: '1.5rem',
              letterSpacing: '-1px',
            }}
          >
            Appointment Management
          </h2>
        </MeetingHeader>
        <ResponsiveTableWrapper style={{ padding: '2rem' }}>
          <StyledTable>
            <thead>
              <tr style={{ background: '#f1f5f9', color: '#334155' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Time</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>
                  Client
                </th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>
                  Status
                </th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {appointmentsLoading ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{ textAlign: 'center', padding: '2rem' }}
                  >
                    Loading appointments...
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{ textAlign: 'center', padding: '2rem' }}
                  >
                    No appointments found for the selected date.
                  </td>
                </tr>
              ) : (
                appointments.map((appt) => (
                  <tr
                    key={appt._id || appt.id}
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                  >
                    <td style={{ padding: '0.75rem' }}>
                      {appt.start_datetime
                        ? new Date(appt.start_datetime).toLocaleDateString()
                        : '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {appt.start_datetime && appt.end_datetime
                        ? `${new Date(appt.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(appt.end_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        : '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {appt.clientName || appt.client?.name || '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span
                        style={{
                          background:
                            appt.status === 'confirmed'
                              ? '#dcfce7'
                              : appt.status === 'pending'
                                ? '#fef3c7'
                                : '#fee2e2',
                          color:
                            appt.status === 'confirmed'
                              ? '#166534'
                              : appt.status === 'pending'
                                ? '#92400e'
                                : '#991b1b',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          textTransform: 'capitalize',
                        }}
                      >
                        {appt.status || 'pending'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <div
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        {appt.status === 'pending' && (
                          <>
                            <button
                              style={{
                                background: '#22c55e',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 6,
                                padding: '0.4rem 0.8rem',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                              }}
                            >
                              Accept
                            </button>
                            <button
                              style={{
                                background: '#ef4444',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 6,
                                padding: '0.4rem 0.8rem',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                              }}
                            >
                              Decline
                            </button>
                          </>
                        )}
                        <button
                          style={{
                            background: '#f59e0b',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 6,
                            padding: '0.4rem 0.8rem',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: '500',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          style={{
                            background: '#3b82f6',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 6,
                            padding: '0.4rem 0.8rem',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            fontWeight: '500',
                          }}
                        >
                          Reschedule
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </StyledTable>
        </ResponsiveTableWrapper>
      </ScheduleMeetingCard>
    </ScheduleMeetingContainer>
  );
};

export default ScheduleMeeting;

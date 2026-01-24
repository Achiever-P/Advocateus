import axios from 'axios';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { useEffect, useRef, useState } from 'react';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaPlus,
} from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../../hooks/client/useAuth';
import { useFetch } from '../../../hooks/client/useFetch';
import '../../../styles/pages/calender.css';

dayjs.extend(utc);

const USER_ID = 'user123'; // Replace with actual user logic if needed

const CalendarPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { data: appointments, loading, error } = useFetch('/api/appointments');

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState('week'); // 'month', 'week', 'year'
  const [events, setEvents] = useState([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState('event');
  const [addForm, setAddForm] = useState({
    title: '',
    date: '',
    time: '',
    endTime: '',
    description: '',
    location: '',
  });
  // Set showAllPanel to true by default for admin users
  const [showAllPanel, setShowAllPanel] = useState(false);
  const [hideAll, setHideAll] = useState(false);

  // Google Calendar connect state
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState('');
  const [isCalendarConnected, setIsCalendarConnected] = useState(false);
  // Server base from API URL (trim /api/v1)
  const API_URL = (
    process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1'
  ).replace(/\/+$/, '');
  const SERVER_BASE = API_URL.replace(/\/api(?:\/v1)?$/, '');

  // Draggable FAB state
  const calendarPageRef = useRef(null);
  const [fabPos, setFabPos] = useState(() => {
    const saved = localStorage.getItem('fabPos');
    return saved ? JSON.parse(saved) : { bottom: 32, right: 32 };
  });
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Get current month and year
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Month names for header
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  // Day names for headers
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Helper to get a valid token (returns undefined if invalid)
  const getAuthToken = () => {
    const t = (
      localStorage.getItem('authToken') ||
      localStorage.getItem('token') ||
      ''
    ).trim();
    if (!t || t.toLowerCase() === 'null' || t.toLowerCase() === 'undefined')
      return undefined;
    return t;
  };

  // Helper to include client timezone in requests (normalize to canonical IANA)
  const tzHeader = () => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const map = {
      'Asia/Calcutta': 'Asia/Kolkata',
      'Asia/Katmandu': 'Asia/Kathmandu',
      'Asia/Saigon': 'Asia/Ho_Chi_Minh',
    };
    const canonical = map[tz] || tz;
    return { 'X-Timezone': canonical };
  };

  // Fetch events from backend
  const fetchEvents = async () => {
    try {
      const token = getAuthToken();
      const res = await axios.get(
        `${SERVER_BASE}/api/calendarevent/events`,
        token
          ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
          : { headers: { ...tzHeader() } }
      );
      // Convert date fields to Date objects and ensure event_id is present
      const eventsWithDates = (res.data || []).map((event) => ({
        ...event,
        event_id: event.event_id || event._id, // fallback if event_id missing
        start: event.start
          ? new Date(event.start)
          : event.startTime
            ? new Date(event.startTime)
            : undefined,
        end: event.end
          ? new Date(event.end)
          : event.endTime
            ? new Date(event.endTime)
            : undefined,
        date: event.date ? new Date(event.date) : undefined,
        startTime: event.startTime ? new Date(event.startTime) : undefined,
        endTime: event.endTime ? new Date(event.endTime) : undefined,
      }));
      setEvents(eventsWithDates);
      console.log('Fetched events/tasks:', eventsWithDates);
    } catch (err) {
      console.error('Failed to fetch events:', err);
      setEvents([]);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Detect successful OAuth callback and persist connect state
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('calendar') === 'connected') {
      setIsCalendarConnected(true);
      // Clean the query string on this page
      navigate('/calendar', { replace: true });
    }
  }, [location.search, navigate]);

  useEffect(() => {
    const checkLinked = async () => {
      try {
        const token = getAuthToken();
        if (!token) return;
        const me = await axios.get(`${SERVER_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const linked =
          me?.data?.user?.calendar_linked &&
          me?.data?.user?.calendar_provider === 'google';
        setIsCalendarConnected(!!linked);
      } catch {}
    };
    checkLinked();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnectGoogleCalendar = async () => {
    setConnectError('');
    setConnectLoading(true);
    try {
      const token = getAuthToken();
      const res = await axios.get(
        `${SERVER_BASE}/api/calendar/google/auth`,
        token
          ? {
              headers: { Authorization: `Bearer ${token}` },
              params: { state: token, redirect: '/calendar' },
            }
          : { params: { redirect: '/calendar' } }
      );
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

  const openGoogleCalendar = () => {
    window.open(
      'https://calendar.google.com/calendar/u/0/r',
      '_blank',
      'noopener'
    );
  };

  useEffect(() => {
    if (appointments) {
      // Format appointments data for calendar
      const formattedEvents = appointments.map((appointment) => ({
        id: appointment.id,
        title: appointment.title || `Meeting with ${appointment.lawyer.name}`,
        start: appointment.startTime
          ? new Date(appointment.startTime)
          : undefined,
        end: appointment.endTime ? new Date(appointment.endTime) : undefined,
        lawyer: appointment.lawyer,
        location: appointment.location || 'Virtual',
        type: appointment.type || 'Consultation',
        status: appointment.status || 'Scheduled',
        date: appointment.startTime
          ? new Date(appointment.startTime)
          : undefined,
        startTime: appointment.startTime
          ? new Date(appointment.startTime)
          : undefined,
        endTime: appointment.endTime
          ? new Date(appointment.endTime)
          : undefined,
      }));

      setEvents(formattedEvents);
    }
  }, [appointments]);

  // Function to navigate to previous month
  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  // Function to navigate to next month
  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Function to handle date selection
  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  // Function to change calendar view
  const changeView = (view) => {
    setCalendarView(view);
  };

  // Generate the days in the month
  const generateCalendarDays = () => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const calendar = [];

    // Previous month days
    for (let i = 0; i < firstDayOfMonth; i++) {
      const prevMonthDay = daysInPrevMonth - firstDayOfMonth + i + 1;
      const date = new Date(currentYear, currentMonth - 1, prevMonthDay);
      calendar.push({
        date,
        day: prevMonthDay,
        currentMonth: false,
        isToday: false,
        hasEvents: hasEventsOnDate(date),
      });
    }

    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentYear, currentMonth, i);
      calendar.push({
        date,
        day: i,
        currentMonth: true,
        isToday:
          i === today.getDate() &&
          currentMonth === today.getMonth() &&
          currentYear === today.getFullYear(),
        hasEvents: hasEventsOnDate(date),
      });
    }

    // Calculate days needed to fill the calendar grid (for 6 rows max)
    const totalDaysDisplayed = 42; // 6 rows of 7 days
    const remainingDays = totalDaysDisplayed - calendar.length;

    // Next month days
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(currentYear, currentMonth + 1, i);
      calendar.push({
        date,
        day: i,
        currentMonth: false,
        isToday: false,
        hasEvents: hasEventsOnDate(date),
      });
    }

    return calendar;
  };

  // Check if a date has events
  const hasEventsOnDate = (date) => {
    if (!events || events.length === 0) return false;

    return events.some((event) => {
      let eventDate = undefined;
      if (event.date instanceof Date) eventDate = event.date;
      else if (event.start instanceof Date) eventDate = event.start;
      else if (event.startTime instanceof Date) eventDate = event.startTime;
      else if (event.date) eventDate = new Date(event.date);
      else if (event.start) eventDate = new Date(event.start);
      else if (event.startTime) eventDate = new Date(event.startTime);

      return (
        eventDate &&
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Get events for the selected date
  const getDayEvents = (date) => {
    if (!events || events.length === 0) return [];

    return events
      .filter((event) => {
        let eventDate = undefined;
        if (event.date instanceof Date) eventDate = event.date;
        else if (event.start instanceof Date) eventDate = event.start;
        else if (event.startTime instanceof Date) eventDate = event.startTime;
        else if (event.date) eventDate = new Date(event.date);
        else if (event.start) eventDate = new Date(event.start);
        else if (event.startTime) eventDate = new Date(event.startTime);

        return (
          eventDate &&
          eventDate.getDate() === date.getDate() &&
          eventDate.getMonth() === date.getMonth() &&
          eventDate.getFullYear() === date.getFullYear()
        );
      })
      .sort((a, b) => {
        let aDate = 0;
        if (a.date instanceof Date) aDate = a.date;
        else if (a.start instanceof Date) aDate = a.start;
        else if (a.startTime instanceof Date) aDate = a.startTime;
        else if (a.date) aDate = new Date(a.date);
        else if (a.start) aDate = new Date(a.start);
        else if (a.startTime) aDate = new Date(a.startTime);

        let bDate = 0;
        if (b.date instanceof Date) bDate = b.date;
        else if (b.start instanceof Date) bDate = b.start;
        else if (b.startTime instanceof Date) bDate = b.startTime;
        else if (b.date) bDate = new Date(b.date);
        else if (b.start) bDate = new Date(b.start);
        else if (b.startTime) bDate = new Date(b.startTime);

        return aDate - bDate;
      });
  };

  // Format time for display
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper: Get start of current week (Sunday)
  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  };

  // Helper: Get days in current week
  const getWeekDays = () => {
    const start = getStartOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  };

  // Helper: Get events for a week day
  const getEventsForDate = (date) => {
    if (!events || events.length === 0) return [];
    return events
      .filter((event) => {
        let eventDate = undefined;
        if (event.date instanceof Date) eventDate = event.date;
        else if (event.start instanceof Date) eventDate = event.start;
        else if (event.startTime instanceof Date) eventDate = event.startTime;
        else if (event.date) eventDate = new Date(event.date);
        else if (event.start) eventDate = new Date(event.start);
        else if (event.startTime) eventDate = new Date(event.startTime);

        return (
          eventDate &&
          eventDate.getDate() === date.getDate() &&
          eventDate.getMonth() === date.getMonth() &&
          eventDate.getFullYear() === date.getFullYear()
        );
      })
      .sort((a, b) => {
        let aDate = 0;
        if (a.date instanceof Date) aDate = a.date;
        else if (a.start instanceof Date) aDate = a.start;
        else if (a.startTime instanceof Date) aDate = a.startTime;
        else if (a.date) aDate = new Date(a.date);
        else if (a.start) aDate = new Date(a.start);
        else if (a.startTime) aDate = new Date(a.startTime);

        let bDate = 0;
        if (b.date instanceof Date) bDate = b.date;
        else if (b.start instanceof Date) bDate = b.start;
        else if (b.startTime instanceof Date) bDate = b.startTime;
        else if (b.date) bDate = new Date(b.date);
        else if (b.start) bDate = new Date(b.start);
        else if (b.startTime) bDate = new Date(b.startTime);

        return aDate - bDate;
      });
  };

  // Year view: get all months
  const getAllMonths = () => Array.from({ length: 12 }, (_, i) => i);

  // Helper: Generate days for a mini month calendar
  const generateMiniMonthDays = (year, month) => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    // Fill leading empty days
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    // Fill days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const selectedDayEvents = getDayEvents(selectedDate);

  const handleAddClick = () => setShowAddMenu((v) => !v);
  const handleAddOption = (type) => {
    setAddType(type);
    setShowAddMenu(false);
    setShowAddModal(true);
  };
  // 1. Always open the add form when a date is clicked
  const handleAddFormChange = (e) => {
    const { name, value } = e.target;
    setAddForm((f) => ({ ...f, [name]: value }));
  };
  // Unified real-time polling for events
  useEffect(() => {
    if (hideAll) {
      setEvents([]);
      return;
    }
    let interval;
    const poll = async () => {
      if (showAllPanel) {
        // Poll all events for admin/global view
        try {
          const token = getAuthToken();
          const res = await axios.get(
            `${SERVER_BASE}/api/calendarevent/events/all`,
            token
              ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
              : { headers: { ...tzHeader() } }
          );
          const eventsWithDates = (res.data || []).map((event) => ({
            ...event,
            event_id: event.event_id || event._id,
            start: event.start
              ? new Date(event.start)
              : event.startTime
                ? new Date(event.startTime)
                : undefined,
            end: event.end
              ? new Date(event.end)
              : event.endTime
                ? new Date(event.endTime)
                : undefined,
            date: event.date ? new Date(event.date) : undefined,
            startTime: event.startTime ? new Date(event.startTime) : undefined,
            endTime: event.endTime ? new Date(event.endTime) : undefined,
          }));
          setEvents(eventsWithDates);
        } catch (err) {
          setEvents([]);
        }
      } else {
        // Poll only user's events
        await fetchEvents();
      }
    };
    poll();
    interval = setInterval(poll, 10000);
    return () => clearInterval(interval);
  }, [showAllPanel, hideAll]);

  // After add/edit/delete, always call the correct fetch
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      let payload = {
        ...addForm,
        type: addType,
        event_id: uuidv4(),
      };
      if (addType === 'event') {
        payload.date = addForm.date;
        if (addForm.time) {
          payload.startTime = addForm.date + 'T' + addForm.time;
        }
        if (addForm.endTime) {
          payload.endTime = addForm.date + 'T' + addForm.endTime;
        }
        payload.location = addForm.location;
      } else {
        payload.date = addForm.date;
        delete payload.location;
        delete payload.startTime;
        delete payload.endTime;
      }
      const token = getAuthToken();
      await axios.post(
        `${SERVER_BASE}/api/calendarevent/events`,
        payload,
        token
          ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
          : { headers: { ...tzHeader() } }
      );
      setShowAddModal(false);
      setAddForm({
        title: '',
        date: '',
        time: '',
        endTime: '',
        description: '',
        location: '',
      });
      if (showAllPanel) {
        // If panel is open, poll all events
        const token = getAuthToken();
        const res = await axios.get(
          `${SERVER_BASE}/api/calendarevent/events/all`,
          token
            ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
            : { headers: { ...tzHeader() } }
        );
        const eventsWithDates = (res.data || []).map((event) => ({
          ...event,
          event_id: event.event_id || event._id,
          start: event.start
            ? new Date(event.start)
            : event.startTime
              ? new Date(event.startTime)
              : undefined,
          end: event.end
            ? new Date(event.end)
            : event.endTime
              ? new Date(event.endTime)
              : undefined,
          date: event.date ? new Date(event.date) : undefined,
          startTime: event.startTime ? new Date(event.startTime) : undefined,
          endTime: event.endTime ? new Date(event.endTime) : undefined,
        }));
        setEvents(eventsWithDates);
      } else {
        await fetchEvents();
      }
      toast.success(`${addType === 'task' ? 'Task' : 'Event'} added!`);
    } catch (err) {
      toast.error('Failed to add.');
    }
  };

  // Add a useEffect to close the menu when clicking outside
  useEffect(() => {
    const closeMenu = () => setShowAddMenu(false);
    if (showAddMenu) {
      window.addEventListener('click', closeMenu);
      return () => window.removeEventListener('click', closeMenu);
    }
  }, [showAddMenu]);

  // Drag handlers
  const handleFabMouseDown = (e) => {
    e.preventDefault();
    setDragging(true);
    setDragOffset({ x: e.clientX, y: e.clientY });
  };
  useEffect(() => {
    if (!dragging) return;
    const handleMouseMove = (e) => {
      const winWidth = window.innerWidth;
      const winHeight = window.innerHeight;
      let newLeft =
        (fabPos.left !== undefined
          ? fabPos.left
          : winWidth - fabPos.right - 64) +
        (e.clientX - dragOffset.x);
      let newTop =
        (fabPos.top !== undefined
          ? fabPos.top
          : winHeight - fabPos.bottom - 64) +
        (e.clientY - dragOffset.y);
      // Clamp within window
      newLeft = Math.max(0, Math.min(winWidth - 64, newLeft));
      newTop = Math.max(0, Math.min(winHeight - 64, newTop));
      // Prevent overlap with calendar grid and sidebar
      const forbiddenRects = [];
      const grid = document.querySelector('.calendar-grid');
      if (grid) forbiddenRects.push(grid.getBoundingClientRect());
      const sidebar = document.querySelector('.calendar-details');
      if (sidebar) forbiddenRects.push(sidebar.getBoundingClientRect());
      forbiddenRects.forEach((forbidden) => {
        const fabRect = {
          left: newLeft,
          top: newTop,
          right: newLeft + 64,
          bottom: newTop + 64,
        };
        if (
          fabRect.right > forbidden.left &&
          fabRect.left < forbidden.right &&
          fabRect.bottom > forbidden.top &&
          fabRect.top < forbidden.bottom
        ) {
          // Snap horizontally
          if (fabRect.left < forbidden.left) newLeft = forbidden.left - 64;
          else if (fabRect.right > forbidden.right) newLeft = forbidden.right;
          // Snap vertically
          if (fabRect.top < forbidden.top) newTop = forbidden.top - 64;
          else if (fabRect.bottom > forbidden.bottom) newTop = forbidden.bottom;
          // Clamp again
          newLeft = Math.max(0, Math.min(winWidth - 64, newLeft));
          newTop = Math.max(0, Math.min(winHeight - 64, newTop));
        }
      });
      setFabPos({ left: newLeft, top: newTop });
      setDragOffset({ x: e.clientX, y: e.clientY });
    };
    const handleMouseUp = () => {
      setDragging(false);
      localStorage.setItem('fabPos', JSON.stringify(fabPos));
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dragOffset, fabPos]);

  // Helper to check if a date has events or tasks
  const getDayTypes = (date) => {
    const types = { event: false, task: false };
    if (!events || events.length === 0) return types;
    events.forEach((event) => {
      // Use event.date if available, otherwise event.start or event.startTime
      let eventDate = undefined;
      if (event.date instanceof Date) eventDate = event.date;
      else if (event.start instanceof Date) eventDate = event.start;
      else if (event.startTime instanceof Date) eventDate = event.startTime;
      else if (event.date) eventDate = new Date(event.date);
      else if (event.start) eventDate = new Date(event.start);
      else if (event.startTime) eventDate = new Date(event.startTime);

      if (
        eventDate &&
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      ) {
        if (event.type === 'task') types.task = true;
        else types.event = true;
      }
    });
    return types;
  };

  // Add state for modals and selected event
  const [eventToDelete, setEventToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [eventToViewEdit, setEventToViewEdit] = useState(null);
  const [showViewEditModal, setShowViewEditModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    date: '',
    time: '',
    endTime: '',
    description: '',
    location: '',
  });

  // Handle Delete
  const handleDelete = async () => {
    if (!eventToDelete) return;
    try {
      const token = getAuthToken();
      await axios.delete(
        `${SERVER_BASE}/api/calendarevent/events/${eventToDelete.event_id}`,
        token
          ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
          : { headers: { ...tzHeader() } }
      );
      setEvents((prevEvents) =>
        prevEvents.filter((ev) => ev.event_id !== eventToDelete.event_id)
      );
      toast.success('Event/Task deleted!');
      setShowDeleteModal(false);
      setEventToDelete(null);
      if (showAllPanel) {
        const token = getAuthToken();
        const res = await axios.get(
          `${SERVER_BASE}/api/calendarevent/events/all`,
          token
            ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
            : { headers: { ...tzHeader() } }
        );
        const eventsWithDates = (res.data || []).map((event) => ({
          ...event,
          event_id: event.event_id || event._id,
          start: event.start
            ? new Date(event.start)
            : event.startTime
              ? new Date(event.startTime)
              : undefined,
          end: event.end
            ? new Date(event.end)
            : event.endTime
              ? new Date(event.endTime)
              : undefined,
          date: event.date ? new Date(event.date) : undefined,
          startTime: event.startTime ? new Date(event.startTime) : undefined,
          endTime: event.endTime ? new Date(event.endTime) : undefined,
        }));
        setEvents(eventsWithDates);
      } else {
        await fetchEvents();
      }
    } catch (err) {
      console.error('Failed to delete event:', err);
      toast.error('Failed to delete.');
    }
  };

  // Handle View/Edit
  const openViewModal = (item) => {
    setEventToViewEdit(item);
    setEditMode(false);
    setShowViewEditModal(true);
  };
  const openEditModal = (item) => {
    setEventToViewEdit(item);
    setEditForm({
      title: item.title || '',
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
      time: item.startTime
        ? new Date(item.startTime).toISOString().slice(11, 16)
        : '',
      endTime: item.endTime
        ? new Date(item.endTime).toISOString().slice(11, 16)
        : '',
      description: item.description || '',
      location: item.location || '',
    });
    setEditMode(true);
    setShowViewEditModal(true);
  };
  const handleEditFormChange = (e) =>
    setEditForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!eventToViewEdit) return;
    try {
      const payload = {
        ...eventToViewEdit,
        title: editForm.title,
        date: editForm.date,
        description: editForm.description,
        location: editForm.location,
      };
      if (editForm.time) {
        payload.startTime = editForm.date + 'T' + editForm.time;
      }
      if (editForm.endTime) {
        payload.endTime = editForm.date + 'T' + editForm.endTime;
      }
      const token = getAuthToken();
      await axios.put(
        `${SERVER_BASE}/api/calendarevent/events/${eventToViewEdit.event_id}`,
        payload,
        token
          ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
          : { headers: { ...tzHeader() } }
      );
      toast.success('Event/Task updated!');
      setShowViewEditModal(false);
      setEventToViewEdit(null);
      if (showAllPanel) {
        const token = getAuthToken();
        const res = await axios.get(
          `${SERVER_BASE}/api/calendarevent/events/all`,
          token
            ? { headers: { Authorization: `Bearer ${token}`, ...tzHeader() } }
            : { headers: { ...tzHeader() } }
        );
        const eventsWithDates = (res.data || []).map((event) => ({
          ...event,
          event_id: event.event_id || event._id,
          start: event.start
            ? new Date(event.start)
            : event.startTime
              ? new Date(event.startTime)
              : undefined,
          end: event.end
            ? new Date(event.end)
            : event.endTime
              ? new Date(event.endTime)
              : undefined,
          date: event.date ? new Date(event.date) : undefined,
          startTime: event.startTime ? new Date(event.startTime) : undefined,
          endTime: event.endTime ? new Date(event.endTime) : undefined,
        }));
        setEvents(eventsWithDates);
      } else {
        await fetchEvents();
      }
    } catch (err) {
      console.error('Failed to update event:', err);
      toast.error('Failed to update.');
    }
  };

  // Fetch all events/tasks (admin view)
  const fetchAllEvents = async () => {
    try {
      const res = await axios.get(
        `${SERVER_BASE}/api/calendarevent/events/all`,
        {
          headers: (function () {
            const t = getAuthToken();
            return t
              ? { Authorization: `Bearer ${t}`, ...tzHeader() }
              : { ...tzHeader() };
          })(),
        }
      );
      const eventsWithDates = (res.data || []).map((event) => ({
        ...event,
        event_id: event.event_id || event._id, // fallback if event_id missing
        start: event.start
          ? new Date(event.start)
          : event.startTime
            ? new Date(event.startTime)
            : undefined,
        end: event.end
          ? new Date(event.end)
          : event.endTime
            ? new Date(event.endTime)
            : undefined,
        date: event.date ? new Date(event.date) : undefined,
        startTime: event.startTime ? new Date(event.startTime) : undefined,
        endTime: event.endTime ? new Date(event.endTime) : undefined,
      }));
      setEvents(eventsWithDates);
    } catch (err) {
      console.error('Failed to fetch all events:', err);
      setEvents([]);
    }
  };

  // Real-time polling for all events/tasks when panel is open
  useEffect(() => {
    let interval;
    if (showAllPanel) {
      const poll = async () => {
        await fetchAllEvents();
      };
      poll();
      interval = setInterval(poll, 10000); // Poll every 10s
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [showAllPanel]);

  // Role-based permissions
  const canEdit =
    currentUser &&
    ['client', 'lawyer', 'attorney', 'admin', 'firm', 'employee'].includes(
      currentUser.role
    );
  const isAdminOrFirm =
    currentUser &&
    (currentUser.role === 'admin' || currentUser.role === 'firm');

  // Ensure showAllPanel is set to true for admin/firm after currentUser loads
  useEffect(() => {
    console.log(
      'DEBUG: currentUser',
      currentUser,
      'showAllPanel',
      showAllPanel
    );
    if (
      currentUser &&
      (currentUser.role === 'admin' || currentUser.role === 'firm')
    ) {
      console.log('DEBUG: Setting showAllPanel to true for admin/firm');
      setShowAllPanel(true);
    } else {
      // Force-disable global panel for non-admin/firm
      setShowAllPanel(false);
    }
  }, [currentUser]);

  // [IMMERSIVE UI REFACTOR START]
  // 1. Add state for sidebar collapse (for mobile)
  // 2. Add transition classes and timeline event rendering in the sidebar
  // [IMMERSIVE UI REFACTOR END]

  if (loading) {
    return (
      <div className="calendar-loading">
        <div className="spinner"></div>
        <p>Loading your calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="calendar-error">
        <p>There was an error loading your calendar. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="calendar-page" ref={calendarPageRef}>
      {/* Google Calendar Connect Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0 }}>Legal Calendar</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {isCalendarConnected ? (
            <>
              <button
                className="btn btn-secondary"
                onClick={openGoogleCalendar}
                title="Open Google Calendar"
              >
                Open Google Calendar
              </button>
              <span style={{ color: '#16a34a', fontWeight: 600, fontSize: 14 }}>
                Connected
              </span>
            </>
          ) : (
            <button
              className="btn btn-secondary"
              onClick={handleConnectGoogleCalendar}
              disabled={connectLoading}
              title="Connect Google Calendar"
            >
              {connectLoading ? 'Connecting...' : 'Connect Google Calendar'}
            </button>
          )}
        </div>
      </div>
      {connectError ? (
        <div
          style={{
            color: '#b91c1c',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            padding: '0.5rem 0.75rem',
            borderRadius: 8,
            marginBottom: 12,
          }}
        >
          {connectError}
        </div>
      ) : null}
      <FaArrowLeft
        style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }}
        onClick={() => window.history.back()}
      />
      <div className="calendar-header immersive-header">
        <div className="calendar-header-content">
          <h2>Legal Calendar</h2>
          <p>Manage your appointments and legal schedule</p>
        </div>
        <div className="calendar-controls">
          <div className="calendar-nav">
            <button onClick={prevMonth} className="nav-btn immersive-nav-btn">
              <FaChevronLeft />
            </button>
            <h3>
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <button onClick={nextMonth} className="nav-btn immersive-nav-btn">
              <FaChevronRight />
            </button>
          </div>
          <div className="view-options">
            <button
              className={`view-btn immersive-view-btn ${calendarView === 'week' ? 'active' : ''}`}
              onClick={() => changeView('week')}
            >
              Week
            </button>
            <button
              className={`view-btn immersive-view-btn ${calendarView === 'month' ? 'active' : ''}`}
              onClick={() => changeView('month')}
            >
              Month
            </button>
            <button
              className={`view-btn immersive-view-btn ${calendarView === 'year' ? 'active' : ''}`}
              onClick={() => changeView('year')}
            >
              Year
            </button>
          </div>
        </div>
      </div>
      <div className="calendar-container">
        {/* Month View */}
        {calendarView === 'month' && (
          <div className="calendar-grid immersive-calendar-grid">
            {/* Calendar header with day names */}
            <div className="calendar-days-header">
              {dayNames.map((day, index) => (
                <div key={index} className="day-name">
                  {day}
                </div>
              ))}
            </div>
            {/* Calendar grid with days */}
            <div className="calendar-days-grid">
              {generateCalendarDays().map((day, index) => {
                const types = getDayTypes(day.date);
                return (
                  <div
                    key={index}
                    className={`calendar-day ${!day.currentMonth ? 'other-month' : ''} \
                                ${day.isToday ? 'today' : ''} \
                                ${
                                  selectedDate.getDate() ===
                                    day.date.getDate() &&
                                  selectedDate.getMonth() ===
                                    day.date.getMonth() &&
                                  selectedDate.getFullYear() ===
                                    day.date.getFullYear()
                                    ? 'selected'
                                    : ''
                                }`}
                    style={{
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (day.currentMonth) {
                        e.target.style.background = 'var(--gray-light)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (day.currentMonth) {
                        e.target.style.background = '';
                      }
                    }}
                    onClick={() => {
                      setSelectedDate(day.date);
                      const dateStr = dayjs(day.date).format('YYYY-MM-DD');
                      const existingEvents = getDayEvents(day.date);

                      if (canEdit && existingEvents.length === 0) {
                        setAddForm({
                          title: '',
                          date: dateStr,
                          time: '',
                          endTime: '',
                          description: '',
                          location: '',
                        });
                        setAddType('event');
                        setShowAddModal(true);
                      } else {
                        setShowAddModal(false); // Close the add form if open
                      }
                    }}
                  >
                    <span className="day-number">{day.day}</span>
                    <div
                      style={{
                        display: 'flex',
                        gap: 2,
                        marginTop: 2,
                        justifyContent: 'center',
                      }}
                    >
                      {types.event && (
                        <span
                          title="Event"
                          style={{
                            display: 'inline-block',
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: 'var(--primary)',
                            marginRight: types.task ? 2 : 0,
                          }}
                        ></span>
                      )}
                      {types.task && (
                        <span
                          title="Task"
                          style={{
                            display: 'inline-block',
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: 'orange',
                          }}
                        ></span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Professional legend below the calendar grid */}
            <div className="calendar-legend-card">
              <div className="calendar-legend-item">
                <span className="calendar-legend-dot event"></span>
                <span className="calendar-legend-label">Event</span>
              </div>
              <div className="calendar-legend-item">
                <span className="calendar-legend-dot task"></span>
                <span className="calendar-legend-label">Task</span>
              </div>
            </div>
          </div>
        )}
        {/* Week View */}
        {calendarView === 'week' && (
          <div className="calendar-week-view immersive-calendar-grid">
            <div className="calendar-days-header">
              {dayNames.map((day, idx) => (
                <div key={idx} className="day-name">
                  {day}
                </div>
              ))}
            </div>
            <div className="calendar-week-grid">
              {getWeekDays().map((date, idx) => (
                <div
                  key={idx}
                  className={`calendar-day${date.toDateString() === selectedDate.toDateString() ? ' selected' : ''}`}
                  onClick={() => handleDateSelect(date)}
                >
                  <span className="day-number">{date.getDate()}</span>
                  {getEventsForDate(date).length > 0 && (
                    <div className="event-indicator"></div>
                  )}
                  <div className="week-events-list">
                    {getEventsForDate(date).map((event, i) => (
                      <div key={i} className="event-title-mini">
                        {event.title}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Year View */}
        {calendarView === 'year' && (
          <div className="calendar-year-view immersive-calendar-grid">
            <div className="year-months-grid">
              {getAllMonths().map((monthIdx) => (
                <div
                  key={monthIdx}
                  className={`year-month-mini${monthIdx === currentMonth ? ' current' : ''}`}
                  onClick={() => {
                    setCurrentDate(new Date(currentYear, monthIdx, 1));
                    setCalendarView('month');
                  }}
                >
                  <div className="mini-month-header">
                    {monthNames[monthIdx]}
                  </div>
                  <div className="mini-month-days-header">
                    {dayNames.map((d, i) => (
                      <span key={i} className="mini-day-name">
                        {d[0]}
                      </span>
                    ))}
                  </div>
                  <div className="mini-month-days-grid">
                    {generateMiniMonthDays(currentYear, monthIdx).map(
                      (date, i) =>
                        date ? (
                          <span
                            key={i}
                            className={`mini-day${date.toDateString() === new Date().toDateString() ? ' today' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentDate(date);
                              setSelectedDate(date);
                              setCalendarView('month');
                            }}
                          >
                            {date.getDate()}
                            {/* Event dot if events exist on this day */}
                            {hasEventsOnDate(date) && (
                              <span className="mini-event-dot"></span>
                            )}
                          </span>
                        ) : (
                          <span key={i} className="mini-day empty"></span>
                        )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Sidebar and other details remain unchanged */}
        <div className="calendar-details immersive-sidebar">
          <div className="selected-date">
            <h4>
              <FaCalendarAlt />
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </h4>
          </div>
          <div className="day-events timeline-list">
            {selectedDayEvents.length > 0 ? (
              <ul className="timeline-ul">
                {selectedDayEvents.map((event, index) => (
                  <li
                    key={index}
                    className="timeline-item"
                    onClick={() => openViewModal(event)}
                  >
                    <div
                      className={`timeline-dot ${event.type === 'task' ? 'task-dot' : 'event-dot'}`}
                    ></div>
                    <div className="timeline-content">
                      <div className="timeline-title">{event.title}</div>
                      <div className="timeline-meta">
                        {event.type !== 'task' && event.startTime && (
                          <span>
                            {formatTime(new Date(event.startTime))}
                            {event.endTime
                              ? ` - ${formatTime(new Date(event.endTime))}`
                              : ''}
                          </span>
                        )}
                        <span className="timeline-type">
                          {event.type === 'task' ? 'Task' : 'Event'}
                        </span>
                      </div>
                      {event.description && (
                        <div className="timeline-desc">{event.description}</div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="no-events">
                <p>No events or tasks for this day.</p>
                {canEdit && (
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      const dateStr = dayjs(selectedDate).format('YYYY-MM-DD');
                      setAddForm({
                        title: '',
                        date: dateStr,
                        time: '',
                        endTime: '',
                        description: '',
                        location: '',
                      });
                      setAddType('event');
                      setShowAddModal(true);
                    }}
                  >
                    <FaPlus style={{ marginRight: 8 }} />
                    Add Event/Task
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Task/Event Drawer */}
      {canEdit && showAddModal && (
        <div
          className="drawer-form"
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            height: '100%',
            width: 400,
            background: '#fff',
            zIndex: 1200,
            boxShadow: '-2px 0 16px rgba(0,0,0,0.12)',
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.3s',
            transform: 'translateX(0)',
          }}
        >
          <button
            onClick={() => setShowAddModal(false)}
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              background: 'none',
              border: 'none',
              fontSize: 28,
              cursor: 'pointer',
              color: 'var(--primary)',
            }}
            aria-label="Close"
          >
            &times;
          </button>
          <h3 style={{ marginBottom: 24, marginTop: 0 }}>
            {addType === 'task' ? 'Add Task' : 'Add Event'}
          </h3>
          <form
            onSubmit={handleAddSubmit}
            style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ marginBottom: 16 }}>
              <label>Type</label>
              <select
                name="type"
                value={addType}
                onChange={(e) => setAddType(e.target.value)}
                className="form-control"
              >
                <option value="event">Event</option>
                <option value="task">Task</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label>Title</label>
              <input
                name="title"
                value={addForm.title}
                onChange={handleAddFormChange}
                required
                className="form-control"
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={addForm.date}
                onChange={handleAddFormChange}
                required
                className="form-control"
              />
            </div>
            {addType === 'event' && (
              <>
                <div style={{ marginBottom: 16 }}>
                  <label>Start Time</label>
                  <input
                    type="time"
                    name="time"
                    value={addForm.time}
                    onChange={handleAddFormChange}
                    className="form-control"
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label>End Time</label>
                  <input
                    type="time"
                    name="endTime"
                    value={addForm.endTime}
                    onChange={handleAddFormChange}
                    className="form-control"
                  />
                </div>
              </>
            )}
            <div style={{ marginBottom: 16 }}>
              <label>Description</label>
              <textarea
                name="description"
                value={addForm.description}
                onChange={handleAddFormChange}
                className="form-control"
              />
            </div>
            {addType === 'event' && (
              <div style={{ marginBottom: 16 }}>
                <label>Location</label>
                <input
                  name="location"
                  value={addForm.location}
                  onChange={handleAddFormChange}
                  className="form-control"
                />
              </div>
            )}
            <div
              style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}
            >
              <button
                type="button"
                className="btn"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Collapsible All Events/Tasks Panel */}
      {isAdminOrFirm && (
        <div style={{ marginTop: 24 }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              if (!hideAll) {
                setHideAll(true);
                setShowAllPanel(false);
                setEvents([]);
              } else {
                setHideAll(false);
                setShowAllPanel(true);
              }
            }}
          >
            {hideAll ? 'Show' : 'Hide'} All Events & Tasks
          </button>
          {showAllPanel && !hideAll && (
            <div
              style={{
                marginTop: 12,
                background: '#fff',
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                padding: 16,
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 15,
                }}
              >
                <thead>
                  <tr style={{ background: 'var(--gray-light)' }}>
                    <th
                      style={{
                        padding: 8,
                        textAlign: 'left',
                        verticalAlign: 'middle',
                      }}
                    >
                      Title
                    </th>
                    <th
                      style={{
                        padding: 8,
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      Type
                    </th>
                    <th
                      style={{
                        padding: 8,
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      Date
                    </th>
                    <th
                      style={{
                        padding: 8,
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      Location
                    </th>
                    <th
                      style={{
                        padding: 8,
                        textAlign: 'center',
                        verticalAlign: 'middle',
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: 'center',
                          padding: 16,
                          verticalAlign: 'middle',
                        }}
                      >
                        No events or tasks found.
                      </td>
                    </tr>
                  ) : (
                    events.map((item, idx) => (
                      <tr
                        key={item.event_id || idx}
                        style={{ borderBottom: '1px solid #eee' }}
                      >
                        <td
                          style={{
                            padding: 8,
                            textAlign: 'left',
                            verticalAlign: 'middle',
                          }}
                        >
                          {item.title}
                        </td>
                        <td
                          style={{
                            padding: 8,
                            textAlign: 'center',
                            verticalAlign: 'middle',
                          }}
                        >
                          {item.type === 'task' ? 'Task' : 'Event'}
                        </td>
                        <td
                          style={{
                            padding: 8,
                            textAlign: 'center',
                            verticalAlign: 'middle',
                          }}
                        >
                          {item.date
                            ? new Date(item.date).toLocaleDateString()
                            : ''}
                        </td>
                        <td
                          style={{
                            padding: 8,
                            textAlign: 'center',
                            verticalAlign: 'middle',
                          }}
                        >
                          {item.type === 'event' ? item.location : ''}
                        </td>
                        <td
                          style={{
                            padding: 8,
                            textAlign: 'center',
                            verticalAlign: 'middle',
                          }}
                        >
                          <button
                            className="btn btn-sm"
                            onClick={() => openViewModal(item)}
                          >
                            View
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={() => openEditModal(item)}
                            style={{ marginLeft: 4 }}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => {
                              setEventToDelete(item);
                              setShowDeleteModal(true);
                            }}
                            style={{ marginLeft: 4 }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showDeleteModal && (
        <div
          className="modal"
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: 400,
            height: '100vh',
            background: 'rgba(0,0,0,0.15)',
            zIndex: 3000,
          }}
        >
          <div
            className="modal-content"
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              height: '100%',
              width: 400,
              background: '#fff',
              boxShadow: '-2px 0 16px rgba(0,0,0,0.12)',
              padding: 32,
              borderRadius: '8px 0 0 8px',
              minWidth: 320,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <h4>Delete Confirmation</h4>
            <p>Are you sure you want to delete "{eventToDelete?.title}"?</p>
            <div
              style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}
            >
              <button className="btn btn-danger" onClick={handleDelete}>
                Yes, Delete
              </button>
              <button className="btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {showViewEditModal && (
        <div
          className="modal"
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: 400,
            height: '100vh',
            background: 'rgba(0,0,0,0.15)',
            zIndex: 3000,
          }}
        >
          <div
            className="modal-content"
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              height: '100%',
              width: 400,
              background: '#fff',
              boxShadow: '-2px 0 16px rgba(0,0,0,0.12)',
              padding: 32,
              borderRadius: '8px 0 0 8px',
              minWidth: 340,
              maxWidth: 400,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <button
              onClick={() => setShowViewEditModal(false)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'none',
                border: 'none',
                fontSize: 28,
                cursor: 'pointer',
                color: 'var(--primary)',
              }}
              aria-label="Close"
            >
              &times;
            </button>
            {!editMode ? (
              <>
                <h4>Event/Task Details</h4>
                <div>
                  <b>Title:</b> {eventToViewEdit?.title}
                </div>
                <div>
                  <b>Date:</b>{' '}
                  {eventToViewEdit?.date
                    ? new Date(eventToViewEdit.date).toLocaleDateString()
                    : ''}
                </div>
                {eventToViewEdit?.type === 'event' && (
                  <>
                    <div>
                      <b>Time:</b>{' '}
                      {eventToViewEdit?.startTime
                        ? new Date(
                            eventToViewEdit.startTime
                          ).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}{' '}
                      -{' '}
                      {eventToViewEdit?.endTime
                        ? new Date(eventToViewEdit.endTime).toLocaleTimeString(
                            [],
                            { hour: '2-digit', minute: '2-digit' }
                          )
                        : ''}
                    </div>
                    <div>
                      <b>Location:</b> {eventToViewEdit?.location}
                    </div>
                  </>
                )}
                <div>
                  <b>Description:</b> {eventToViewEdit?.description}
                </div>
                <div
                  style={{
                    marginTop: 16,
                    display: 'flex',
                    gap: 8,
                    justifyContent: 'flex-end',
                  }}
                >
                  <button
                    className="btn btn-primary"
                    onClick={() => openEditModal(eventToViewEdit)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn"
                    onClick={() => setShowViewEditModal(false)}
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <h4>Edit Event/Task</h4>
                <form
                  onSubmit={handleEditSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div>
                    <label>Title</label>
                    <input
                      name="title"
                      value={editForm.title}
                      onChange={handleEditFormChange}
                      required
                      className="form-control"
                    />
                  </div>
                  <div>
                    <label>Date</label>
                    <input
                      type="date"
                      name="date"
                      value={editForm.date}
                      onChange={handleEditFormChange}
                      required
                      className="form-control"
                    />
                  </div>
                  {eventToViewEdit?.type === 'event' && (
                    <>
                      <div>
                        <label>Start Time</label>
                        <input
                          type="time"
                          name="time"
                          value={editForm.time}
                          onChange={handleEditFormChange}
                          className="form-control"
                        />
                      </div>
                      <div>
                        <label>End Time</label>
                        <input
                          type="time"
                          name="endTime"
                          value={editForm.endTime}
                          onChange={handleEditFormChange}
                          className="form-control"
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={editForm.description}
                      onChange={handleEditFormChange}
                      className="form-control"
                    />
                  </div>
                  {eventToViewEdit?.type === 'event' && (
                    <div>
                      <label>Location</label>
                      <input
                        name="location"
                        value={editForm.location}
                        onChange={handleEditFormChange}
                        className="form-control"
                      />
                    </div>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setEditMode(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Save
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Floating Action Button for adding events/tasks */}
      <div
        className="fab"
        style={{
          position: 'fixed',
          left: fabPos.left !== undefined ? fabPos.left : 'auto',
          top: fabPos.top !== undefined ? fabPos.top : 'auto',
          right: fabPos.right !== undefined ? fabPos.right : 32,
          bottom: fabPos.bottom !== undefined ? fabPos.bottom : 32,
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'var(--primary)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          fontSize: 24,
          userSelect: 'none',
          transition: dragging ? 'none' : 'all 0.2s ease',
        }}
        onMouseDown={handleFabMouseDown}
        onClick={() => {
          const dateStr = dayjs(selectedDate).format('YYYY-MM-DD');
          setAddForm({
            title: '',
            date: dateStr,
            time: '',
            endTime: '',
            description: '',
            location: '',
          });
          setAddType('event');
          setShowAddModal(true);
        }}
        title="Add Event/Task"
      >
        <FaPlus />
      </div>
    </div>
  );
};

export default CalendarPage;

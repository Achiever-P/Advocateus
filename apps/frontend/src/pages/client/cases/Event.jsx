import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  User,
  Clock,
  Filter,
  Search,
  ChevronLeft,
  FileText,
  Video,
  Users,
  AlertCircle,
} from 'lucide-react';

// Inline style definitions
const themeFont = {
  fontFamily: "'Outfit', 'Segoe UI', sans-serif",
};

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F9FAFB',
    ...themeFont,
  },
  header: {
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    borderBottom: '1px solid #D1D5DB',
    padding: '0 1rem',
    height: '4rem',
    display: 'flex',
    alignItems: 'center',
  },
  headerContent: {
    maxWidth: '112rem',
    margin: '0 auto',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '4rem',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  headerBtn: {
    display: 'flex',
    alignItems: 'center',
    color: '#4B5563',
    background: 'none',
    border: 0,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'color 0.2s',
    padding: 0,
  },
  headerTitle: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#111827',
    ...themeFont,
  },
  headerDivider: {
    width: '1px',
    height: '1.5rem',
    backgroundColor: '#D1D5DB',
    margin: '0 1rem',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  viewToggleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    background: '#F3F4F6',
    borderRadius: '0.5rem',
    padding: '0.25rem',
  },
  viewToggleBtn: (active) => ({
    padding: '0.25rem 0.75rem',
    fontSize: '0.875rem',
    borderRadius: '0.3rem',
    background: active ? '#FFFFFF' : 'none',
    color: active ? '#111827' : '#4B5563',
    fontWeight: 500,
    border: 0,
    cursor: 'pointer',
    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.07)' : 'none',
    transition: 'background 0.2s, color 0.2s',
    ...themeFont,
  }),
  container: {
    maxWidth: '112rem',
    margin: '0 auto',
    padding: '2rem 1rem',
    ...themeFont,
  },
  filterRow: {
    background: '#FFFFFF',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    padding: '1.5rem',
    marginBottom: '2rem',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  searchWrapper: {
    position: 'relative',
    flex: 1,
    minWidth: 0,
  },
  searchInput: {
    width: '100%',
    paddingLeft: '2.5rem',
    paddingRight: '1rem',
    paddingTop: '0.5rem',
    paddingBottom: '0.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    outline: 'none',
    fontSize: '1rem',
    lineHeight: '1.5rem',
    ...themeFont,
  },
  searchIcon: {
    position: 'absolute',
    left: '0.75rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#9CA3AF',
    width: '1.25rem',
    height: '1.25rem',
    pointerEvents: 'none',
  },
  filterSelectWrapper: {
    position: 'relative',
    minWidth: '220px',
  },
  filterSelect: {
    width: '100%',
    paddingLeft: '2.5rem',
    paddingRight: '2rem',
    paddingTop: '0.5rem',
    paddingBottom: '0.5rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    outline: 'none',
    backgroundColor: '#FFFFFF',
    fontSize: '1rem',
    lineHeight: '1.5rem',
    appearance: 'none',
    color: '#374151',
    cursor: 'pointer',
    ...themeFont,
  },
  filterIcon: {
    position: 'absolute',
    left: '0.75rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#9CA3AF',
    width: '1.25rem',
    height: '1.25rem',
    pointerEvents: 'none',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statsCard: {
    background: '#FFFFFF',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
  },
  statsIcon: (bg, color) => ({
    background: bg,
    borderRadius: '0.5rem',
    padding: '0.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color,
  }),
  statsText: {
    marginLeft: '1rem',
  },
  statsLabel: {
    fontSize: '0.98rem',
    color: '#4B5563',
    marginBottom: '0.25rem',
    fontWeight: 500,
    ...themeFont,
  },
  statsNumber: {
    fontSize: '2rem',
    fontWeight: 600,
    color: '#111827',
    ...themeFont,
  },
  resultsSummary: {
    marginBottom: '1.5rem',
    color: '#4B5563',
    fontSize: '0.97rem',
    ...themeFont,
  },
  card: (status) => ({
    backgroundColor: '#FFFFFF',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.10)',
    padding: '1.5rem',
    borderLeft: `4px solid ${
      status === 'Upcoming'
        ? '#3B82F6'
        : status === 'Completed'
          ? '#22C55E'
          : status === 'Missed'
            ? '#EF4444'
            : '#D1D5DB'
    }`,
    marginBottom: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    transition: 'box-shadow 0.2s',
    ...themeFont,
  }),
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    gap: '1rem',
  },
  cardTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  cardIconBox: (type) => ({
    padding: '0.5rem',
    borderRadius: '0.5rem',
    border:
      '1.5px solid ' +
      (type === 'Hearing'
        ? '#DDD6FE'
        : type === 'Meeting'
          ? '#BFDBFE'
          : type === 'Submission'
            ? '#FED7AA'
            : '#E5E7EB'),
    background:
      type === 'Hearing'
        ? '#F5F3FF'
        : type === 'Meeting'
          ? '#EFF6FF'
          : type === 'Submission'
            ? '#FFFBEB'
            : '#F3F4F6',
    color:
      type === 'Hearing'
        ? '#7C3AED'
        : type === 'Meeting'
          ? '#2563EB'
          : type === 'Submission'
            ? '#F59E42'
            : '#6B7280',
  }),
  caseRightCol: {
    textAlign: 'right',
    fontSize: '0.98rem',
    minWidth: '130px',
  },
  caseId: {
    color: '#6B7280',
    marginBottom: '0.25rem',
    fontSize: '0.977rem',
    ...themeFont,
  },
  eventType: { color: '#9CA3AF', fontSize: '0.87rem', ...themeFont },
  cardInfoRow: {
    display: 'flex',
    alignItems: 'center',
    color: '#374151',
    marginBottom: '0.8rem',
    ...themeFont,
  },
  iconInfo: {
    width: '1rem',
    height: '1rem',
    color: '#9CA3AF',
    marginRight: '0.6rem',
  },
  lawyerContact: {
    color: '#6B7280',
    marginLeft: '0.5rem',
    fontSize: '0.97rem',
    ...themeFont,
  },
  cardDescription: {
    background: '#F3F4F6',
    borderRadius: '0.5rem',
    padding: '0.85rem',
    marginTop: '1rem',
  },
  descCaseTitle: {
    fontWeight: 600,
    marginBottom: '0.35rem',
    color: '#1E293B',
    ...themeFont,
  },
  descText: { fontSize: '0.97rem', color: '#4B5563', ...themeFont },
  badge: (status) => ({
    padding: '0.25rem 0.75rem',
    fontSize: '0.75rem',
    fontWeight: 500,
    borderRadius: '9999px',
    display: 'inline-block',
    marginLeft: '0.7rem',
    background:
      status === 'Upcoming'
        ? '#DBEAFE'
        : status === 'Completed'
          ? '#DCFCE7'
          : status === 'Missed'
            ? '#FEE2E2'
            : '#F3F4F6',
    color:
      status === 'Upcoming'
        ? '#1E40AF'
        : status === 'Completed'
          ? '#166534'
          : status === 'Missed'
            ? '#B91C1C'
            : '#374151',
    ...themeFont,
  }),
  listRow: (status) => ({
    background: '#FFFFFF',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.07)',
    padding: '1rem',
    borderLeft: `4px solid ${
      status === 'Upcoming'
        ? '#3B82F6'
        : status === 'Completed'
          ? '#22C55E'
          : status === 'Missed'
            ? '#EF4444'
            : '#D1D5DB'
    }`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    ...themeFont,
  }),
  listRowMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flex: 1,
    minWidth: 0,
    ...themeFont,
  },
  listIconBox: (type) => ({
    padding: '0.5rem',
    borderRadius: '0.5rem',
    border:
      '1.5px solid ' +
      (type === 'Hearing'
        ? '#DDD6FE'
        : type === 'Meeting'
          ? '#BFDBFE'
          : type === 'Submission'
            ? '#FED7AA'
            : '#E5E7EB'),
    background:
      type === 'Hearing'
        ? '#F5F3FF'
        : type === 'Meeting'
          ? '#EFF6FF'
          : type === 'Submission'
            ? '#FFFBEB'
            : '#F3F4F6',
    color:
      type === 'Hearing'
        ? '#7C3AED'
        : type === 'Meeting'
          ? '#2563EB'
          : type === 'Submission'
            ? '#F59E42'
            : '#6B7280',
  }),
  listTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#111827',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    marginRight: '0.7rem',
    ...themeFont,
  },
  listInfoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.3rem',
    color: '#475569',
    marginTop: '0.25rem',
    fontSize: '0.98rem',
    ...themeFont,
  },
  listRight: {
    textAlign: 'right',
    minWidth: '140px',
    ...themeFont,
  },
  listCaseTitle: {
    fontWeight: 500,
    color: '#111827',
    fontSize: '0.987rem',
    ...themeFont,
  },
  listCaseId: { color: '#6B7280', fontSize: '0.95rem', ...themeFont },
};

const getDummyData = () => [
  {
    id: 1,
    title: 'Court Hearing - Civil Case',
    date: '2025-07-20T10:30:00',
    location: 'District Court, Jaipur',
    caseId: 'CIV-2024-001',
    caseTitle: 'Property Dispute Resolution',
    lawyer: 'Adv. Rohan Mehta',
    lawyerContact: '+91 98765 43210',
    type: 'Hearing',
    status: 'Upcoming',
    description: 'Initial hearing for property dispute case',
  },
  {
    id: 2,
    title: 'Document Submission Deadline',
    date: '2025-07-15T15:00:00',
    location: 'Online Submission Portal',
    caseId: 'FAM-2024-003',
    caseTitle: 'Divorce Petition Filing',
    lawyer: 'Adv. Sneha Verma',
    lawyerContact: '+91 98765 43211',
    type: 'Submission',
    status: 'Completed',
    description: 'Submit required divorce documentation',
  },
  {
    id: 3,
    title: 'Client Consultation Meeting',
    date: '2025-07-25T14:00:00',
    location: 'Law Office, C-Scheme',
    caseId: 'CIV-2024-001',
    caseTitle: 'Property Dispute Resolution',
    lawyer: 'Adv. Rohan Mehta',
    lawyerContact: '+91 98765 43210',
    type: 'Meeting',
    status: 'Upcoming',
    description: 'Discuss case strategy and next steps',
  },
  {
    id: 4,
    title: 'Virtual Court Hearing',
    date: '2025-06-30T11:00:00',
    location: 'Rajasthan High Court (Virtual)',
    caseId: 'APP-2024-007',
    caseTitle: 'Business License Appeal',
    lawyer: 'Adv. Amit Sharma',
    lawyerContact: '+91 98765 43212',
    type: 'Hearing',
    status: 'Completed',
    description: 'Appeal hearing for business license rejection',
  },
  {
    id: 5,
    title: 'Evidence Submission',
    date: '2025-08-05T09:00:00',
    location: 'District Court Registry',
    caseId: 'CRM-2024-012',
    caseTitle: 'Criminal Defense Case',
    lawyer: 'Adv. Priya Gupta',
    lawyerContact: '+91 98765 43213',
    type: 'Submission',
    status: 'Upcoming',
    description: 'Submit additional evidence documents',
  },
  {
    id: 6,
    title: 'Mediation Session',
    date: '2025-06-15T16:30:00',
    location: 'Mediation Center, Jaipur',
    caseId: 'FAM-2024-003',
    caseTitle: 'Divorce Petition Filing',
    lawyer: 'Adv. Sneha Verma',
    lawyerContact: '+91 98765 43211',
    type: 'Meeting',
    status: 'Completed',
    description: 'Court-ordered mediation session',
  },
];

// For future API integration (kept here but not called for now!):
// import axios from 'axios';
// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
// const api = axios.create({ ... })

const ClientEvents = () => {
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('cards');
  const navigate = useNavigate();

  const events = getDummyData();

  // Filtering and sorting
  const filteredEvents = events.filter((event) => {
    const matchesStatus =
      filterStatus === 'All' || event.status === filterStatus;
    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.caseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.lawyer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const sortedEvents = filteredEvents.sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    const now = new Date();
    if (dateA >= now && dateB >= now) return dateA - dateB;
    else if (dateA < now && dateB < now) return dateB - dateA;
    else return dateA >= now ? -1 : 1;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };

    const formattedDate = date.toLocaleDateString('en-IN', options);
    const isToday = date.toDateString() === now.toDateString();
    const isTomorrow =
      date.toDateString() ===
      new Date(now.getTime() + 24 * 60 * 60 * 1000).toDateString();

    if (isToday)
      return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    if (isTomorrow)
      return `Tomorrow, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
    return formattedDate;
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'Hearing':
        return <Video style={{ width: '1.2em', height: '1.2em' }} />;
      case 'Meeting':
        return <Users style={{ width: '1.2em', height: '1.2em' }} />;
      case 'Submission':
        return <FileText style={{ width: '1.2em', height: '1.2em' }} />;
      default:
        return <Calendar style={{ width: '1.2em', height: '1.2em' }} />;
    }
  };

  const EventCard = ({ event }) => (
    <div style={styles.card(event.status)}>
      <div style={styles.cardHeader}>
        <div style={styles.cardTitleRow}>
          <div style={styles.cardIconBox(event.type)}>
            {getEventIcon(event.type)}
          </div>
          <div>
            <h3
              style={{
                fontSize: '1.14rem',
                fontWeight: 600,
                color: '#111827',
                ...themeFont,
              }}
            >
              {event.title}
            </h3>
            <span style={styles.badge(event.status)}>{event.status}</span>
          </div>
        </div>
        <div style={styles.caseRightCol}>
          <div style={styles.caseId}>Case ID: {event.caseId}</div>
          <div style={styles.eventType}>{event.type}</div>
        </div>
      </div>

      <div>
        <div style={styles.cardInfoRow}>
          <Calendar style={styles.iconInfo} />
          <span style={{ fontWeight: 500 }}>{formatDate(event.date)}</span>
        </div>
        <div style={styles.cardInfoRow}>
          <MapPin style={styles.iconInfo} />
          <span>{event.location}</span>
        </div>
        <div style={styles.cardInfoRow}>
          <User style={styles.iconInfo} />
          <span style={{ fontWeight: 500 }}>{event.lawyer}</span>
          <span style={styles.lawyerContact}>{event.lawyerContact}</span>
        </div>
        <div style={styles.cardDescription}>
          <div style={styles.descCaseTitle}>{event.caseTitle}</div>
          <div style={styles.descText}>{event.description}</div>
        </div>
      </div>
    </div>
  );

  const EventRow = ({ event }) => (
    <div style={styles.listRow(event.status)}>
      <div style={styles.listRowMain}>
        <div style={styles.listIconBox(event.type)}>
          {getEventIcon(event.type)}
        </div>
        <div style={{ width: '100%', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={styles.listTitle}>{event.title}</div>
            <span style={styles.badge(event.status)}>{event.status}</span>
          </div>
          <div style={styles.listInfoRow}>
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <Calendar
                style={{ width: '1em', height: '1em', marginRight: 3 }}
              />
              {formatDate(event.date)}
            </span>
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <MapPin style={{ width: '1em', height: '1em', marginRight: 3 }} />
              {event.location}
            </span>
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <User style={{ width: '1em', height: '1em', marginRight: 3 }} />
              {event.lawyer}
            </span>
          </div>
        </div>
      </div>
      <div style={styles.listRight}>
        <div style={styles.listCaseTitle}>{event.caseTitle}</div>
        <div style={styles.listCaseId}>{event.caseId}</div>
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <button
              style={styles.headerBtn}
              onClick={() => navigate('/dashboard')}
            >
              <ChevronLeft style={{ width: 20, height: 20, marginRight: 5 }} />
              Back to Dashboard
            </button>
            <div style={styles.headerDivider}></div>
            <div style={styles.headerTitle}>All Events</div>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.viewToggleWrapper}>
              <button
                style={styles.viewToggleBtn(viewMode === 'cards')}
                onClick={() => setViewMode('cards')}
              >
                Cards
              </button>
              <button
                style={styles.viewToggleBtn(viewMode === 'list')}
                onClick={() => setViewMode('list')}
              >
                List
              </button>
            </div>
          </div>
        </div>
      </header>

      <main style={styles.container}>
        <div style={styles.filterRow}>
          <div style={styles.searchWrapper}>
            <Search style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by case title, event title, or lawyer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <div style={styles.filterSelectWrapper}>
            <Filter style={styles.filterIcon} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={styles.filterSelect}
            >
              <option value="All">All Events</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
              <option value="Missed">Missed</option>
            </select>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statsCard}>
            <div style={styles.statsIcon('#DBEAFE', '#2563EB')}>
              <Calendar style={{ width: 24, height: 24 }} />
            </div>
            <div style={styles.statsText}>
              <div style={styles.statsLabel}>Total Events</div>
              <div style={styles.statsNumber}>{events.length}</div>
            </div>
          </div>
          <div style={styles.statsCard}>
            <div style={styles.statsIcon('#FFEDD5', '#F59E42')}>
              <Clock style={{ width: 24, height: 24 }} />
            </div>
            <div style={styles.statsText}>
              <div style={styles.statsLabel}>Upcoming</div>
              <div style={styles.statsNumber}>
                {events.filter((e) => e.status === 'Upcoming').length}
              </div>
            </div>
          </div>
          <div style={styles.statsCard}>
            <div style={styles.statsIcon('#DCFCE7', '#22C55E')}>
              <Calendar style={{ width: 24, height: 24 }} />
            </div>
            <div style={styles.statsText}>
              <div style={styles.statsLabel}>Completed</div>
              <div style={styles.statsNumber}>
                {events.filter((e) => e.status === 'Completed').length}
              </div>
            </div>
          </div>
          <div style={styles.statsCard}>
            <div style={styles.statsIcon('#FEE2E2', '#EF4444')}>
              <AlertCircle style={{ width: 24, height: 24 }} />
            </div>
            <div style={styles.statsText}>
              <div style={styles.statsLabel}>Missed</div>
              <div style={styles.statsNumber}>
                {events.filter((e) => e.status === 'Missed').length}
              </div>
            </div>
          </div>
        </div>

        <div style={styles.resultsSummary}>
          Showing {sortedEvents.length} of {events.length} events
          {filterStatus !== 'All' && ` (${filterStatus.toLowerCase()} only)`}
          {searchTerm && ` matching "${searchTerm}"`}
        </div>

        {sortedEvents.length === 0 ? (
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              padding: '3rem',
              textAlign: 'center',
              color: '#374151',
              ...themeFont,
            }}
          >
            <Calendar
              style={{
                width: '4rem',
                height: '4rem',
                color: '#E5E7EB',
                margin: '0 auto 1.5rem',
              }}
            />
            <div
              style={{
                fontSize: '1.15rem',
                fontWeight: 500,
                color: '#111827',
                marginBottom: '0.5rem',
                ...themeFont,
              }}
            >
              No events found
            </div>
            <div
              style={{ color: '#4B5563', fontSize: '0.97rem', ...themeFont }}
            >
              {searchTerm || filterStatus !== 'All'
                ? 'Try adjusting your search or filter criteria.'
                : 'No events have been scheduled yet.'}
            </div>
          </div>
        ) : viewMode === 'cards' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1.5rem',
              maxWidth: 1200,
              margin: '0 auto',
            }}
          >
            {sortedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div>
            {sortedEvents.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ClientEvents;

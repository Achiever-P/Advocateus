import React, { useState, useEffect, useRef } from 'react';
import {
  FaSearch,
  FaFilter,
  FaCalendarAlt,
  FaBuilding,
  FaGavel,
  FaClock,
  FaStar,
  FaDownload,
  FaBell,
  FaTimes,
  FaUserTie,
  FaUsers,
  FaInfoCircle,
  FaEnvelope,
  FaPrint,
  FaShareAlt,
  FaBookmark,
} from 'react-icons/fa';
import courthouseImage from '../assets/images/courthouse.jpg';
import { DateRangePicker } from 'react-date-range';
//import 'react-date-range/dist/styles.css';
//import 'react-date-range/dist/theme/default.css';

const CauseList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [causeListItems, setCauseListItems] = useState([]);
  const [activeFilter, setActiveFilter] = useState('today');
  const [activeCourt, setActiveCourt] = useState('all');
  const [starredCases, setStarredCases] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: 'selection',
    },
  ]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [showCaseDetails, setShowCaseDetails] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [email, setEmail] = useState('');
  const [emailSubscribed, setEmailSubscribed] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [bookmarkedCases, setBookmarkedCases] = useState([]);

  const datePickerRef = useRef();
  const filtersRef = useRef();

  // Court types for filtering
  const courts = [
    { id: 'all', name: 'All Courts', icon: <FaBuilding /> },
    { id: 'supreme', name: 'Supreme Court', icon: <FaGavel /> },
    { id: 'high', name: 'High Court', icon: <FaGavel /> },
    { id: 'district', name: 'District Court', icon: <FaGavel /> },
    { id: 'family', name: 'Family Court', icon: <FaUsers /> },
    { id: 'special', name: 'Special Court', icon: <FaGavel /> },
  ];

  // Date filters
  const dateFilters = [
    { id: 'today', name: 'Today' },
    { id: 'tomorrow', name: 'Tomorrow' },
    { id: 'thisWeek', name: 'This Week' },
    { id: 'nextWeek', name: 'Next Week' },
    { id: 'custom', name: 'Custom Date' },
  ];

  // Case types for filtering
  const caseTypes = [
    { id: 'all', name: 'All Cases' },
    { id: 'criminal', name: 'Criminal' },
    { id: 'civil', name: 'Civil' },
    { id: 'family', name: 'Family' },
    { id: 'tax', name: 'Tax' },
    { id: 'administrative', name: 'Administrative' },
  ];

  // Mock data - in a real application, this would come from an API
  useEffect(() => {
    // Simulating API fetch delay
    setTimeout(() => {
      const mockCauseList = [
        {
          id: 1,
          caseNumber: 'SC/2023/456',
          title: 'State of California v. Johnson',
          court: 'supreme',
          courtName: 'Supreme Court',
          date: new Date(new Date().setDate(new Date().getDate())),
          time: '10:00 AM',
          judge: 'Hon. Justice Williams',
          courtroom: 'Courtroom 3A',
          status: 'Scheduled',
          parties: ['State of California', 'Robert Johnson'],
          type: 'Criminal',
          description:
            'Appeal hearing regarding murder conviction. This case involves complex legal arguments about evidence admissibility and constitutional rights. The defense is challenging the search warrant execution that led to key evidence.',
          isStarred: true,
          isBookmarked: false,
          caseHistory: [
            {
              date: '2025-03-15',
              event: 'Initial hearing',
              outcome: 'Adjourned for further evidence',
            },
            {
              date: '2025-02-28',
              event: 'Pre-trial conference',
              outcome: 'Witness list finalized',
            },
          ],
          documents: [
            { name: 'Appeal Brief', type: 'pdf', size: '2.4 MB' },
            { name: 'Evidence List', type: 'pdf', size: '1.2 MB' },
          ],
        },
        {
          id: 2,
          caseNumber: 'HC/2025/112',
          title: 'Smith Enterprises v. Global Tech',
          court: 'high',
          courtName: 'High Court',
          date: new Date(new Date().setDate(new Date().getDate())),
          time: '11:30 AM',
          judge: 'Hon. Justice Rodriguez',
          courtroom: 'Main Hall',
          status: 'Scheduled',
          parties: ['Smith Enterprises Inc.', 'Global Tech Solutions'],
          type: 'Civil',
          description:
            "Patent infringement case regarding technology patents. The plaintiff alleges unauthorized use of proprietary algorithms in the defendant's software products. Expert witnesses will testify about technical similarities.",
          isStarred: false,
          isBookmarked: true,
          caseHistory: [
            {
              date: '2025-04-01',
              event: 'Discovery completed',
              outcome: 'Both parties submitted evidence',
            },
            {
              date: '2025-03-20',
              event: 'Motion hearing',
              outcome: 'Motion to dismiss denied',
            },
          ],
          documents: [
            { name: 'Patent Documents', type: 'pdf', size: '3.1 MB' },
            { name: 'Expert Report', type: 'pdf', size: '1.8 MB' },
          ],
        },
        {
          id: 3,
          caseNumber: 'DC/2025/389',
          title: 'Thompson v. City Council',
          court: 'district',
          courtName: 'District Court',
          date: new Date(new Date().setDate(new Date().getDate() + 1)),
          time: '2:15 PM',
          judge: 'Hon. Judge Davis',
          courtroom: 'Courtroom 5',
          status: 'Scheduled',
          parties: ['James Thompson', 'City Council of Springfield'],
          type: 'Administrative',
          description:
            'Challenge to zoning regulation enforcement. The plaintiff claims the new zoning laws unfairly restrict property development rights. The case may set precedent for similar challenges in the region.',
          isStarred: false,
          isBookmarked: false,
          caseHistory: [
            {
              date: '2025-04-10',
              event: 'Preliminary hearing',
              outcome: 'Case accepted for full hearing',
            },
          ],
          documents: [
            { name: 'Zoning Regulations', type: 'pdf', size: '4.2 MB' },
            { name: "Plaintiff's Submission", type: 'pdf', size: '2.7 MB' },
          ],
        },
        {
          id: 4,
          caseNumber: 'FC/2025/087',
          title: 'Parker Custody Hearing',
          court: 'family',
          courtName: 'Family Court',
          date: new Date(new Date().setDate(new Date().getDate() + 1)),
          time: '9:00 AM',
          judge: 'Hon. Judge Martinez',
          courtroom: 'Chamber 2B',
          status: 'Scheduled',
          parties: ['Sarah Parker', 'Michael Parker'],
          type: 'Family',
          description:
            "Child custody and visitation rights determination. Both parents are seeking primary custody of two minor children. A court-appointed psychologist will present findings on the children's best interests.",
          isStarred: true,
          isBookmarked: true,
          caseHistory: [
            {
              date: '2025-03-28',
              event: 'Mediation session',
              outcome: 'No agreement reached',
            },
            {
              date: '2025-03-15',
              event: 'Psychological evaluation',
              outcome: 'Reports submitted',
            },
          ],
          documents: [
            { name: 'Custody Proposal', type: 'pdf', size: '1.1 MB' },
            { name: 'Psychological Report', type: 'pdf', size: '2.3 MB' },
          ],
        },
        {
          id: 5,
          caseNumber: 'SC/2025/198',
          title: 'United States v. Morris Corp',
          court: 'special',
          courtName: 'Tax Court',
          date: new Date(new Date().setDate(new Date().getDate() + 2)),
          time: '1:30 PM',
          judge: 'Hon. Justice Chen',
          courtroom: 'Federal Building Room 7C',
          status: 'Scheduled',
          parties: ['United States', 'Morris Corporation'],
          type: 'Tax',
          description:
            'Corporate tax evasion case involving alleged offshore account concealment. The government claims $47 million in unpaid taxes. The defense argues the transactions were legal tax planning strategies.',
          isStarred: false,
          isBookmarked: false,
          caseHistory: [
            {
              date: '2025-04-05',
              event: 'Pre-trial motions',
              outcome: 'Some evidence excluded',
            },
            {
              date: '2025-03-22',
              event: 'Discovery deadline',
              outcome: 'Both sides complied',
            },
          ],
          documents: [
            { name: 'Tax Assessment', type: 'pdf', size: '5.6 MB' },
            { name: 'Financial Records', type: 'pdf', size: '8.2 MB' },
          ],
        },
        {
          id: 6,
          caseNumber: 'HC/2025/203',
          title: 'Environmental Defense v. National Resources',
          court: 'high',
          courtName: 'High Court',
          date: new Date(new Date().setDate(new Date().getDate() + 3)),
          time: '10:45 AM',
          judge: 'Hon. Justice Wilson',
          courtroom: 'Green Hall',
          status: 'Scheduled',
          parties: ['Environmental Defense League', 'National Resources Inc.'],
          type: 'Civil',
          description:
            'Environmental protection case challenging logging permits in protected areas. The NGO claims violations of environmental impact assessment regulations. The case has drawn significant public interest.',
          isStarred: false,
          isBookmarked: true,
          caseHistory: [
            {
              date: '2025-04-12',
              event: 'Injunction hearing',
              outcome: 'Temporary stay granted',
            },
          ],
          documents: [
            { name: 'Environmental Report', type: 'pdf', size: '7.8 MB' },
            { name: 'Permit Documents', type: 'pdf', size: '3.4 MB' },
          ],
        },
      ];

      setCauseListItems(mockCauseList);
      setStarredCases(mockCauseList.filter((item) => item.isStarred));
      setBookmarkedCases(mockCauseList.filter((item) => item.isBookmarked));
      setIsLoading(false);
    }, 1000);
  }, []);

  // Close date picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target)
      ) {
        setShowCustomDatePicker(false);
      }
      if (filtersRef.current && !filtersRef.current.contains(event.target)) {
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    // Additional search functionality could be implemented here
  };

  const toggleStar = (id) => {
    const updatedItems = causeListItems.map((item) =>
      item.id === id ? { ...item, isStarred: !item.isStarred } : item
    );
    setCauseListItems(updatedItems);
    setStarredCases(updatedItems.filter((item) => item.isStarred));
  };

  const toggleBookmark = (id) => {
    const updatedItems = causeListItems.map((item) =>
      item.id === id ? { ...item, isBookmarked: !item.isBookmarked } : item
    );
    setCauseListItems(updatedItems);
    setBookmarkedCases(updatedItems.filter((item) => item.isBookmarked));
  };

  const handleDateFilterClick = (filterId) => {
    setActiveFilter(filterId);
    if (filterId !== 'custom') {
      setShowCustomDatePicker(false);
    } else {
      setShowCustomDatePicker(true);
    }
  };

  const handleDateRangeChange = (item) => {
    setDateRange([item.selection]);
    setActiveFilter('custom');
  };

  const viewCaseDetails = (caseItem) => {
    setSelectedCase(caseItem);
    setShowCaseDetails(true);
    document.body.style.overflow = 'hidden';
  };

  const closeCaseDetails = () => {
    setShowCaseDetails(false);
    document.body.style.overflow = 'auto';
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setEmailSubscribed(true);
      setEmail('');
      setTimeout(() => setEmailSubscribed(false), 3000);
    }
  };

  const shareCase = (caseItem) => {
    if (navigator.share) {
      navigator
        .share({
          title: `Case: ${caseItem.title}`,
          text: `Check out this case scheduled for ${formatDate(caseItem.date)} at ${caseItem.time}`,
          url: window.location.href,
        })
        .catch((err) => console.log('Error sharing:', err));
    } else {
      // Fallback for browsers that don't support Web Share API
      alert('Web Share API not supported in your browser');
    }
  };

  // Filter cases based on search term, active filter, court, and case type
  const filteredCases = causeListItems.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.parties.some((party) =>
        party.toLowerCase().includes(searchTerm.toLowerCase())
      );

    // Filter by date
    let dateMatch = true;
    const itemDate = new Date(item.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (activeFilter === 'today') {
      dateMatch = itemDate.toDateString() === today.toDateString();
    } else if (activeFilter === 'tomorrow') {
      dateMatch = itemDate.toDateString() === tomorrow.toDateString();
    } else if (activeFilter === 'thisWeek') {
      const endOfWeek = new Date(today);
      endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
      dateMatch = itemDate >= today && itemDate <= endOfWeek;
    } else if (activeFilter === 'nextWeek') {
      const startOfNextWeek = new Date(today);
      startOfNextWeek.setDate(today.getDate() + (7 - today.getDay()));
      const endOfNextWeek = new Date(startOfNextWeek);
      endOfNextWeek.setDate(startOfNextWeek.getDate() + 6);
      dateMatch = itemDate >= startOfNextWeek && itemDate <= endOfNextWeek;
    } else if (activeFilter === 'custom') {
      const startDate = new Date(dateRange[0].startDate);
      const endDate = new Date(dateRange[0].endDate);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
      dateMatch = itemDate >= startDate && itemDate <= endDate;
    }

    // Filter by court
    const courtMatch = activeCourt === 'all' || item.court === activeCourt;

    // Filter by case type if not 'all'
    const typeMatch =
      activeTab === 'all' ||
      item.type.toLowerCase() === activeTab.toLowerCase();

    return matchesSearch && dateMatch && courtMatch && typeMatch;
  });

  // Group cases by date for display
  const groupCasesByDate = (cases) => {
    const grouped = {};

    cases.forEach((item) => {
      const dateStr = item.date.toISOString().split('T')[0];
      if (!grouped[dateStr]) {
        grouped[dateStr] = [];
      }
      grouped[dateStr].push(item);
    });

    return grouped;
  };

  const groupedCases = groupCasesByDate(filteredCases);

  // Format date for display
  const formatDate = (date) => {
    if (!(date instanceof Date)) {
      date = new Date(date);
    }
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return date.toLocaleDateString(undefined, options);
  };

  const formatTime = (time) => {
    return time.replace(/(AM|PM)/, ' $1');
  };

  return (
    <div className="cause-list-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1>Court Cause Lists</h1>
          <p className="subtitle">
            Stay updated with the latest court schedules, case statuses, and
            hearing details across all jurisdictions.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="search-bar">
            <input
              type="text"
              placeholder="Search by case number, title, or party name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <FaSearch /> Search
            </button>
          </form>
        </div>
      </div>

      <div className="main-content">
        {/* Filter Controls */}
        <div
          className={`filters-container ${showFilters ? 'mobile-visible' : ''}`}
          ref={filtersRef}
        >
          <div className="filter-header">
            <h3>Filters</h3>
            <button
              className="close-filters"
              onClick={() => setShowFilters(false)}
            >
              <FaTimes />
            </button>
          </div>

          <div className="tabs">
            {caseTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setActiveTab(type.id)}
                className={`tab ${activeTab === type.id ? 'active' : ''}`}
              >
                {type.name}
              </button>
            ))}
          </div>

          <div className="date-filters">
            <h4>Date Range</h4>
            {dateFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => handleDateFilterClick(filter.id)}
                className={`date-filter ${activeFilter === filter.id ? 'active' : ''}`}
              >
                <FaCalendarAlt /> {filter.name}
              </button>
            ))}

            {showCustomDatePicker && (
              <div className="date-range-picker-container" ref={datePickerRef}>
                <DateRangePicker
                  onChange={handleDateRangeChange}
                  showSelectionPreview={true}
                  moveRangeOnFirstSelection={false}
                  months={2}
                  ranges={dateRange}
                  direction="horizontal"
                />
              </div>
            )}
          </div>

          <div className="court-filter">
            <h4>Court Type</h4>
            <div className="court-buttons">
              {courts.map((court) => (
                <button
                  key={court.id}
                  onClick={() => setActiveCourt(court.id)}
                  className={`court-btn ${activeCourt === court.id ? 'active' : ''}`}
                >
                  {court.icon} {court.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Filter Toggle */}
        <button
          className="mobile-filter-toggle"
          onClick={() => setShowFilters(!showFilters)}
        >
          <FaFilter /> {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>

        {/* Notification Banner */}
        {!notificationEnabled && (
          <div className="notification-banner">
            <div className="notification-content">
              <FaBell size={20} />
              <p>
                <strong>Stay Updated!</strong> Enable notifications to receive
                alerts about your starred cases.
              </p>
            </div>
            <button
              className="enable-btn"
              onClick={() => setNotificationEnabled(true)}
            >
              Enable Notifications
            </button>
          </div>
        )}

        {/* Starred Cases */}
        {starredCases.length > 0 && (
          <section className="starred-section">
            <h2>
              <FaStar className="star-icon" />
              Your Starred Cases
            </h2>
            <div className="starred-cases-grid">
              {starredCases.map((item) => (
                <div
                  key={item.id}
                  className="case-card"
                  onClick={() => viewCaseDetails(item)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(item.id);
                    }}
                    className={`star-btn ${item.isStarred ? 'starred' : ''}`}
                  >
                    <FaStar />
                  </button>

                  <div className="case-header">
                    <h3>{item.title}</h3>
                    <p className="case-number">{item.caseNumber}</p>
                  </div>

                  <div className="case-details">
                    <p>
                      <FaCalendarAlt className="icon" />
                      {formatDate(item.date)} • {formatTime(item.time)}
                    </p>
                    <p>
                      <FaGavel className="icon" />
                      {item.judge}
                    </p>
                    <p>
                      <FaBuilding className="icon" />
                      {item.courtName} • {item.courtroom}
                    </p>
                  </div>

                  <div className="case-footer">
                    <span className={`status-tag ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                    <span className="type-tag">{item.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bookmarked Cases */}
        {bookmarkedCases.length > 0 && activeTab === 'all' && (
          <section className="bookmarked-section">
            <h2>
              <FaBookmark className="bookmark-icon" />
              Your Bookmarked Cases
            </h2>
            <div className="bookmarked-cases-grid">
              {bookmarkedCases.map((item) => (
                <div
                  key={item.id}
                  className="case-card"
                  onClick={() => viewCaseDetails(item)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(item.id);
                    }}
                    className={`bookmark-btn ${item.isBookmarked ? 'bookmarked' : ''}`}
                  >
                    <FaBookmark />
                  </button>

                  <div className="case-header">
                    <h3>{item.title}</h3>
                    <p className="case-number">{item.caseNumber}</p>
                  </div>

                  <div className="case-details">
                    <p>
                      <FaCalendarAlt className="icon" />
                      {formatDate(item.date)} • {formatTime(item.time)}
                    </p>
                    <p>
                      <FaGavel className="icon" />
                      {item.judge}
                    </p>
                  </div>

                  <div className="case-footer">
                    <span className={`status-tag ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                    <span className="type-tag">{item.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Cause List */}
        <section className="cases-section">
          <div className="section-header">
            <h2>Cause List</h2>
            <div className="section-actions">
              <button className="download-btn">
                <FaDownload /> Export
              </button>
              <button className="print-btn">
                <FaPrint /> Print
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading cause list...</p>
            </div>
          ) : filteredCases.length > 0 ? (
            <div className="causelist-dates">
              {Object.keys(groupedCases)
                .sort()
                .map((date) => (
                  <div key={date} className="date-group">
                    <h3>
                      <FaCalendarAlt className="icon" /> {formatDate(date)}
                    </h3>

                    <div className="cases-list">
                      {groupedCases[date].map((item) => (
                        <div
                          key={item.id}
                          className="case-item"
                          onClick={() => viewCaseDetails(item)}
                        >
                          <div className="case-actions">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleStar(item.id);
                              }}
                              className={`star-btn ${item.isStarred ? 'starred' : ''}`}
                            >
                              <FaStar />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmark(item.id);
                              }}
                              className={`bookmark-btn ${item.isBookmarked ? 'bookmarked' : ''}`}
                            >
                              <FaBookmark />
                            </button>
                          </div>

                          <div className="case-main">
                            <div className="case-info">
                              <h3>{item.title}</h3>
                              <p className="case-meta">
                                <strong>Case Number:</strong> {item.caseNumber}
                              </p>

                              <div>
                                <p className="parties">
                                  <FaUsers className="icon" />{' '}
                                  {item.parties.join(' vs. ')}
                                </p>
                                <p className="case-desc">
                                  <FaInfoCircle className="icon" />{' '}
                                  {item.description.substring(0, 120)}...
                                </p>
                              </div>
                            </div>

                            <div className="case-meta-info">
                              <p>
                                <FaClock className="icon" />
                                {formatTime(item.time)}
                              </p>
                              <p>
                                <FaUserTie className="icon" />
                                {item.judge}
                              </p>
                              <p>
                                <FaBuilding className="icon" />
                                {item.courtName}
                              </p>
                              <p>
                                <FaGavel className="icon" />
                                {item.courtroom}
                              </p>
                            </div>
                          </div>

                          <div className="case-footer">
                            <div>
                              <span
                                className={`status-tag ${item.status.toLowerCase()}`}
                              >
                                {item.status}
                              </span>
                              <span className="type-tag">{item.type}</span>
                            </div>

                            <button
                              className="details-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                viewCaseDetails(item);
                              }}
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No cases found</h3>
              <p>Try adjusting your search criteria or selected filters.</p>
            </div>
          )}
        </section>

        {/* Download Section */}
        <section className="download-section">
          <h2>Court Schedules</h2>
          <p className="section-description">
            Download complete schedules for each court in PDF format
          </p>
          <div className="court-cards">
            {courts
              .filter((court) => court.id !== 'all')
              .map((court) => (
                <div key={court.id} className="court-card">
                  <div className="court-icon">{court.icon}</div>
                  <h3>{court.name}</h3>
                  <div className="card-actions">
                    <button className="download-btn">
                      <FaDownload /> PDF
                    </button>
                    <button className="view-btn">View All</button>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Email Notifications */}
        <section className="email-subscription">
          <div className="subscription-content">
            <h2>Stay Updated with Email Alerts</h2>
            <p>
              Receive timely notifications about your cases, hearing schedules,
              and important updates.
            </p>
            {emailSubscribed ? (
              <div className="success-message">
                Thank you for subscribing! You'll receive notifications for
                upcoming cases.
              </div>
            ) : (
              <form className="subscribe-form" onSubmit={handleEmailSubmit}>
                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit">
                  <FaEnvelope /> Subscribe
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      {/* Case Details Modal */}
      {showCaseDetails && selectedCase && (
        <div className="case-details-modal">
          <div className="modal-overlay" onClick={closeCaseDetails}></div>
          <div className="modal-content">
            <button className="close-modal" onClick={closeCaseDetails}>
              <FaTimes />
            </button>

            <div className="modal-header">
              <h2>{selectedCase.title}</h2>
              <p className="case-number">{selectedCase.caseNumber}</p>
            </div>

            <div className="modal-body">
              <div className="case-details-section">
                <h3>Case Details</h3>
                <div className="details-grid">
                  <div>
                    <p>
                      <strong>Court:</strong> {selectedCase.courtName}
                    </p>
                    <p>
                      <strong>Courtroom:</strong> {selectedCase.courtroom}
                    </p>
                    <p>
                      <strong>Judge:</strong> {selectedCase.judge}
                    </p>
                  </div>
                  <div>
                    <p>
                      <strong>Date:</strong> {formatDate(selectedCase.date)}
                    </p>
                    <p>
                      <strong>Time:</strong> {formatTime(selectedCase.time)}
                    </p>
                    <p>
                      <strong>Status:</strong>{' '}
                      <span
                        className={`status-tag ${selectedCase.status.toLowerCase()}`}
                      >
                        {selectedCase.status}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="parties-section">
                  <h4>Parties Involved</h4>
                  <ul>
                    {selectedCase.parties.map((party, index) => (
                      <li key={index}>{party}</li>
                    ))}
                  </ul>
                </div>

                <div className="description-section">
                  <h4>Case Description</h4>
                  <p>{selectedCase.description}</p>
                </div>
              </div>

              <div className="case-history-section">
                <h3>Case History</h3>
                {selectedCase.caseHistory.length > 0 ? (
                  <div className="timeline">
                    {selectedCase.caseHistory.map((event, index) => (
                      <div key={index} className="timeline-item">
                        <div className="timeline-date">
                          {formatDate(event.date)}
                        </div>
                        <div className="timeline-content">
                          <h4>{event.event}</h4>
                          <p>{event.outcome}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No case history available</p>
                )}
              </div>

              <div className="documents-section">
                <h3>Case Documents</h3>
                {selectedCase.documents.length > 0 ? (
                  <div className="documents-list">
                    {selectedCase.documents.map((doc, index) => (
                      <div key={index} className="document-item">
                        <div className="document-info">
                          <span className="document-name">{doc.name}</span>
                          <span className="document-meta">
                            {doc.type.toUpperCase()} • {doc.size}
                          </span>
                        </div>
                        <button className="download-btn">
                          <FaDownload /> Download
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No documents available</p>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-primary"
                onClick={() => toggleStar(selectedCase.id)}
              >
                <FaStar />{' '}
                {selectedCase.isStarred ? 'Unstar Case' : 'Star Case'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => toggleBookmark(selectedCase.id)}
              >
                <FaBookmark />{' '}
                {selectedCase.isBookmarked
                  ? 'Remove Bookmark'
                  : 'Bookmark Case'}
              </button>
              <button
                className="btn btn-outline"
                onClick={() => shareCase(selectedCase)}
              >
                <FaShareAlt /> Share
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        /* CSS Variables */
        :root {
          --primary: #1a365d;
          --primary-light: #2c4f7c;
          --primary-dark: #0f2942;
          --secondary: #9c4221;
          --secondary-light: #c05621;
          --accent: #d69e2e;
          --accent-light: #ecc94b;
          --light: #f7fafc;
          --dark: #1a202c;
          --text: #2d3748;
          --text-light: #4a5568;
          --text-lighter: #718096;
          --success: #38a169;
          --error: #e53e3e;
          --warning: #dd6b20;
          --info: #3182ce;
          --gray-light: #edf2f7;
          --gray-medium: #e2e8f0;
          --gray-dark: #cbd5e0;
          --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
          --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          --shadow-md: 0 8px 16px rgba(0, 0, 0, 0.1);
          --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
          --transition: all 0.3s ease;
          --border-radius: 8px;
          --border-radius-sm: 4px;
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          margin: 0;
          font-family: 'Outfit', 'Segoe UI', sans-serif;
          background-color: var(--light);
          color: var(--text);
          line-height: 1.6;
          font-size: 16px;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        ::selection {
          background-color: var(--primary-light);
          color: white;
        }

        /* Typography */
        h1,
        h2,
        h3,
        h4,
        h5,
        h6 {
          font-family: 'Cormorant Garamond', 'Times New Roman', serif;
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--dark);
          line-height: 1.2;
        }

        h1 {
          font-size: 2.8rem;
          letter-spacing: -0.5px;
          color: var(--light);
        }

        h2 {
          font-size: 2.2rem;
          margin-bottom: 1.5rem;
          letter-spacing: -0.3px;
        }

        h3 {
          font-size: 1.75rem;
        }

        h4 {
          font-size: 1.5rem;
        }

        p {
          margin-bottom: 1rem;
        }

        a {
          color: var(--primary);
          text-decoration: none;
          transition: var(--transition);
        }

        a:hover {
          color: var(--secondary);
        }

        /* Buttons */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: var(--border-radius);
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          font-size: 1rem;
          gap: 0.5rem;
        }

        .btn-primary {
          background-color: var(--primary);
          color: white;
        }

        .btn-primary:hover {
          background-color: var(--primary-dark);
          transform: translateY(-1px);
          box-shadow: var(--shadow);
        }

        .btn-secondary {
          background-color: var(--secondary);
          color: white;
        }

        .btn-secondary:hover {
          background-color: var(--secondary-light);
          transform: translateY(-1px);
          box-shadow: var(--shadow);
        }

        .btn-outline {
          background-color: transparent;
          border: 2px solid var(--primary);
          color: var(--primary);
        }

        .btn-outline:hover {
          background-color: var(--primary);
          color: white;
        }

        /* Layout */
        .cause-list-container {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .hero-section {
          background:
            linear-gradient(rgba(26, 54, 93, 0.8), rgba(26, 54, 93, 0.8)),
            url(${courthouseImage});
          background-size: cover;
          background-position: center;
          height: 450px;
          color: white;
          padding: 4rem 2rem;
          text-align: center;
          margin-bottom: 2rem;
        }

        .hero-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .subtitle {
          font-size: 1.25rem;
          max-width: 800px;
          margin: 0 auto 2rem;
          opacity: 0.9;
        }

        .main-content {
          flex: 1;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          width: 100%;
        }

        /* Search Bar */
        .search-bar {
          display: flex;
          max-width: 800px;
          margin: 0 auto;
        }

        .search-bar input {
          flex: 1;
          padding: 1rem;
          border: none;
          border-radius: var(--border-radius) 0 0 var(--border-radius);
          font-size: 1rem;
        }

        .search-bar button {
          border-radius: 0 var(--border-radius) var(--border-radius) 0;
        }

        /* Filter Controls */
        .filters-container {
          background-color: white;
          border-radius: var(--border-radius);
          padding: 1.5rem;
          margin-bottom: 2rem;
          box-shadow: var(--shadow-sm);
        }

        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .close-filters {
          background: none;
          border: none;
          color: var(--text-light);
          font-size: 1.25rem;
          cursor: pointer;
        }

        .tabs {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .tab {
          padding: 0.5rem 1rem;
          background-color: var(--gray-light);
          border: none;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
          transition: var(--transition);
        }

        .tab:hover {
          background-color: var(--gray-medium);
        }

        .tab.active {
          background-color: var(--primary);
          color: white;
        }

        .date-filters {
          margin-bottom: 1.5rem;
        }

        .date-filters h4 {
          margin-bottom: 0.75rem;
          font-size: 1.1rem;
        }

        .date-filter {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          margin-right: 0.5rem;
          margin-bottom: 0.5rem;
          background-color: var(--gray-light);
          border: none;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
          transition: var(--transition);
        }

        .date-filter:hover {
          background-color: var(--gray-medium);
        }

        .date-filter.active {
          background-color: var(--primary);
          color: white;
        }

        .date-range-picker-container {
          margin-top: 1rem;
          border: 1px solid var(--gray-medium);
          border-radius: var(--border-radius);
          overflow: hidden;
        }

        .court-filter h4 {
          margin-bottom: 0.75rem;
          font-size: 1.1rem;
        }

        .court-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .court-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background-color: var(--gray-light);
          border: none;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
          transition: var(--transition);
        }

        .court-btn:hover {
          background-color: var(--gray-medium);
        }

        .court-btn.active {
          background-color: var(--primary);
          color: white;
        }

        /* Mobile Filter Toggle */
        .mobile-filter-toggle {
          display: none;
          width: 100%;
          margin-bottom: 1rem;
          padding: 0.75rem;
          background-color: var(--primary);
          color: white;
          border: none;
          border-radius: var(--border-radius);
          font-weight: 600;
          cursor: pointer;
        }

        /* Notification Banner */
        .notification-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: var(--accent-light);
          padding: 1rem;
          border-radius: var(--border-radius);
          margin-bottom: 2rem;
        }

        .notification-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .enable-btn {
          background-color: var(--primary);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
        }

        /* Starred and Bookmarked Sections */
        .starred-section,
        .bookmarked-section {
          margin-bottom: 3rem;
        }

        .starred-section h2,
        .bookmarked-section h2 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .star-icon {
          color: var(--accent);
        }

        .bookmark-icon {
          color: var(--secondary);
        }

        .starred-cases-grid,
        .bookmarked-cases-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        /* Case Cards */
        .case-card {
          background-color: white;
          border-radius: var(--border-radius);
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          transition: var(--transition);
          cursor: pointer;
          position: relative;
        }

        .case-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow);
        }

        .star-btn,
        .bookmark-btn {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: none;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          color: var(--gray-dark);
          transition: var(--transition);
        }

        .star-btn:hover,
        .bookmark-btn:hover {
          transform: scale(1.1);
        }

        .star-btn.starred {
          color: var(--accent);
        }

        .bookmark-btn.bookmarked {
          color: var(--secondary);
        }

        .case-header {
          margin-bottom: 1rem;
        }

        .case-header h3 {
          font-size: 1.25rem;
          margin-bottom: 0.25rem;
        }

        .case-number {
          color: var(--text-light);
          font-size: 0.9rem;
        }

        .case-details p {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
          font-size: 0.95rem;
        }

        .case-footer {
          display: flex;
          justify-content: space-between;
          margin-top: 1rem;
        }

        .status-tag,
        .type-tag {
          display: inline-block;
          padding: 0.25rem 0.5rem;
          border-radius: var(--border-radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
        }

        .status-tag {
          background-color: var(--gray-light);
          color: var(--text);
        }

        .status-tag.scheduled {
          background-color: #ebf8ff;
          color: var(--info);
        }

        .status-tag.completed {
          background-color: #f0fff4;
          color: var(--success);
        }

        .status-tag.adjourned {
          background-color: #fffaf0;
          color: var(--warning);
        }

        .status-tag.cancelled {
          background-color: #fff5f5;
          color: var(--error);
        }

        .type-tag {
          background-color: var(--primary-light);
          color: white;
          margin-left: 0.5rem;
        }

        /* Cases Section */
        .cases-section {
          margin-bottom: 3rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .section-actions {
          display: flex;
          gap: 0.5rem;
        }

        .download-btn,
        .print-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background-color: var(--gray-light);
          border: none;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
        }

        .download-btn:hover,
        .print-btn:hover {
          background-color: var(--gray-medium);
        }

        /* Date Groups */
        .date-group {
          margin-bottom: 2.5rem;
        }

        .date-group h3 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid var(--gray-medium);
        }

        .cases-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .case-item {
          background-color: white;
          border-radius: var(--border-radius);
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          transition: var(--transition);
          cursor: pointer;
          position: relative;
        }

        .case-item:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow);
        }

        .case-actions {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          gap: 0.5rem;
        }

        .case-main {
          display: flex;
          gap: 2rem;
        }

        .case-info {
          flex: 1;
        }

        .case-info h3 {
          font-size: 1.25rem;
          margin-bottom: 0.5rem;
        }

        .case-meta {
          color: var(--text-light);
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .parties,
        .case-desc {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
          font-size: 0.95rem;
        }

        .case-meta-info {
          min-width: 250px;
        }

        .case-meta-info p {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
          font-size: 0.95rem;
        }

        .case-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
        }

        .details-btn {
          padding: 0.5rem 1rem;
          background-color: var(--primary);
          color: white;
          border: none;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
          transition: var(--transition);
        }

        .details-btn:hover {
          background-color: var(--primary-dark);
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 3rem;
          background-color: white;
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-sm);
        }

        .empty-state h3 {
          margin-bottom: 0.5rem;
        }

        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          background-color: white;
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-sm);
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 5px solid var(--gray-light);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* Download Section */
        .download-section {
          margin-bottom: 3rem;
        }

        .section-description {
          color: var(--text-light);
          margin-bottom: 1.5rem;
        }

        .court-cards {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .court-card {
          background-color: white;
          border-radius: var(--border-radius);
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          text-align: center;
          transition: var(--transition);
        }

        .court-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow);
        }

        .court-icon {
          font-size: 2rem;
          color: var(--primary);
          margin-bottom: 1rem;
        }

        .court-card h3 {
          font-size: 1.25rem;
          margin-bottom: 1rem;
        }

        .card-actions {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
        }

        .download-btn,
        .view-btn {
          padding: 0.5rem 1rem;
          font-size: 0.9rem;
        }

        .view-btn {
          background-color: var(--gray-light);
          border: none;
          border-radius: var(--border-radius-sm);
          cursor: pointer;
        }

        .view-btn:hover {
          background-color: var(--gray-medium);
        }

        /* Email Subscription */
        .email-subscription {
          background-color: var(--primary);
          color: white;
          padding: 3rem 2rem;
          border-radius: var(--border-radius);
          margin-bottom: 3rem;
          text-align: center;
        }

        .subscription-content {
          max-width: 600px;
          margin: 0 auto;
        }

        .email-subscription h2 {
          color: white;
        }

        .email-subscription p {
          margin-bottom: 1.5rem;
          opacity: 0.9;
        }

        .subscribe-form {
          display: flex;
          gap: 0.5rem;
          max-width: 500px;
          margin: 0 auto;
        }

        .subscribe-form input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: none;
          border-radius: var(--border-radius-sm);
          font-size: 1rem;
        }

        .subscribe-form button {
          background-color: var(--accent);
          color: var(--dark);
          border: none;
          border-radius: var(--border-radius-sm);
          padding: 0.75rem 1.5rem;
          font-weight: 600;
          cursor: pointer;
        }

        .subscribe-form button:hover {
          background-color: var(--accent-light);
        }

        .success-message {
          background-color: var(--success);
          color: white;
          padding: 1rem;
          border-radius: var(--border-radius-sm);
          margin-top: 1rem;
        }

        /* Case Details Modal */
        .case-details-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1000;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .modal-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
        }

        .modal-content {
          position: relative;
          background-color: white;
          border-radius: var(--border-radius);
          width: 90%;
          max-width: 900px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 2rem;
          z-index: 1001;
          box-shadow: var(--shadow-lg);
        }

        .close-modal {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--text-light);
        }

        .modal-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--gray-medium);
        }

        .modal-header h2 {
          font-size: 1.75rem;
          margin-bottom: 0.5rem;
        }

        .case-number {
          color: var(--text-light);
          font-size: 1rem;
        }

        .modal-body {
          margin-bottom: 2rem;
        }

        .case-details-section {
          margin-bottom: 2rem;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .parties-section {
          margin-bottom: 1.5rem;
        }

        .parties-section ul {
          list-style: none;
          padding-left: 1rem;
        }

        .parties-section li {
          margin-bottom: 0.5rem;
          position: relative;
        }

        .parties-section li:before {
          content: '•';
          position: absolute;
          left: -1rem;
          color: var(--primary);
        }

        .description-section {
          margin-bottom: 1.5rem;
        }

        .case-history-section {
          margin-bottom: 2rem;
        }

        .timeline {
          position: relative;
          padding-left: 1.5rem;
          margin-top: 1rem;
        }

        .timeline:before {
          content: '';
          position: absolute;
          left: 0.5rem;
          top: 0;
          bottom: 0;
          width: 2px;
          background-color: var(--gray-medium);
        }

        .timeline-item {
          position: relative;
          margin-bottom: 1.5rem;
        }

        .timeline-date {
          font-weight: 600;
          margin-bottom: 0.25rem;
          position: relative;
        }

        .timeline-date:before {
          content: '';
          position: absolute;
          left: -1.75rem;
          top: 0.5rem;
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 50%;
          background-color: var(--primary);
          border: 2px solid white;
        }

        .timeline-content {
          background-color: var(--gray-light);
          padding: 1rem;
          border-radius: var(--border-radius-sm);
        }

        .timeline-content h4 {
          font-size: 1.1rem;
          margin-bottom: 0.25rem;
        }

        .documents-section {
          margin-bottom: 1.5rem;
        }

        .documents-list {
          margin-top: 1rem;
        }

        .document-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background-color: var(--gray-light);
          border-radius: var(--border-radius-sm);
          margin-bottom: 0.5rem;
        }

        .document-info {
          display: flex;
          flex-direction: column;
        }

        .document-name {
          font-weight: 600;
        }

        .document-meta {
          font-size: 0.8rem;
          color: var(--text-light);
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--gray-medium);
        }

        /* Responsive Styles */
        @media (max-width: 1024px) {
          .case-main {
            flex-direction: column;
            gap: 1rem;
          }

          .case-meta-info {
            min-width: auto;
          }
        }

        @media (max-width: 768px) {
          h1 {
            font-size: 2.2rem;
          }

          h2 {
            font-size: 1.8rem;
          }

          .hero-section {
            padding: 3rem 1.5rem;
          }

          .main-content {
            padding: 0 1.5rem;
          }

          .search-bar {
            flex-direction: column;
            gap: 0.5rem;
          }

          .search-bar input {
            border-radius: var(--border-radius);
          }

          .search-bar button {
            border-radius: var(--border-radius);
          }

          .filters-container {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 100;
            overflow-y: auto;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
          }

          .filters-container.mobile-visible {
            transform: translateX(0);
          }

          .mobile-filter-toggle {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
          }

          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .modal-content {
            width: 95%;
            padding: 1.5rem;
          }

          .modal-footer {
            flex-direction: column;
          }

          .modal-footer .btn {
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          h1 {
            font-size: 1.8rem;
          }

          h2 {
            font-size: 1.5rem;
          }

          .hero-section {
            padding: 2rem 1rem;
          }

          .starred-cases-grid,
          .bookmarked-cases-grid {
            grid-template-columns: 1fr;
          }

          .subscribe-form {
            flex-direction: column;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default CauseList;

// import React, { useState, useEffect } from 'react';
// import { FaSearch, FaFilter, FaCalendarAlt, FaBuilding, FaGavel, FaClock, FaStar, FaDownload, FaBell } from 'react-icons/fa';
// import courthouseImage from '../assets/images/courthouse.jpg';
// const CauseList = () => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [isLoading, setIsLoading] = useState(true);
//   const [causeListItems, setCauseListItems] = useState([]);
//   const [activeFilter, setActiveFilter] = useState('today');
//   const [activeCourt, setActiveCourt] = useState('all');
//   const [starredCases, setStarredCases] = useState([]);

//   // Court types for filtering
//   const courts = [
//     { id: 'all', name: 'All Courts' },
//     { id: 'supreme', name: 'Supreme Court' },
//     { id: 'high', name: 'High Court' },
//     { id: 'district', name: 'District Court' },
//     { id: 'family', name: 'Family Court' },
//     { id: 'special', name: 'Special Court' }
//   ];

//   // Date filters
//   const dateFilters = [
//     { id: 'today', name: 'Today' },
//     { id: 'tomorrow', name: 'Tomorrow' },
//     { id: 'thisWeek', name: 'This Week' },
//     { id: 'nextWeek', name: 'Next Week' },
//     { id: 'custom', name: 'Custom Date' }
//   ];

//   // Mock data - in a real application, this would come from an API
//   useEffect(() => {
//     // Simulating API fetch delay
//     setTimeout(() => {
//       const mockCauseList = [
//         {
//           id: 1,
//           caseNumber: 'SC/2023/456',
//           title: 'State of California v. Johnson',
//           court: 'supreme',
//           courtName: 'Supreme Court',
//           date: '2025-04-22',
//           time: '10:00 AM',
//           judge: 'Hon. Justice Williams',
//           courtroom: 'Courtroom 3A',
//           status: 'Scheduled',
//           parties: ['State of California', 'Robert Johnson'],
//           type: 'Criminal',
//           description: 'Appeal hearing regarding murder conviction.',
//           isStarred: true
//         },
//         {
//           id: 2,
//           caseNumber: 'HC/2025/112',
//           title: 'Smith Enterprises v. Global Tech',
//           court: 'high',
//           courtName: 'High Court',
//           date: '2025-04-22',
//           time: '11:30 AM',
//           judge: 'Hon. Justice Rodriguez',
//           courtroom: 'Main Hall',
//           status: 'Scheduled',
//           parties: ['Smith Enterprises Inc.', 'Global Tech Solutions'],
//           type: 'Civil',
//           description: 'Patent infringement case regarding technology patents.',
//           isStarred: false
//         },
//         {
//           id: 3,
//           caseNumber: 'DC/2025/389',
//           title: 'Thompson v. City Council',
//           court: 'district',
//           courtName: 'District Court',
//           date: '2025-04-22',
//           time: '2:15 PM',
//           judge: 'Hon. Judge Davis',
//           courtroom: 'Courtroom 5',
//           status: 'Scheduled',
//           parties: ['James Thompson', 'City Council of Springfield'],
//           type: 'Administrative',
//           description: 'Challenge to zoning regulation enforcement.',
//           isStarred: false
//         },
//         {
//           id: 4,
//           caseNumber: 'FC/2025/087',
//           title: 'Parker Custody Hearing',
//           court: 'family',
//           courtName: 'Family Court',
//           date: '2025-04-23',
//           time: '9:00 AM',
//           judge: 'Hon. Judge Martinez',
//           courtroom: 'Chamber 2B',
//           status: 'Scheduled',
//           parties: ['Sarah Parker', 'Michael Parker'],
//           type: 'Family',
//           description: 'Child custody and visitation rights determination.',
//           isStarred: true
//         },
//         {
//           id: 5,
//           caseNumber: 'SC/2025/198',
//           title: 'United States v. Morris Corp',
//           court: 'special',
//           courtName: 'Tax Court',
//           date: '2025-04-23',
//           time: '1:30 PM',
//           judge: 'Hon. Justice Chen',
//           courtroom: 'Federal Building Room 7C',
//           status: 'Scheduled',
//           parties: ['United States', 'Morris Corporation'],
//           type: 'Tax',
//           description: 'Corporate tax evasion case.',
//           isStarred: false
//         }
//       ];

//       setCauseListItems(mockCauseList);
//       setStarredCases(mockCauseList.filter(item => item.isStarred));
//       setIsLoading(false);
//     }, 800);
//   }, []);

//   const handleSearch = (e) => {
//     e.preventDefault();
//     // Additional search functionality could be implemented here
//   };

//   const toggleStar = (id) => {
//     setCauseListItems(causeListItems.map(item =>
//       item.id === id ? { ...item, isStarred: !item.isStarred } : item
//     ));
//   };

//   // Filter cases based on search term, active filter, and court
//   const filteredCases = causeListItems.filter(item => {
//     const matchesSearch = (
//       item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       item.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       item.parties.some(party => party.toLowerCase().includes(searchTerm.toLowerCase()))
//     );

//     // Filter by date
//     let dateMatch = true;
//     const itemDate = new Date(item.date);
//     const today = new Date();
//     const tomorrow = new Date();
//     tomorrow.setDate(today.getDate() + 1);

//     if (activeFilter === 'today') {
//       dateMatch = itemDate.toDateString() === today.toDateString();
//     } else if (activeFilter === 'tomorrow') {
//       dateMatch = itemDate.toDateString() === tomorrow.toDateString();
//     } else if (activeFilter === 'thisWeek') {
//       const endOfWeek = new Date();
//       endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
//       dateMatch = itemDate >= today && itemDate <= endOfWeek;
//     } else if (activeFilter === 'nextWeek') {
//       const startOfNextWeek = new Date();
//       startOfNextWeek.setDate(today.getDate() + (7 - today.getDay()));
//       const endOfNextWeek = new Date(startOfNextWeek);
//       endOfNextWeek.setDate(startOfNextWeek.getDate() + 6);
//       dateMatch = itemDate >= startOfNextWeek && itemDate <= endOfNextWeek;
//     }

//     // Filter by court
//     const courtMatch = activeCourt === 'all' || item.court === activeCourt;

//     return matchesSearch && dateMatch && courtMatch;
//   });

//   // Group cases by date for display
//   const groupCasesByDate = (cases) => {
//     const grouped = {};

//     cases.forEach(item => {
//       if (!grouped[item.date]) {
//         grouped[item.date] = [];
//       }
//       grouped[item.date].push(item);
//     });

//     return grouped;
//   };

//   const groupedCases = groupCasesByDate(filteredCases);

//   // Format date for display
//   const formatDate = (dateString) => {
//     const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
//     return new Date(dateString).toLocaleDateString(undefined, options);
//   };

//   return (
//     <div className="cause-list-container">
//       {/* Hero Section */}
//       <div className="hero-section">
//         <div className="hero-content">
//           <h1>Court Cause Lists</h1>
//           <p className="subtitle">
//             Stay updated with the latest court schedules, case statuses, and hearing details across all jurisdictions.
//           </p>

//           {/* Search Bar */}
//           <form onSubmit={handleSearch} className="search-bar" style={{
//             maxWidth: '700px',
//             margin: '2rem auto',
//             display: 'flex',
//             background: 'white',
//             borderRadius: '8px',
//             overflow: 'hidden',
//             boxShadow: 'var(--shadow-md)'}}>
//             <input
//               type="text"
//               placeholder="Search by case number, title, or party name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               style={{
//                 flex: 1,
//                 padding: '1rem 1.5rem',
//                 border: 'none',
//                 fontSize: '1rem'
//               }}
//             />
//             <button
//               type="submit"
//               className="btn btn-primary"
//               style={{
//                 borderRadius: '0',
//                 padding: '1rem 1.5rem'
//               }}
//             >
//               <FaSearch /> Search
//             </button>
//           </form>
//         </div>
//       </div>

//       <div className="main-content">
//         {/* Filter Controls */}
//         <div className="filters-container">
//           <div className="date-filters">
//             {dateFilters.map(filter => (
//               <button
//                 key={filter.id}
//                 onClick={() => setActiveFilter(filter.id)}
//                 className={`date-filter ${activeFilter === filter.id ? 'active' : ''}`}
//               >
//                 <FaCalendarAlt /> {filter.name}
//               </button>
//             ))}
//           </div>

//           <div className="court-filter">
//             <label>
//               <FaBuilding /> Court:
//               <select
//                 value={activeCourt}
//                 onChange={(e) => setActiveCourt(e.target.value)}
//               >
//                 {courts.map(court => (
//                   <option key={court.id} value={court.id}>{court.name}</option>
//                 ))}
//               </select>
//             </label>
//           </div>
//         </div>

//         {/* Mobile Filter Toggle */}
//         <button className="mobile-filter-toggle">
//           <FaFilter /> Filters
//         </button>

//         {/* Notification Banner */}
//         <div className="notification-banner">
//           <div className="notification-content">
//             <FaBell size={20} />
//             <p>
//               <strong>Stay Updated!</strong> Enable notifications to receive alerts about your starred cases.
//             </p>
//           </div>
//           <button className="enable-btn">
//             Enable Notifications
//           </button>
//         </div>

//         {/* Starred Cases */}
//         {starredCases.length > 0 && (
//           <section className="starred-section">
//             <h2>
//               <FaStar style={{ color: 'var(--accent)' }} />
//               Your Starred Cases
//             </h2>
//             <div className="starred-cases-grid">
//               {starredCases.map(item => (
//                 <div
//                   key={item.id}
//                   className="case-card"
//                 >
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       toggleStar(item.id);
//                     }}
//                     className={`star-btn ${item.isStarred ? 'starred' : ''}`}
//                   >
//                     <FaStar />
//                   </button>

//                   <div className="case-header">
//                     <h3>{item.title}</h3>
//                     <p className="case-number">{item.caseNumber}</p>
//                   </div>

//                   <div className="case-details">
//                     <p>
//                       <FaCalendarAlt style={{ color: 'var(--secondary)' }} />
//                       {formatDate(item.date)} • {item.time}
//                     </p>
//                     <p>
//                       <FaGavel style={{ color: 'var(--primary)' }} />
//                       {item.judge}
//                     </p>
//                     <p>
//                       <FaBuilding style={{ color: 'var(--primary)' }} />
//                       {item.courtName} • {item.courtroom}
//                     </p>
//                   </div>

//                   <div className="case-footer">
//                     <span className={`status-tag ${item.status.toLowerCase()}`}>
//                       {item.status}
//                     </span>
//                     <span className="type-tag">
//                       {item.type}
//                     </span>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </section>
//         )}

//         {/* Main Cause List */}
//         <section className="cases-section">
//           <div className="section-header">
//             <h2>Cause List</h2>
//             <button className="download-btn">
//               <FaDownload /> Download PDF
//             </button>
//           </div>

//           {isLoading ? (
//             <div className="loading-state">
//               <div className="spinner"></div>
//               <p>Loading cause list...</p>
//             </div>
//           ) : filteredCases.length > 0 ? (
//             <div className="causelist-dates">
//               {Object.keys(groupedCases).sort().map(date => (
//                 <div key={date} className="date-group">
//                   <h3>
//                     <FaCalendarAlt /> {formatDate(date)}
//                   </h3>

//                   <div className="cases-list">
//                     {groupedCases[date].map(item => (
//                       <div
//                         key={item.id}
//                         className="case-item"
//                       >
//                         <button
//                           onClick={() => toggleStar(item.id)}
//                           className={`star-btn ${item.isStarred ? 'starred' : ''}`}
//                         >
//                           <FaStar />
//                         </button>

//                         <div className="case-main">
//                           <div className="case-info">
//                             <h3>{item.title}</h3>
//                             <p className="case-meta">
//                               <strong>Case Number:</strong> {item.caseNumber}
//                             </p>

//                             <div>
//                               <p>
//                                 <strong>Parties:</strong> {item.parties.join(' vs. ')}
//                               </p>
//                               <p className="case-desc">
//                                 {item.description}
//                               </p>
//                             </div>
//                           </div>

//                           <div className="case-meta-info">
//                             <p>
//                               <FaClock style={{ color: 'var(--secondary)' }} />
//                               {item.time}
//                             </p>
//                             <p>
//                               <FaGavel style={{ color: 'var(--primary)' }} />
//                               {item.judge}
//                             </p>
//                             <p>
//                               <FaBuilding style={{ color: 'var(--primary)' }} />
//                               {item.courtName}
//                             </p>
//                             <p>
//                               Courtroom: {item.courtroom}
//                             </p>
//                           </div>
//                         </div>

//                         <div className="case-footer">
//                           <div>
//                             <span className={`status-tag ${item.status.toLowerCase()}`}>
//                               {item.status}
//                             </span>
//                             <span className="type-tag">
//                               {item.type}
//                             </span>
//                           </div>

//                           <button className="details-btn">
//                             View Details
//                           </button>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <div className="empty-state">
//               <h3>No cases found</h3>
//               <p>Try adjusting your search criteria or selected filters.</p>
//             </div>
//           )}
//         </section>

//         {/* Download Section */}
//         <section className="download-section">
//           <h2>Court Schedules</h2>
//           <div className="court-cards">
//             {courts.filter(court => court.id !== 'all').map(court => (
//               <div key={court.id} className="court-card">
//                 <h3>{court.name}</h3>
//                 <div className="card-actions">
//                   <button className="download-btn">
//                     <FaDownload /> PDF
//                   </button>
//                   <button className="view-btn">
//                     View All
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </section>

//         {/* Email Notifications */}
//         <section className="email-subscription">
//           <div>
//             <h2>Stay Updated with Email Alerts</h2>
//             <p>
//               Receive timely notifications about your cases, hearing schedules, and important updates.
//             </p>
//             <form className="subscribe-form">
//               <input
//                 type="email"
//                 placeholder="Your email address"
//               />
//               <button type="submit">
//                 Subscribe
//               </button>
//             </form>
//           </div>
//         </section>
//       </div>

//       <style jsx>{`
//         /* CSS Variables */
//         // :root {
//         //   --primary: #1a365d;
//         //   --primary-dark: #153062;
//         //   --primary-light: #2c5282;
//         //   --secondary: #9c4221;
//         //   --accent: #ed8936;
//         //   --text: #2d3748;
//         //   --text-light: #718096;
//         //   --text-lighter: #a0aec0;
//         //   --gray-light: #edf2f7;
//         //   --gray-medium: #e2e8f0;
//         //   --gray-dark: #cbd5e0;
//         //   --light: #f7fafc;
//         //   --white: #ffffff;
//         //   --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
//         //   --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
//         //   --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
//         //   --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
//         //   --transition: all 0.2s ease;
//         // }

//         :root {
//   --primary: #1a365d;
//   --primary-light: #2c4f7c;
//   --primary-dark: #0f2942;
//   --secondary: #9c4221;
//   --secondary-light: #c05621;
//   --accent: #d69e2e;
//   --accent-light: #ecc94b;
//   --light: #f7fafc;
//   --dark: #1a202c;
//   --text: #2d3748;
//   --text-light: #4a5568;
//   --text-lighter: #718096;
//   --success: #38a169;
//   --error: #e53e3e;
//   --gray-light: #edf2f7;
//   --gray-medium: #e2e8f0;
//   --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
//   --shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
//   --shadow-md: 0 8px 16px rgba(0, 0, 0, 0.1);
//   --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);
//   --transition: all 0.3s ease;
// }

// * {
//   box-sizing: border-box;
//   margin: 0;
//   padding: 0;
// }

// body {
//   margin: 0;
//   font-family: 'Outfit', 'Segoe UI', sans-serif;
//   background-color: var(--light);
//   color: var(--text);
//   line-height: 1.6;
//   font-size: 16px;
//   -webkit-font-smoothing: antialiased;
//   -moz-osx-font-smoothing: grayscale;
// }

// ::selection {
//   background-color: var(--primary-light);
//   color: white;
// }

// /* Typography */
// h2, h3, h4, h5, h6 {
//   font-family: 'Cormorant Garamond', 'Times New Roman', serif;
//   font-weight: 600;
//   margin-bottom: 1rem;
//   color: var(--dark);
//   line-height: 1.2;
// }

// h1 {
//   font-size: 2.8rem;
//   letter-spacing: -0.5px;
//   color: var(--light);
// }

// h2 {
//   font-size: 2.2rem;
//   margin-bottom: 1.5rem;
//   letter-spacing: -0.3px;
// }

// h3 {
//   font-size: 1.75rem;
// }

// h4 {
//   font-size: 1.5rem;
// }

// p {
//   margin-bottom: 1rem;
// }

// a {
//   color: var(--primary);
//   text-decoration: none;
//   transition: var(--transition);
// }

// a:hover {
//   color: var(--secondary);
// }

//         /* Base Styles */
//         // * {
//         //   box-sizing: border-box;
//         //   margin: 0;
//         //   padding: 0;
//         // }

//         // body {
//         //   font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
//         //   line-height: 1.5;
//         //   color: var(--text);
//         // }

//         .btn {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           padding: 0.5rem 1rem;
//           border-radius: 4px;
//           border: none;
//           font-weight: 600;
//           cursor: pointer;
//           transition: var(--transition);
//         }

//         .btn-primary {
//           background: var(--primary);
//           color: white;
//         }

//         .btn-primary:hover {
//           background: var(--primary-dark);
//         }

//         /* Layout */
//         .cause-list-container {
//           max-width: 100vw;
//           overflow-x: hidden;
//         }

//         .main-content {
//           max-width: 1200px;
//           margin: 0 auto;
//           padding: 2rem;
//         }

//         /* Hero section styling */
//         .hero-section {
//           background: linear-gradient(rgba(26, 54, 93, 0.6), rgba(26, 54, 93, 0.65)), url(${courthouseImage});
//           background-size: cover;
//           height: 450px;
//           background-position: center;
//           color: white;
//           text-align: center;
//           position: relative;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//         }

//         .hero-section::after {
//           content: '';
//           position: absolute;
//           bottom: 0;
//           left: 0;
//           right: 0;
//           height: 60px;
//         }

//         .hero-content {
//           max-width: 800px;
//           margin: 0 auto;
//           position: relative;
//           z-index: 1;
//           padding: 0 2rem;
//         }

//         .hero-section h1 {
//           font-size: clamp(2rem, 5vw, 3rem);
//           margin-bottom: 1rem;
//           font-weight: 700;
//         }

//         .hero-section .subtitle {
//           font-size: clamp(1rem, 2vw, 1.25rem);
//           margin-bottom: 2rem;
//           opacity: 0.9;
//         }

//         /* Search Form */
//         // .search-form {
//         //   display: flex;
//         //   max-width: 700px;
//         //   margin: 2rem auto 0;
//         //   border-radius: 8px;
//         //   overflow: hidden;
//         //   box-shadow: var(--shadow-md);
//         // }

//         // .search-form input {
//         //   flex: 1;
//         //   padding: 1rem 1.5rem;
//         //   border: none;
//         //   font-size: 1rem;
//         //   min-width: 0;
//         // }

//         // .search-form input:focus {
//         //   outline: none;
//         //   box-shadow: 0 0 0 2px var(--primary-light);
//         // }

//         // .search-form button {
//         //   background: var(--primary);
//         //   color: white;
//         //   border: none;
//         //   padding: 1rem 1.5rem;
//         //   display: flex;
//         //   align-items: center;
//         //   gap: 0.5rem;
//         //   font-weight: 600;
//         //   cursor: pointer;
//         //   transition: var(--transition);
//         // }

//         // .search-form button:hover {
//         //   background: var(--primary-dark);
//         // }

//         /* Filters */
//         .filters-container {
//           display: flex;
//           flex-wrap: wrap;
//           justify-content: space-between;
//           gap: 1.5rem;
//           margin-bottom: 2rem;
//           align-items: center;
//         }

//         .date-filters {
//           display: flex;
//           gap: 0.75rem;
//           overflow-x: auto;
//           padding-bottom: 0.5rem;
//           scrollbar-width: thin;
//         }

//         .date-filters::-webkit-scrollbar {
//           height: 4px;
//         }

//         .date-filters::-webkit-scrollbar-thumb {
//           background: var(--gray-dark);
//           border-radius: 2px;
//         }

//         .date-filter {
//           padding: 0.5rem 1rem;
//           border-radius: 20px;
//           border: none;
//           background: var(--gray-light);
//           color: var(--text);
//           font-size: 0.9rem;
//           cursor: pointer;
//           white-space: nowrap;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//           transition: var(--transition);
//         }

//         .date-filter.active {
//           background: var(--primary);
//           color: white;
//         }

//         .date-filter:not(.active):hover {
//           background: var(--gray-medium);
//         }

//         .court-filter {
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }

//         .court-filter label {
//           font-weight: 500;
//           display: flex;
//           align-items: center;
//           gap: 0.25rem;
//         }

//         .court-filter select {
//           padding: 0.5rem 1rem;
//           border-radius: 6px;
//           border: 1px solid var(--gray-medium);
//           background: white;
//           font-size: 0.9rem;
//           cursor: pointer;
//           min-width: 150px;
//         }

//         .court-filter select:focus {
//           outline: none;
//           border-color: var(--primary);
//           box-shadow: 0 0 0 3px rgba(26, 54, 93, 0.1);
//         }

//         /* Mobile Filters */
//         .mobile-filter-toggle {
//           display: none;
//           position: fixed;
//           bottom: 1rem;
//           right: 5rem;
//           z-index: 90;
//           background: var(--primary);
//           color: white;
//           border: none;
//           border-radius: 50px;
//           padding: 0.75rem 1.25rem;
//           font-weight: 600;
//           box-shadow: var(--shadow-lg);
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//           cursor: pointer;
//         }

//         /* Notification Banner */
//         .notification-banner {
//           background: linear-gradient(to right, var(--primary-light), var(--primary));
//           color: white;
//           padding: 1rem 1.5rem;
//           border-radius: 8px;
//           margin-bottom: 2rem;
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 1rem;
//         }

//         .notification-content {
//           display: flex;
//           align-items: center;
//           gap: 0.75rem;
//         }

//         .notification-content p {
//           margin: 0;
//         }

//         .enable-btn {
//           background: white;
//           color: var(--primary);
//           border: none;
//           padding: 0.5rem 1rem;
//           border-radius: 6px;
//           font-weight: 600;
//           cursor: pointer;
//           transition: var(--transition);
//           white-space: nowrap;
//         }

//         .enable-btn:hover {
//           transform: translateY(-2px);
//           box-shadow: var(--shadow-sm);
//         }

//         /* Starred Cases */
//         .starred-section {
//           margin-bottom: 3rem;
//         }

//         .starred-section h2 {
//           margin-bottom: 1.5rem;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }

//         .starred-cases-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
//           gap: 1.5rem;
//         }

//         .case-card {
//           background: white;
//           border-radius: 8px;
//           box-shadow: var(--shadow);
//           padding: 1.5rem;
//           position: relative;
//           cursor: pointer;
//           transition: var(--transition);
//           border: 1px solid var(--gray-medium);
//         }

//         .case-card:hover {
//           transform: translateY(-5px);
//           box-shadow: var(--shadow-md);
//         }

//         .star-btn {
//           position: absolute;
//           top: 1rem;
//           right: 1rem;
//           background: none;
//           border: none;
//           color: var(--gray-medium);
//           font-size: 1.25rem;
//           cursor: pointer;
//           transition: var(--transition);
//         }

//         .star-btn:hover, .star-btn.starred {
//           color: var(--accent);
//           transform: scale(1.1);
//         }

//         .case-header {
//           margin-bottom: 1rem;
//           padding-right: 1.5rem;
//         }

//         .case-header h3 {
//           font-size: 1.1rem;
//           margin-bottom: 0.25rem;
//         }

//         .case-number {
//           color: var(--text-light);
//           font-size: 0.85rem;
//         }

//         .case-details {
//           display: flex;
//           flex-direction: column;
//           gap: 0.5rem;
//           margin-bottom: 1rem;
//           font-size: 0.9rem;
//         }

//         .case-details p {
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }

//         .case-footer {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-top: 1rem;
//           padding-top: 1rem;
//           border-top: 1px solid var(--gray-medium);
//         }

//         .status-tag {
//           padding: 0.25rem 0.75rem;
//           border-radius: 20px;
//           font-size: 0.75rem;
//           font-weight: 600;
//         }

//         .status-tag.scheduled {
//           background: #ebf8ff;
//           color: #3182ce;
//         }

//         .type-tag {
//           background: var(--gray-light);
//           color: var(--text);
//           padding: 0.25rem 0.75rem;
//           border-radius: 20px;
//           font-size: 0.75rem;
//         }

//         /* Cases List */
//         .cases-section {
//           margin-bottom: 3rem;
//         }

//         .section-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 1.5rem;
//           flex-wrap: wrap;
//           gap: 1rem;
//         }

//         .download-btn {
//           background: var(--gray-light);
//           color: var(--text);
//           border: none;
//           padding: 0.5rem 1rem;
//           border-radius: 6px;
//           font-weight: 600;
//           cursor: pointer;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//           transition: var(--transition);
//         }

//         .download-btn:hover {
//           background: var(--gray-medium);
//         }

//         .date-group {
//           margin-bottom: 2.5rem;
//         }

//         .date-group h3 {
//           margin-bottom: 1rem;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//           color: var(--primary);
//           padding-bottom: 0.5rem;
//           border-bottom: 2px solid var(--gray-medium);
//         }

//         .cases-list {
//           display: flex;
//           flex-direction: column;
//           gap: 1rem;
//         }

//         .case-item {
//           background: white;
//           border-radius: 8px;
//           box-shadow: var(--shadow-sm);
//           padding: 1.5rem;
//           cursor: pointer;
//           transition: var(--transition);
//           border: 1px solid var(--gray-medium);
//           position: relative;
//         }

//         .case-item:hover {
//           box-shadow: var(--shadow-md);
//           transform: translateY(-3px);
//         }

//         .case-main {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 2rem;
//           margin-bottom: 1rem;
//         }

//         .case-info {
//           flex: 2;
//           min-width: 300px;
//         }

//         .case-info h3 {
//           margin-bottom: 0.5rem;
//           font-size: 1.1rem;
//         }

//         .case-meta {
//           color: var(--text-light);
//           font-size: 0.9rem;
//           margin-bottom: 0.5rem;
//         }

//         .case-desc {
//           font-size: 0.9rem;
//           margin-top: 0.5rem;
//           color: var(--text-light);
//         }

//         .case-meta-info {
//           flex: 1;
//           min-width: 200px;
//           display: flex;
//           flex-direction: column;
//           gap: 0.5rem;
//           font-size: 0.9rem;
//         }

//         .case-meta-info p {
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }

//         .details-btn {
//           background: var(--gray-light);
//           color: var(--text);
//           border: none;
//           padding: 0.5rem 1rem;
//           border-radius: 6px;
//           font-weight: 600;
//           cursor: pointer;
//           transition: var(--transition);
//         }

//         .details-btn:hover {
//           background: var(--gray-medium);
//         }

//         /* Download Section */
//         .download-section {
//           margin-bottom: 3rem;
//         }

//         .court-cards {
//           display: grid;
//           grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
//           gap: 1.5rem;
//         }

//         .court-card {
//           background: white;
//           border-radius: 8px;
//           padding: 1.5rem;
//           box-shadow: var(--shadow-sm);
//           transition: var(--transition);
//           border: 1px solid var(--gray-medium);
//         }

//         .court-card h3 {
//           margin-bottom: 1rem;
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//         }

//         .card-actions {
//           display: flex;
//           gap: 0.5rem;
//         }

//         /* Email Subscription */
//         .email-subscription {
//           background: linear-gradient(rgba(26, 54, 93, 0.9), rgba(26, 54, 93, 0.85));
//           color: white;
//           padding: 3rem 2rem;
//           border-radius: 8px;
//           text-align: center;
//         }

//         .email-subscription h2 {
//           margin-bottom: 0.5rem;
//         }

//         .email-subscription p {
//           margin-bottom: 1.5rem;
//           opacity: 0.9;
//         }

//         .subscribe-form {
//           display: flex;
//           max-width: 500px;
//           margin: 0 auto;
//           gap: 0.5rem;
//         }

//         .subscribe-form input {
//           flex: 1;
//           padding: 0.75rem 1rem;
//           border-radius: 6px;
//           border: none;
//           font-size: 1rem;
//         }

//         .subscribe-form input:focus {
//           outline: none;
//           box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2);
//         }

//         .subscribe-form button {
//           background: white;
//           color: var(--primary);
//           border: none;
//           padding: 0 1.5rem;
//           border-radius: 6px;
//           font-weight: 600;
//           cursor: pointer;
//           transition: var(--transition);
//         }

//         .subscribe-form button:hover {
//           background: var(--gray-light);
//         }

//         /* Loading State */
//         .loading-state {
//           text-align: center;
//           padding: 3rem 0;
//         }

//         .spinner {
//           width: 2.5rem;
//           height: 2.5rem;
//           border: 3px solid rgba(26, 54, 93, 0.2);
//           border-radius: 50%;
//           border-top-color: var(--primary);
//           animation: spin 1s linear infinite;
//           margin: 0 auto 1rem;
//         }

//         .empty-state {
//           text-align: center;
//           padding: 3rem;
//           background: var(--gray-light);
//           border-radius: 8px;
//         }

//         /* Animations */
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }

//         @keyframes fadeInUp {
//           from {
//             opacity: 0;
//             transform: translateY(20px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }

//         @keyframes spin {
//           to { transform: rotate(360deg); }
//         }

//         /* Responsive Adjustments */
//         @media (max-width: 1024px) {
//           .main-content {
//             padding: 1.5rem;
//           }

//           .hero-section {
//             padding: 4rem 1.5rem;
//           }

//           .search-form {
//             max-width: 100%;
//           }
//         }

//         @media (max-width: 768px) {
//           .filters-container {
//             display: none;
//           }

//           .mobile-filter-toggle {
//             display: flex;
//           }

//           .hero-section {
//             padding: 3rem 1rem;
//           }

//           .hero-section h1 {
//             font-size: 2rem;
//           }

//           .search-form {
//             flex-direction: column;
//           }

//           .search-form button {
//             width: 100%;
//             justify-content: center;
//             border-radius: 0 0 8px 8px;
//           }

//           .notification-banner {
//             flex-direction: column;
//             text-align: center;
//             gap: 1rem;
//           }

//           .enable-btn {
//             width: 100%;
//           }

//           .starred-cases-grid {
//             grid-template-columns: 1fr;
//           }

//           .case-main {
//             flex-direction: column;
//             gap: 1.5rem;
//           }

//           .case-info, .case-meta-info {
//             min-width: 100%;
//           }

//           .case-footer {
//             flex-direction: column;
//             gap: 1rem;
//           }

//           .details-btn {
//             width: 100%;
//           }

//           .subscribe-form {
//             flex-direction: column;
//           }

//           .subscribe-form button {
//             padding: 0.75rem;
//           }
//         }

//         @media (max-width: 480px) {
//           .main-content {
//             padding: 1rem;
//           }

//           .court-cards {
//             grid-template-columns: 1fr;
//           }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default CauseList;

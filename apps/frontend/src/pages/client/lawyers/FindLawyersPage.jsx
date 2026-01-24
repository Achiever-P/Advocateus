import { useEffect, useState } from 'react';
import { FaBriefcase, FaFilter, FaGavel, FaMapMarkerAlt, FaSearch, FaStar, FaGlobe, FaInfoCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import lawyerService from '../../../api/client/lawyerService';
import api from '../../../config/api.js';
import '../../../styles/pages/findlawyer.css';

const indianCities = [
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Kanpur',
  'Nagpur',
  'Indore',
  'Bhopal',
  'Patna',
  'Vadodara',
  'Surat',
  'Noida',
  'Gurgaon',
  'Chandigarh',
  'Coimbatore',
  'Visakhapatnam',
  'Thiruvananthapuram',
  'Kochi',
  'Mysuru',
  'Varanasi',
  'Prayagraj',
  'Ranchi',
  'Raipur',
  'Jodhpur',
  'Udaipur',
  'Amritsar',
  'Ludhiana',
  'Faridabad',
  'Ghaziabad',
  'Meerut',
  'Agra',
  'Mathura',
  'Aligarh',
  'Dehradun',
  'Shimla',
  'Manali',
  'Srinagar',
  'Jammu',
  'Guwahati',
  'Shillong',
  'Bhubaneswar',
  'Cuttack',
  'Jabalpur',
  'Gwalior',
  'Panaji',
  'Mangalore',
  'Madurai',
  'Trichy',
  'Tirunelveli',
  'Nashik',
  'Aurangabad',
  'Solapur',
  'Kolhapur',
  'Thane',
  'Rajkot',
  'Jamnagar',
  'Bhavnagar',
  'Junagadh',
  'Anand',
  'Durgapur',
  'Asansol',
  'Siliguri',
  'Howrah',
  'Dhanbad',
  'Haldwani',
  'Bareilly',
  'Moradabad',
  'Roorkee',
  'Haridwar',
  'Bilaspur',
  'Korba',
  'Satna',
  'Rewa',
  'Kota',
  'Ajmer',
  'Bikaner',
  'Alwar',
  'Tonk',
  'Barmer',
];

const FindLawyers = () => {
  const navigate = useNavigate();
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    specialization: '',
    location: '',
    experience: '',
    rating: '',
    sort: '',
  });

  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 9; // Changed from 10 to 9
  const [appliedLawyers, setAppliedLawyers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Helper function to get lawyer image URL
  const getLawyerImageUrl = (idProof) => {
    if (!idProof) return '/default-avatar.png';
    // Static files are served at /uploads, not /api/uploads
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5001';
    const cleanBaseUrl = baseUrl.replace('/api', ''); // Remove /api if present
    return `${cleanBaseUrl}/uploads/${idProof}`;
  };

  // Normalize availability display using weeklyAvailability if present
  const formatAvailability = (availability, weekly) => {
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const short = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const safeWeekly = (weekly && typeof weekly === 'object') ? weekly : null;

    if (safeWeekly) {
      const availableDays = days.map((d, idx) => {
        const dv = safeWeekly[d];
        if (!dv) return null;
        const available = typeof dv === 'boolean' ? dv : !!(dv.available);
        return available ? short[idx] : null;
      }).filter(Boolean);
      const count = availableDays.length;
      if (count === 0) return 'Not Available';
      if (count === 7) return 'Available: Every day';
      // Common weekday pattern Mon–Fri
      const isWeekdayAvailable = (day) => {
        const dv = safeWeekly[day];
        return typeof dv === 'boolean' ? dv : !!(dv && dv.available);
      };
      const isWeekdays = isWeekdayAvailable('Monday') && isWeekdayAvailable('Tuesday') && isWeekdayAvailable('Wednesday') && isWeekdayAvailable('Thursday') && isWeekdayAvailable('Friday') && !isWeekdayAvailable('Saturday') && !isWeekdayAvailable('Sunday');
      if (isWeekdays) return 'Available: Mon – Fri';
      return `Available: ${availableDays.join(', ')}`;
    }

    // Fallback to simple availability string
    if (!availability) return 'N/A';
    return String(availability);
  };

  const renderWeeklyAvailability = (weekly) => {
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    if (!weekly || typeof weekly !== 'object') return null;
    const toAmPm = (time) => {
      if (!time || typeof time !== 'string') return null;
      const t = time.trim();
      // Already AM/PM
      const ampm = t.match(/^\s*(\d{1,2}):(\d{2})\s*([AaPp][Mm])\s*$/);
      if (ampm) return `${ampm[1].padStart(2,'0')}:${ampm[2]} ${ampm[3].toUpperCase()}`;
      // 24-hour
      const hhmm = t.match(/^(\d{1,2}):(\d{2})$/);
      if (hhmm) {
        let h = parseInt(hhmm[1], 10);
        const m = hhmm[2];
        const period = h >= 12 ? 'PM' : 'AM';
        h = h % 12;
        if (h === 0) h = 12;
        return `${String(h).padStart(2, '0')}:${m} ${period}`;
      }
      return null;
    };
    return (
      <div className="weekly-availability-vertical" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {days.map(day => (
          <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 20, textAlign: 'center', fontWeight: 600 }}>{day[0]}</div>
            {(() => {
              const dv = weekly[day];
              const available = typeof dv === 'boolean' ? dv : !!(dv && dv.available);
              const startRaw = dv && typeof dv === 'object' ? dv.startTime : null;
              const endRaw = dv && typeof dv === 'object' ? dv.endTime : null;
              const start = toAmPm(startRaw) || (startRaw ? startRaw : null);
              const end = toAmPm(endRaw) || (endRaw ? endRaw : null);
              return (
                <div style={{ fontSize: 12, color: available ? '#16a34a' : '#dc2626' }}>
                  {available ? `Available ${start || 'HH:MM'} - ${end || 'HH:MM'}` : 'Not Available'}
                </div>
              );
            })()}
          </div>
        ))}
      </div>
    );
  };


  // Fetch all lawyers on mount
  useEffect(() => {
    const fetchInitialLawyers = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await lawyerService.getLawyers({}, '', 1, limit);
        const lawyerList = Array.isArray(data) ? data : data.lawyers || [];
        const total = Array.isArray(data)
          ? data.length
          : data.total || lawyerList.length;
        setLawyers(lawyerList);
        setTotalPages(Math.ceil(total / limit));
      } catch (err) {
        setError('Failed to fetch initial lawyers. Please try again.');
        setLawyers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialLawyers();
  }, []);

  // Dynamically extract all unique specialties from the fetched lawyers/firms
  const allSpecialties = Array.from(
    new Set(
      lawyers.flatMap((lawyer) =>
        Array.isArray(lawyer.specialties)
          ? lawyer.specialties.map((s) => s.trim())
          : lawyer.specialties
            ? [lawyer.specialties.trim()]
            : []
      )
    )
  );

  // Filter lawyers client-side
  const getFilteredLawyers = () => {
    let filtered = [...lawyers];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter((lawyer) => {
        // Build full name for lawyers
        const fullName = (
          (lawyer.firstName || '') +
          ' ' +
          (lawyer.lastName || '')
        )
          .trim()
          .toLowerCase();
        // Use firmName for law firms
        const firmName = (lawyer.firmName || '').toLowerCase();
        // Specialties (array or string)
        const specialties = Array.isArray(lawyer.specialties)
          ? lawyer.specialties.join(' ').toLowerCase()
          : (lawyer.specialties || '').toLowerCase();
        // Location fields (combine all possible)
        const location = [lawyer.firmAddress, lawyer.cityState, lawyer.location]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return (
          (fullName && fullName.includes(term)) ||
          (firmName && firmName.includes(term)) ||
          (specialties && specialties.includes(term)) ||
          (location && location.includes(term))
        );
      });
    }
    // Specialization filter (case-insensitive, exact match)
    if (filters.specialization) {
      const specTerm = filters.specialization.trim().toLowerCase();
      filtered = filtered.filter((lawyer) => {
        if (Array.isArray(lawyer.specialties)) {
          return lawyer.specialties.some(
            (s) => s.trim().toLowerCase() === specTerm
          );
        }
        return (lawyer.specialization || '').trim().toLowerCase() === specTerm;
      });
    }
    // Location filter (case-insensitive, partial match)
    if (filters.location) {
      const locTerm = filters.location.toLowerCase();
      filtered = filtered.filter((lawyer) => {
        const loc = [lawyer.firmAddress, lawyer.cityState, lawyer.location]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return loc.includes(locTerm);
      });
    }
    // Experience filter
    if (filters.experience) {
      filtered = filtered.filter(
        (lawyer) =>
          Number(lawyer.yearsOfExperience || lawyer.experience || 0) >=
          Number(filters.experience)
      );
    }
    // Rating filter
    if (filters.rating) {
      filtered = filtered.filter(
        (lawyer) => Number(lawyer.rating || 0) >= Number(filters.rating)
      );
    }
    return filtered;
  };

  const filteredLawyers = getFilteredLawyers();

  // Apply sorting to filtered lawyers
  let sortedLawyers = [...filteredLawyers];
  if (filters.sort === 'rating-desc') {
    sortedLawyers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (filters.sort === 'rating-asc') {
    sortedLawyers.sort((a, b) => (a.rating || 0) - (b.rating || 0));
  } else if (filters.sort === 'experience-desc') {
    sortedLawyers.sort(
      (a, b) =>
        (b.yearsOfExperience || b.experience || 0) -
        (a.yearsOfExperience || a.experience || 0)
    );
  } else if (filters.sort === 'experience-asc') {
    sortedLawyers.sort(
      (a, b) =>
        (a.yearsOfExperience || a.experience || 0) -
        (b.yearsOfExperience || b.experience || 0)
    );
  } else if (filters.sort === 'name-asc') {
    sortedLawyers.sort((a, b) => {
      const nameA =
        a.firmName || `${a.firstName || ''} ${a.lastName || ''}`.trim() || '';
      const nameB =
        b.firmName || `${b.firstName || ''} ${b.lastName || ''}`.trim() || '';
      return nameA.localeCompare(nameB);
    });
  } else if (filters.sort === 'name-desc') {
    sortedLawyers.sort((a, b) => {
      const nameA =
        a.firmName || `${a.firstName || ''} ${a.lastName || ''}`.trim() || '';
      const nameB =
        b.firmName || `${b.firstName || ''} ${b.lastName || ''}`.trim() || '';
      return nameB.localeCompare(nameA);
    });
  }

  // Calculate pagination for sorted lawyers
  const startIdx = (currentPage - 1) * limit;
  const endIdx = startIdx + limit;
  const paginatedLawyers = sortedLawyers.slice(startIdx, endIdx);

  // Update total pages when sorted results change
  useEffect(() => {
    setTotalPages(Math.ceil(sortedLawyers.length / limit));
    // Reset to page 1 if current page is beyond the new total
    if (currentPage > Math.ceil(sortedLawyers.length / limit)) {
      setCurrentPage(1);
    }
  }, [sortedLawyers.length, currentPage, limit]);

  //booking button  handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;


    if (name === 'searchTerm') {
      setSearchTerm(value);
      return;
    }

    setFilters(prev => ({ ...prev, [name]: value }));


    if (name === 'location') {
      const matches = indianCities.filter((city) =>
        city.toLowerCase().startsWith(value.toLowerCase())
      );
      setSuggestions(matches.slice(0, 5)); // show top 5 matches
    }
  };

  const selectCity = (city) => {
    setFilters((prev) => ({ ...prev, location: city }));
    setSuggestions([]); // hide dropdown
  };
  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      specialization: '',
      location: '',
      experience: '',
      rating: '',
      sort: '',
    });
    setCurrentPage(1);
  };

  const handleBookAppointment = async (lawyerId) => {
    try {
      setBookingLoading(true);
      console.log('Booking appointment for lawyer ID:', lawyerId);
      console.log('Request payload:', { lawyer: lawyerId });

      // The api instance from config/api.js automatically handles CSRF tokens and authentication
      await api.post('/v1/attorney/requests', { lawyer: lawyerId });
      setAppliedLawyers((prev) => [...prev, lawyerId]);
      setModalOpen(false);
      setSelectedLawyer(null);
      alert('Appointment request sent successfully!');
    } catch (err) {
      console.error('Booking appointment error:', err);
      if (err.response?.status === 403) {
        if (err.response.data?.message?.includes('csrf')) {
          alert('Security token error. Please refresh the page and try again.');
        } else {
          alert(
            'Access denied. Please make sure you are logged in as a client.'
          );
        }
      } else if (err.response?.status === 400) {
        alert(
          err.response.data.error ||
            'Failed to apply for appointment. Please try again.'
        );
      } else {
        alert('Failed to apply for appointment. Please try again.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const openLawyerModal = (lawyer) => {
    setSelectedLawyer(lawyer);
    setModalOpen(true);
  };

  const closeLawyerModal = () => {
    setModalOpen(false);
    setSelectedLawyer(null);
    setBookingLoading(false);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar key={i} className={i <= rating ? 'star filled' : 'star'} />
      );
    }
    return stars;
  };

  return (
    <div className="find-lawyers-container">
      <section className="find-lawyers-hero">
        <div className="find-lawyers-hero-content">
          <h1>Find the Right Lawyer for Your Case</h1>
          <p>
            Browse our network of experienced lawyers across various
            specializations
          </p>
        </div>
      </section>

      <div className="find-lawyers-header">
        <h1>Expert Legal Help</h1>
        <p>
          Connect with qualified legal professionals for your specific needs.
        </p>
      </div>
      <div className="search-filter-container">
        <div className="search-bar flex items-center gap-3 md:gap-4">
          <FaSearch className="search-icon flex-shrink-0" />
          <input
            type="text"
            name="searchTerm"
            value={searchTerm}
            onChange={handleInputChange}
            placeholder="Search by name, specialization, or location..."
            className="flex-1 min-w-0 md:min-w-[620px] lg:min-w-[820px] xl:min-w-[1000px] 2xl:min-w-[1120px] placeholder:text-gray-400"
          />

          <div className="search-actions flex items-center gap-2 md:gap-3 flex-shrink-0">
            <button
              className="filter-toggle px-3 py-2 text-sm font-medium whitespace-nowrap"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter className="inline mr-1" /> {showFilters ? 'Hide' : 'Filters'}
            </button>


            <div className="sort-by flex items-center gap-1">
              <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Sort:</label>
              <select name="sort" value={filters.sort} onChange={handleInputChange} className="text-sm px-2 py-1 border rounded">

                <option value="">Default</option>
                <option value="rating-desc">Rating: High to Low</option>
                <option value="rating-asc">Rating: Low to High</option>
                <option value="experience-desc">
                  Experience: Most to Least
                </option>
                <option value="experience-asc">
                  Experience: Least to Most
                </option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
              </select>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="filters-panel">
            <div className="filters-grid">
              <div className="filter-group">
                <label>Specialization</label>
                <select
                  name="specialization"
                  value={filters.specialization}
                  onChange={handleInputChange}
                >
                  <option value="">All Specializations</option>
                  {allSpecialties.map((spec, idx) => (
                    <option key={idx} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group" style={{ position: 'relative' }}>
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={filters.location}
                  onChange={handleInputChange}
                  placeholder="Type a city name"
                />
                {suggestions.length > 0 && (
                  <ul className="suggestions-dropdown">
                    {suggestions.map((city, index) => (
                      <li key={index} onClick={() => selectCity(city)}>
                        {city}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="filter-group">
                <label>Experience (Years)</label>
                <select
                  name="experience"
                  value={filters.experience}
                  onChange={handleInputChange}
                >
                  <option value="">Any Experience</option>
                  <option value="5">5+ Years</option>
                  <option value="10">10+ Years</option>
                  <option value="15">15+ Years</option>
                  <option value="20">20+ Years</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Rating</label>
                <select
                  name="rating"
                  value={filters.rating}
                  onChange={handleInputChange}
                >
                  <option value="">Any Rating</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.8">4.8+ Stars</option>
                </select>
              </div>
            </div>

            <div className="filter-buttons">
              <button className="btn clear-filters" onClick={resetFilters}>
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading-spinner-container">
          <div className="loading-spinner"></div>
          <div>Loading lawyers...</div>
        </div>
      ) : sortedLawyers.length === 0 && error ? (
        <div className="no-results">
          <h3 style={{ color: '#d32f2f' }}>Error: {error}</h3>
          <p>Unable to fetch lawyers. Please try again later.</p>
        </div>
      ) : sortedLawyers.length === 0 ? (
        <div className="no-results">
          <h3>No lawyers match your search criteria</h3>
          <p>Try adjusting your filters or search term</p>
        </div>
      ) : (
        <>
          <div className="lawyers-grid">
            {paginatedLawyers.map((lawyer) => {
              console.log('LAWYER DATA:', lawyer);

              return (
                <div className="lawyer-card" key={lawyer._id || lawyer.id}>
                  <div className="lawyer-image-container">
                    <div
                      className="lawyer-image"
                      style={{
                        backgroundImage: lawyer.idProof
                          ? `url(${getLawyerImageUrl(lawyer.idProof)})`
                          : 'none',
                      }}
                    ></div>
                  </div>

                  <div className="lawyer-info">
                    <h3 className="lawyer-name">
                      {lawyer.firmName
                        ? lawyer.firmName
                        : lawyer.firstName || lawyer.lastName
                          ? `${lawyer.firstName || ''} ${lawyer.lastName || ''}`.trim()
                          : 'N/A'}
                    </h3>

                    <div className="lawyer-specialization">
                      <FaGavel className="info-icon" />
                      <span>
                        {Array.isArray(lawyer.specialties) &&
                        lawyer.specialties.length > 0
                          ? lawyer.specialties.join(', ')
                          : lawyer.specialization || 'N/A'}
                      </span>
                    </div>

                    <div className="lawyer-location">
                      <FaMapMarkerAlt className="info-icon" />
                      <span>
                        {lawyer.location ||
                          lawyer.firmAddress ||
                          lawyer.cityState ||

                          lawyer.address ||
                          "N/A"}

                      </span>
                    </div>

                    <div className="lawyer-experience">
                      <FaBriefcase className="info-icon" />
                      <span>
                        {lawyer.yearsOfExperience || lawyer.experience || 'N/A'}{' '}
                        years experience
                      </span>
                    </div>

                <button className="lawyer-language-btn">
  <FaGlobe className="info-icon" />
  <span>
    {Array.isArray(lawyer.languages)
      ? lawyer.languages.join(', ')
      : (lawyer.language || 'N/A')}
  </span>
</button>



                    {lawyer.barNumber && (
                      <div className="lawyer-bar-number">
                        <span>Bar Number: {lawyer.barNumber}</span>
                      </div>
                    )}

                    {lawyer.contact_phone && (
                      <div className="lawyer-contact">
                        <span>Contact: {lawyer.contact_phone}</span>
                      </div>
                    )}

                    {lawyer.website && (
                      <div className="lawyer-website">
                        <span>
                          Website:{' '}
                          <a
                            href={lawyer.website}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {lawyer.website}
                          </a>
                        </span>
                      </div>
                    )}

                    <div className="lawyer-rating">
                      <div className="stars">
                        {renderStars(lawyer.rating || 0)}
                      </div>
                      <span className="rating-number">
                        {lawyer.rating || 'N/A'} (
                        {lawyer.reviewsCount || lawyer.reviews || 0} reviews)
                      </span>
                    </div>

                    <div className="lawyer-rate">
                      <span className="rate">

                        {lawyer.consultationFee ? `₹${lawyer.consultationFee}` : (lawyer.hourlyRate ? `₹${lawyer.hourlyRate}/hour` : "N/A")}

                      </span>
                    </div>

                    <div className="lawyer-availability">
                      <span className="availability">
                        {formatAvailability(lawyer.availability, lawyer.weeklyAvailability)}
                      </span>
                    </div>

                    <button
                      className="btn btn-primary book-btn"
                      onClick={() => openLawyerModal(lawyer)}
                      disabled={appliedLawyers.includes(
                        lawyer._id || lawyer.id
                      )}
                    >
                      {appliedLawyers.includes(lawyer._id || lawyer.id)
                        ? 'Applied'
                        : 'Book Appointment'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lawyer-pagination">
            <button
              className="pagination-button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ← Previous
            </button>
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index + 1}
                className={`pagination-button ${currentPage === index + 1 ? 'active' : ''}`}
                onClick={() => handlePageChange(index + 1)}
              >
                {index + 1}
              </button>
            ))}
            <button
              className="pagination-button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next →
            </button>
          </div>
        </>
      )}
      {/* Lawyer Details Modal */}
      {modalOpen && selectedLawyer && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={closeLawyerModal}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '40px',
              maxWidth: '800px',
              width: '90%',
              maxHeight: '95vh',
              overflowY: 'auto',
              position: 'relative',
              boxShadow: '0 15px 40px rgba(0, 0, 0, 0.3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#666',
                fontWeight: 'bold',
              }}
              onClick={closeLawyerModal}
            >
              ×
            </button>

            {/* Lawyer Image */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  backgroundImage: `url(${getLawyerImageUrl(selectedLawyer.idProof)})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  margin: '0 auto',
                  border: '4px solid #f0f0f0',
                }}
              />
            </div>

            {/* Lawyer Name */}
            <h2
              style={{
                textAlign: 'center',
                marginBottom: '8px',
                fontSize: '28px',
                fontWeight: 'bold',
                color: '#333',
              }}
            >
              {selectedLawyer.firmName
                ? selectedLawyer.firmName
                : selectedLawyer.firstName || selectedLawyer.lastName
                  ? `${selectedLawyer.firstName || ''} ${selectedLawyer.lastName || ''}`.trim()
                  : 'N/A'}
            </h2>

            {/* Specialization */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <span
                style={{
                  background: '#e3f2fd',
                  color: '#1976d2',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '500',
                }}
              >
                {Array.isArray(selectedLawyer.specialties) &&
                selectedLawyer.specialties.length > 0
                  ? selectedLawyer.specialties.join(', ')
                  : selectedLawyer.specialization || 'N/A'}
              </span>
            </div>

            {/* Rating */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ marginBottom: '8px' }}>
                {renderStars(selectedLawyer.rating || 0)}
              </div>
              <span style={{ color: '#666', fontSize: '14px' }}>
                {selectedLawyer.rating || 'N/A'} (
                {selectedLawyer.reviewsCount || selectedLawyer.reviews || 0}{' '}
                reviews)
              </span>
            </div>

            {/* Details Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '20px',
                marginBottom: '32px',
              }}
            >
              {/* Experience */}
              <div
                style={{
                  padding: '16px',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                }}
              >
                <div
                  style={{
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '4px',
                  }}
                >
                  Experience
                </div>
                <div style={{ color: '#666' }}>
                  {selectedLawyer.yearsOfExperience ||
                    selectedLawyer.experience ||
                    'N/A'}{' '}
                  years
                </div>
              </div>

              {/* Rate */}
              <div
                style={{
                  padding: '16px',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                }}
              >
                <div
                  style={{
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '4px',
                  }}
                >
                  Consultation Fee
                </div>
                <div style={{ color: '#666' }}>
                  $
                  {selectedLawyer.consultationFee ||
                    selectedLawyer.hourlyRate ||
                    'N/A'}
                  /hour
                </div>
              </div>

              {/* Location */}
              <div
                style={{
                  padding: '16px',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                }}
              >
                <div
                  style={{
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '4px',
                  }}
                >
                  Location
                </div>
                <div style={{ color: '#666' }}>
                  {selectedLawyer.firmAddress ||
                    selectedLawyer.cityState ||
                    selectedLawyer.location ||
                    'N/A'}
                </div>
              </div>

              {/* Language Spoken */}
              <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '4px' }}>Language Spoken</div>
                <div style={{ color: '#666' }}>
                  {Array.isArray(selectedLawyer.languages)
                    ? selectedLawyer.languages.join(', ')
                    : (selectedLawyer.language || 'N/A')}
                </div>
              </div>

              {/* Availability */}
              <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '4px' }}>Availability</div>
                <div style={{ color: '#666' }}>{formatAvailability(selectedLawyer.availability, selectedLawyer.weeklyAvailability)}</div>
                {renderWeeklyAvailability(selectedLawyer.weeklyAvailability)}
              </div>
            </div>

            {/* Additional Details */}
            {(selectedLawyer.barNumber ||
              selectedLawyer.contact_phone ||
              selectedLawyer.website) && (
              <div style={{ marginBottom: '32px' }}>
                <h3
                  style={{
                    marginBottom: '16px',
                    color: '#333',
                    fontSize: '18px',
                  }}
                >
                  Additional Information
                </h3>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {selectedLawyer.barNumber && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontWeight: '500', color: '#333' }}>
                        Bar Number:
                      </span>
                      <span style={{ color: '#666' }}>
                        {selectedLawyer.barNumber}
                      </span>
                    </div>
                  )}
                  {selectedLawyer.contact_phone && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontWeight: '500', color: '#333' }}>
                        Contact:
                      </span>
                      <span style={{ color: '#666' }}>
                        {selectedLawyer.contact_phone}
                      </span>
                    </div>
                  )}
                  {selectedLawyer.website && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontWeight: '500', color: '#333' }}>
                        Website:
                      </span>
                      <a
                        href={selectedLawyer.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#1976d2', textDecoration: 'none' }}
                      >
                        {selectedLawyer.website}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Book Button */}
            <div style={{ textAlign: 'center' }}>
              <button
                style={{
                  background: '#1976d2',
                  color: 'white',
                  border: 'none',
                  padding: '12px 32px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: bookingLoading ? 'not-allowed' : 'pointer',
                  opacity: bookingLoading ? 0.7 : 1,
                  transition: 'background 0.2s',
                }}
                onMouseOver={(e) =>
                  !bookingLoading && (e.target.style.background = '#1565c0')
                }
                onMouseOut={(e) =>
                  !bookingLoading && (e.target.style.background = '#1976d2')
                }
                onClick={() =>
                  handleBookAppointment(selectedLawyer._id || selectedLawyer.id)
                }
                disabled={bookingLoading}
              >
                {bookingLoading ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindLawyers;

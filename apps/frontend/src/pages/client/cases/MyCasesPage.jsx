// src/pages/MyCasesPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Calendar,
  User,
  MapPin,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  X,
  Phone,
  Mail,
  Building,
  Gavel,
  ExternalLink,
  Bell,
  Plus,
  Download,
  Eye,
  ChevronRight,
  Scale,
  DollarSign,
  Users,
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import '../../../styles/pages/MyCasesPage.css';

const API_BASE = process.env.REACT_APP_API_URL;

function normalizeCase(serverCase = {}) {
  return {
    id:
      serverCase.caseNumber ||
      serverCase._id ||
      serverCase.id ||
      `CASE-${Math.random().toString(36).slice(2, 9)}`,
    title: serverCase.title || serverCase.name || 'Untitled Case',
    status: serverCase.status || serverCase.state || 'Active',
    court: serverCase.courtName || serverCase.court || '—',
    nextHearing:
      serverCase.nextHearing ||
      serverCase.next_hearing ||
      serverCase.filingDate ||
      serverCase.filedDate ||
      null,
    lawyer: {
      name:
        serverCase.assignedToName ||
        serverCase.assignedTo ||
        (serverCase.lawyer && serverCase.lawyer.name) ||
        'Unassigned',
      phone: serverCase.lawyer?.phone || '',
      email: serverCase.lawyer?.email || '',
    },
    description: serverCase.description || serverCase.summary || '',
    priority: serverCase.priority || 'Medium',
    lastUpdate:
      serverCase.updatedAt ||
      serverCase.lastUpdate ||
      serverCase.createdAt ||
      new Date().toISOString(),
    filedDate:
      serverCase.filingDate ||
      serverCase.filedDate ||
      serverCase.createdAt ||
      null,
    plaintiffs: serverCase.plaintiffs || [],
    defendants: serverCase.defendants || [],
    caseType: serverCase.caseType || '',
    estimatedValue: serverCase.estimatedValue || '',
    documents: serverCase.documents || [],
    recentUpdates: (serverCase.recentUpdates || serverCase.history || []).map(
      (u) => ({
        date: u.date || u.createdAt || serverCase.updatedAt,
        update: u.update || u.event || u.details || u.message || '',
        type: u.type || 'update',
        urgent: u.urgent || false,
      })
    ),
  };
}

function getDemoCases() {
  return [
    {
      id: 'CIV-2025-001',
      title: 'Smith v. Johnson',
      status: 'Active',
      court: 'Supreme Court',
      nextHearing: '2025-05-15',
      lawyer: {
        name: 'Sarah Johnson',
        phone: '+1 (555) 123-4567',
        email: 'sarah.johnson@lawfirm.com',
      },
      description:
        'Civil dispute regarding property ownership and boundary lines between neighboring properties',
      priority: 'High',
      lastUpdate: '2025-07-20',
      filedDate: '2025-01-15',
      plaintiffs: ['John Smith', 'Mary Smith'],
      defendants: ['Robert Johnson', 'Johnson Real Estate LLC'],
      caseType: 'Civil Property Dispute',
      estimatedValue: '$450,000',
      documents: [
        {
          name: 'Property Deed',
          type: 'PDF',
          size: '2.1 MB',
          uploadDate: '2025-01-16',
        },
        {
          name: 'Survey Report',
          type: 'PDF',
          size: '5.3 MB',
          uploadDate: '2025-01-18',
        },
        {
          name: 'Witness Statements',
          type: 'DOCX',
          size: '1.8 MB',
          uploadDate: '2025-02-02',
        },
      ],
      recentUpdates: [
        {
          date: '2025-07-20',
          update: 'Motion for summary judgment filed',
          type: 'filing',
          urgent: true,
        },
        {
          date: '2025-07-15',
          update: 'Discovery phase completed',
          type: 'milestone',
        },
        {
          date: '2025-07-10',
          update: 'Expert witness deposition scheduled',
          type: 'schedule',
        },
      ],
    },
    // ... other demo cases remain the same ...
  ];
}

const MyCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedCase, setSelectedCase] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    async function loadCases() {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/v1/cases`, {
          method: 'GET',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          credentials: 'include',
        });

        if (!res.ok) throw new Error(`Failed to fetch cases: ${res.status}`);

        const data = await res.json();
        let list = Array.isArray(data)
          ? data
          : Array.isArray(data.cases)
            ? data.cases
            : Array.isArray(data.data)
              ? data.data
              : [];

        const normalized = list.map(normalizeCase);
        const newCaseRaw = location.state?.newCase;

        if (newCaseRaw) {
          const normalizedNew = normalizeCase(newCaseRaw);
          if (!normalized.some((c) => c.id === normalizedNew.id)) {
            normalized.unshift(normalizedNew);
          }
        }

        if (mounted) setCases(normalized);
      } catch (err) {
        console.warn('Using demo data due to error:', err.message || err);
        const demo = getDemoCases();
        const newCaseRaw = location.state?.newCase;
        if (newCaseRaw) {
          const normalizedNew = normalizeCase(newCaseRaw);
          if (!demo.some((c) => c.id === normalizedNew.id)) {
            demo.unshift(normalizedNew);
          }
        }
        if (mounted) setCases(demo);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadCases();
    return () => {
      mounted = false;
    };
  }, [location.state]);

  const openModal = (caseItem, tab = 'overview') => {
    setSelectedCase(caseItem);
    setActiveTab(tab);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCase(null);
  };

  const getStatusIcon = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'active':
        return <AlertCircle className="status-icon" />;
      case 'closed':
        return <CheckCircle className="status-icon" />;
      case 'pending':
        return <Clock className="status-icon" />;
      default:
        return <FileText className="status-icon" />;
    }
  };

  const getTimelineIcon = (type) => {
    switch (type) {
      case 'filing':
        return <FileText className="timeline-icon" />;
      case 'hearing':
        return <Gavel className="timeline-icon" />;
      case 'document':
        return <FileText className="timeline-icon" />;
      case 'meeting':
        return <Users className="timeline-icon" />;
      case 'schedule':
        return <Calendar className="timeline-icon" />;
      case 'milestone':
        return <CheckCircle className="timeline-icon" />;
      case 'resolution':
        return <Scale className="timeline-icon" />;
      case 'negotiation':
        return <Users className="timeline-icon" />;
      case 'order':
        return <Gavel className="timeline-icon" />;
      case 'administrative':
        return <Building className="timeline-icon" />;
      default:
        return <AlertCircle className="timeline-icon" />;
    }
  };

  const filteredCases = cases.filter((caseItem) => {
    const matchesSearch =
      (caseItem.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (caseItem.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (caseItem.lawyer?.name || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterStatus === 'All' || caseItem.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFileIcon = (type) => {
    switch (type?.toUpperCase()) {
      case 'PDF':
        return '📄';
      case 'DOCX':
      case 'DOC':
        return '📝';
      case 'XLSX':
      case 'XLS':
        return '📊';
      default:
        return '📄';
    }
  };

  const renderOverviewTab = () => (
    <div className="modal-tab-content">
      <div className="modal-section">
        <h3 className="modal-section-title">
          <Scale className="section-icon" />
          Case Information
        </h3>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-label">Case Type</div>
            <div className="info-value">
              {selectedCase.caseType || 'Not specified'}
            </div>
          </div>
          <div className="info-card">
            <div className="info-label">Status</div>
            <div className="info-value with-icon">
              {getStatusIcon(selectedCase.status)}
              {selectedCase.status}
            </div>
          </div>
          <div className="info-card">
            <div className="info-label">Court</div>
            <div className="info-value">{selectedCase.court}</div>
          </div>
          <div className="info-card">
            <div className="info-label">Filed Date</div>
            <div className="info-value">
              {formatDate(selectedCase.filedDate)}
            </div>
          </div>
          <div className="info-card">
            <div className="info-label">Next Hearing</div>
            <div className="info-value">
              {formatDate(selectedCase.nextHearing)}
            </div>
          </div>
          <div className="info-card">
            <div className="info-label">Estimated Value</div>
            <div className="info-value">
              {selectedCase.estimatedValue || 'Not specified'}
            </div>
          </div>
        </div>
      </div>

      <div className="modal-section">
        <h3 className="modal-section-title">
          <User className="section-icon" />
          Assigned Attorney
        </h3>
        <div className="info-card">
          <div className="info-label">Attorney</div>
          <div className="info-value">{selectedCase.lawyer.name}</div>
          <div className="contact-info">
            <div className="contact-item">
              <Phone className="contact-icon" />
              {selectedCase.lawyer.phone || 'Not specified'}
            </div>
            <div className="contact-item">
              <Mail className="contact-icon" />
              {selectedCase.lawyer.email || 'Not specified'}
            </div>
          </div>
        </div>
      </div>

      <div className="modal-section">
        <h3 className="modal-section-title">
          <Users className="section-icon" />
          Parties Involved
        </h3>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-label">Plaintiffs</div>
            <div className="info-value">
              {selectedCase.plaintiffs?.length
                ? selectedCase.plaintiffs.join(', ')
                : 'None specified'}
            </div>
          </div>
          <div className="info-card">
            <div className="info-label">Defendants</div>
            <div className="info-value">
              {selectedCase.defendants?.length
                ? selectedCase.defendants.join(', ')
                : 'None specified'}
            </div>
          </div>
        </div>
      </div>

      <div className="modal-section">
        <h3 className="modal-section-title">
          <FileText className="section-icon" />
          Case Description
        </h3>
        <div className="info-card full-width">
          <div className="description-text">
            {selectedCase.description || 'No description provided'}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTimelineTab = () => (
    <div className="modal-tab-content">
      <div className="modal-section">
        <h3 className="modal-section-title">
          <Clock className="section-icon" />
          Case Timeline
        </h3>
        <div className="timeline-container">
          {selectedCase.recentUpdates?.length > 0 ? (
            selectedCase.recentUpdates.map((update, index) => (
              <div key={index} className="timeline-item">
                <div
                  className={`timeline-icon-container ${update.urgent ? 'urgent' : ''}`}
                >
                  {getTimelineIcon(update.type)}
                </div>
                <div className="timeline-content">
                  <div
                    className={`timeline-update ${update.urgent ? 'urgent' : ''}`}
                  >
                    {update.update}
                  </div>
                  <div className="timeline-date">
                    {formatDateTime(update.date)}
                    {update.urgent && (
                      <span className="urgent-badge">URGENT</span>
                    )}
                  </div>
                </div>
                {index < selectedCase.recentUpdates.length - 1 && (
                  <div className="timeline-connector" />
                )}
              </div>
            ))
          ) : (
            <div className="empty-timeline">No timeline updates available</div>
          )}
        </div>
      </div>
    </div>
  );

  const renderDocumentsTab = () => (
    <div className="modal-tab-content">
      <div className="modal-section">
        <h3 className="modal-section-title">
          <FileText className="section-icon" />
          Case Documents
        </h3>
        {selectedCase.documents?.length > 0 ? (
          <div className="documents-grid">
            {selectedCase.documents.map((doc, index) => (
              <div key={index} className="document-item">
                <div className="document-icon">{getFileIcon(doc.type)}</div>
                <div className="document-info">
                  <div className="document-name">{doc.name || doc}</div>
                  {typeof doc === 'object' && (
                    <div className="document-meta">
                      {doc.type} • {doc.size} • Uploaded{' '}
                      {formatDate(doc.uploadDate)}
                    </div>
                  )}
                </div>
                <div className="document-actions">
                  <button className="document-action-btn" title="View document">
                    <Eye className="action-icon" />
                  </button>
                  <button
                    className="document-action-btn"
                    title="Download document"
                  >
                    <Download className="action-icon" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-documents">
            No documents available for this case
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="my-cases-container">
      {/* Header */}
      <div className="my-cases-header">
        <div className="my-cases-header-content">
          <div>
            <h1 className="my-cases-title">My Cases</h1>
            <p className="my-cases-subtitle">
              Manage and track all your legal cases
            </p>
          </div>
          <Link to="/attorney/new-case-component" className="add-case-btn">
            <Plus className="add-icon" />
            Add Case
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="my-cases-main-content">
        {/* Analytics Section */}
        {!loading && cases.length > 0 && (
          <div className="my-cases-analytics">
            <div className="analytics-card">
              <div className="analytics-number active">
                {cases.filter((c) => c.status === 'Active').length}
              </div>
              <div className="analytics-label">Active Cases</div>
            </div>
            <div className="analytics-card">
              <div className="analytics-number pending">
                {cases.filter((c) => c.status === 'Pending').length}
              </div>
              <div className="analytics-label">Pending Cases</div>
            </div>
            <div className="analytics-card">
              <div className="analytics-number closed">
                {cases.filter((c) => c.status === 'Closed').length}
              </div>
              <div className="analytics-label">Closed Cases</div>
            </div>
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="search-filter-bar">
          <div className="search-container">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search cases..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-container">
            <Filter className="filter-icon" />
            <select
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Cases Grid */}
        <div className="cases-grid">
          {loading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="loading-card">
                <div className="loading-content">
                  <div className="loading-header">
                    <div className="loading-title"></div>
                    <div className="loading-badge"></div>
                  </div>
                  <div className="loading-details">
                    <div className="loading-detail wide"></div>
                    <div className="loading-detail medium"></div>
                    <div className="loading-detail narrow"></div>
                  </div>
                </div>
              </div>
            ))
          ) : filteredCases.length === 0 ? (
            <div className="empty-state">
              <FileText className="empty-icon" />
              <h3 className="empty-title">No cases found</h3>
              <p className="empty-text">
                {searchTerm || filterStatus !== 'All'
                  ? 'Try adjusting your search or filter criteria.'
                  : "You don't have any cases yet."}
              </p>
            </div>
          ) : (
            filteredCases.map((caseItem) => (
              <div key={caseItem.id} className="case-card">
                <div className="card-content">
                  <div className="card-header">
                    <h3 className="card-title">{caseItem.title}</h3>
                    <p className="card-description">{caseItem.description}</p>
                    <span className="card-id">{caseItem.id}</span>
                  </div>

                  <div className="status-priority">
                    <span
                      className={`status-badge ${caseItem.status.toLowerCase()}`}
                    >
                      {getStatusIcon(caseItem.status)}
                      {caseItem.status}
                    </span>
                    <span
                      className={`priority-badge ${caseItem.priority.toLowerCase()}`}
                    >
                      {caseItem.priority}
                    </span>
                  </div>

                  <div className="case-details">
                    <div className="detail-item">
                      <MapPin className="detail-icon" />
                      {caseItem.court}
                    </div>
                    <div className="detail-item">
                      <User className="detail-icon" />
                      {caseItem.lawyer.name}
                    </div>
                    <div className="detail-item">
                      <Calendar className="detail-icon" />
                      Next: {formatDate(caseItem.nextHearing)}
                    </div>
                  </div>

                  <div className="card-footer">
                    <span className="updated-text">
                      Updated {formatDate(caseItem.lastUpdate)}
                    </span>
                    <button
                      className="view-details-btn"
                      onClick={() => openModal(caseItem)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Case Details Modal */}
      {isModalOpen && selectedCase && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">{selectedCase.title}</h2>
                <p className="modal-subtitle">
                  {selectedCase.id} • {selectedCase.caseType}
                </p>
              </div>
              <button onClick={closeModal} className="modal-close-btn">
                <X className="close-icon" />
              </button>
            </div>

            <div className="modal-tabs">
              <button
                className={`modal-tab ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                className={`modal-tab ${activeTab === 'timeline' ? 'active' : ''}`}
                onClick={() => setActiveTab('timeline')}
              >
                Timeline
              </button>
              <button
                className={`modal-tab ${activeTab === 'documents' ? 'active' : ''}`}
                onClick={() => setActiveTab('documents')}
              >
                Documents ({selectedCase.documents?.length || 0})
              </button>
            </div>

            <div className="modal-content">
              {activeTab === 'overview' && renderOverviewTab()}
              {activeTab === 'timeline' && renderTimelineTab()}
              {activeTab === 'documents' && renderDocumentsTab()}
            </div>

            <div className="modal-footer">
              <button onClick={closeModal} className="footer-btn secondary">
                Close
              </button>
              <button className="footer-btn primary">Edit Case</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCasesPage;

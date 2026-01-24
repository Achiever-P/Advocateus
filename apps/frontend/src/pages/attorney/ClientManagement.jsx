import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/legal/clientManagementApi';
import ClientDetails from '../../components/attorney/clients/ClientDetails';
import ClientForm from '../../components/attorney/clients/ClientForm';
import ClientList from '../../components/attorney/clients/ClientList';
import '../../styles/pages/clientmanagement.css';

const ClientManagement = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentView, setCurrentView] = useState('list');
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'active',
    type: 'individual',
    address: '',
    pan_or_aadhar: '',
    notes: '',
  });
  const [tags, setTags] = useState([]);
  const [availableTags] = useState(['VIP', 'Corporate', 'Litigation', 'New']);
  const [documents, setDocuments] = useState([]);
  const [highlightedClientId, setHighlightedClientId] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userSearchResults, setUserSearchResults] = useState([]);
  const [userSearchLoading, setUserSearchLoading] = useState(false);
  const [userSearchError, setUserSearchError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get();
        const list = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data.clients)
            ? response.data.clients
            : [];
        setClients(list);
        setFilteredClients(list);
      } catch (err) {
        setError('Failed to load clients. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredClients(clients);
      return;
    }
    const lower = searchTerm.toLowerCase();
    setFilteredClients(
      clients.filter(
        (c) =>
          c.name?.toLowerCase().includes(lower) ||
          c.email?.toLowerCase().includes(lower) ||
          c.company?.toLowerCase().includes(lower)
      )
    );
  }, [searchTerm, clients]);

  // Search users with role Client
  useEffect(() => {
    if (!showSearch || !userSearchTerm.trim()) {
      setUserSearchResults([]);
      return;
    }
    setUserSearchLoading(true);
    setUserSearchError(null);
    fetch(
      `http://localhost:5001/api/clients?search=${encodeURIComponent(userSearchTerm)}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        setUserSearchResults(Array.isArray(data) ? data : []);
      })
      .catch(() => setUserSearchError('Failed to search clients.'))
      .finally(() => setUserSearchLoading(false));
  }, [userSearchTerm, showSearch]);

  // When a user is selected from search, prefill form and go to create view
  const handleUserSelect = (user) => {
    setFormData({
      name:
        user.name ||
        [user.firstName, user.lastName].filter(Boolean).join(' ') ||
        '',
      email: user.email || '',
      phone: user.phone || '',
      company: user.company || '',
      status: 'active',
      type: 'individual',
      address: user.address || '',
      pan_or_aadhar: '',
      notes: '',
    });
    setTags([]);
    setDocuments([]);
    setShowSearch(false);
    setCurrentView('create');
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'active',
      type: 'individual',
      address: '',
      pan_or_aadhar: '',
      notes: '',
    });
    setTags([]);
    setDocuments([]);
  };

  const prepareEditForm = (client) => {
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      status: client.status || 'active',
      type: client.type || 'individual',
      address: client.address || '',
      pan_or_aadhar: client.pan_or_aadhar || '',
      notes: client.notes || '',
    });
    setTags(client.tags || []);
    setDocuments(client.documents || []);
    setSelectedClient(client);
    setCurrentView('edit');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const rawPayload = { ...formData, tags, documents };
    const payload = Object.fromEntries(
      Object.entries(rawPayload).filter(
        ([_, v]) => v !== undefined && v !== null && v !== ''
      )
    );
    try {
      if (currentView === 'create') {
        await api.create(payload);
      } else {
        await api.update(selectedClient._id, payload);
      }
      const refreshed = await api.get();
      const list = Array.isArray(refreshed.data)
        ? refreshed.data
        : Array.isArray(refreshed.data.clients)
          ? refreshed.data.clients
          : [];
      setClients(list);
      setFilteredClients(list);
      resetForm();
      setCurrentView('list');
    } catch (err) {
      let msg = 'Failed to save client.';
      if (err.response?.data?.error) msg = err.response.data.error;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    setLoading(true);
    try {
      await api.remove(id);
      const refreshed = await api.get();
      const list = Array.isArray(refreshed.data)
        ? refreshed.data
        : Array.isArray(refreshed.data.clients)
          ? refreshed.data.clients
          : [];
      setClients(list);
      setFilteredClients(list);
    } catch (err) {
      setError('Failed to delete client.');
    } finally {
      setLoading(false);
    }
  };

  const refreshClients = async () => {
    const refreshed = await api.get();
    const list = Array.isArray(refreshed.data)
      ? refreshed.data
      : Array.isArray(refreshed.data.clients)
        ? refreshed.data.clients
        : [];
    setClients(list);
    setFilteredClients(list);
  };

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setTags(client.tags || []);
    setDocuments(client.documents || []);
    setCurrentView('view');
    setHighlightedClientId(client._id); // highlight on view
  };

  const renderClientList = () => (
    <div className="main-content-area">
      <div className="list-header">
        <h1 className="page-title">Client Management</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => {
              resetForm();
              setCurrentView('create');
            }}
            className="add-client-button"
          >
            + Add Client
          </button>
          <button
            onClick={() => setShowSearch(true)}
            className="add-client-button"
          >
            Search Client
          </button>
        </div>
      </div>

      {/* Debug log for each client in the list */}
      {filteredClients.map((c) =>
        console.log('ATTORNEY CLIENT LIST:', c._id, c.name, c.email)
      )}

      {showSearch && (
        <div className="search-client-modal">
          <input
            type="text"
            placeholder="Type client name or email..."
            value={userSearchTerm}
            onChange={(e) => setUserSearchTerm(e.target.value)}
            className="search-input"
            autoFocus
          />
          {userSearchLoading && <div>Searching...</div>}
          {userSearchError && (
            <div style={{ color: 'red' }}>{userSearchError}</div>
          )}
          <ul className="search-results-list">
            {userSearchResults.map((user) => (
              <li
                key={user._id}
                className="search-result-item"
                onClick={() => handleUserSelect(user)}
                style={{ cursor: 'pointer', padding: '6px 12px' }}
              >
                {user.name ||
                  [user.firstName, user.lastName]
                    .filter(Boolean)
                    .join(' ')}{' '}
                <span style={{ color: '#888' }}>{user.email}</span>
              </li>
            ))}
            {userSearchResults.length === 0 &&
              userSearchTerm &&
              !userSearchLoading && (
                <li style={{ color: '#888', padding: '6px 12px' }}>
                  No clients found.
                </li>
              )}
          </ul>
          <button
            onClick={() => setShowSearch(false)}
            style={{ marginTop: '8px' }}
          >
            Cancel
          </button>
        </div>
      )}

      <div className="search-container">
        <input
          type="text"
          placeholder="Search by name, email or company..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <ClientList
        clients={filteredClients}
        loading={loading}
        error={error}
        onView={handleViewClient}
        onEdit={prepareEditForm}
        onDelete={handleDelete}
        highlightedClientId={highlightedClientId}
      />
    </div>
  );

  return (
    <div className="client-management-container">
      {error && (
        <div
          className="error-banner"
          style={{
            color: '#b91c1c',
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '0.5rem',
            padding: '1rem 2rem',
            marginBottom: '1.5rem',
            fontWeight: 600,
            textAlign: 'center',
            maxWidth: '600px',
            alignSelf: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          {error}
        </div>
      )}

      {currentView === 'list' && renderClientList()}

      {['create', 'edit'].includes(currentView) && (
        <ClientForm
          formData={formData}
          onChange={handleInputChange}
          onSubmit={handleSubmit}
          onCancel={() => setCurrentView('list')}
          loading={loading}
          error={error}
          isEdit={currentView === 'edit'}
          tags={tags}
          setTags={setTags}
          documents={documents}
          setDocuments={setDocuments}
          availableTags={availableTags}
        />
      )}
      {currentView === 'view' && selectedClient && (
        <ClientDetails
          client={selectedClient}
          onBack={() => setCurrentView('list')}
          onEdit={() => prepareEditForm(selectedClient)}
          tags={tags}
          setTags={setTags}
          documents={documents}
          setDocuments={setDocuments}
          availableTags={availableTags}
          refreshClients={refreshClients} //
        />
      )}
    </div>
  );
};

export default ClientManagement;

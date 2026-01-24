// --- src/pages/ClientManagement.js ---
import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/legal/clientManagementApi';
import ClientList from '../../components/admin/clients/ClientList';
import ClientForm from '../../components/admin/clients/ClientForm';
import ClientDetails from '../../components/admin/clients/ClientDetails';
import '../../styles/pages/clientmanagement.css';
// Removed these imports as they are now handled within ClientDetails
// import TagManager from '../components/clients/TagManager';
// import ConsentHistory from '../components/clients/ConsentHistory';
// import CommunicationLogs from '../components/clients/CommunicationLogs';
// import DocumentVault from '../components/clients/DocumentVault';
// import TimelineView from '../components/clients/TimelineView';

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
  const [consents] = useState([]);
  const [logs] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [timeline] = useState([]);

  const currentUser = {
    id: '64fcb6e8a0d12f1c9e6e7123',
    name: 'John Doe',
    role: 'admin',
  };

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('');
      setClients(response.data);
      setFilteredClients(response.data);
    } catch (error) {
      setError('Failed to load clients. Please try again later.');
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredClients(clients);
      return;
    }
    const filtered = clients.filter(
      (client) =>
        client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.company?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
  }, [searchTerm, clients]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const clientData = {
        ...formData,
        tags,
        documents,
        created_by: currentUser.id,
        associated_lawyers: [currentUser.id],
        case_summary: [],
        communication_log: [],
      };

      let response;
      if (currentView === 'create') {
        response = await api.create(clientData);
        setClients([...clients, response.data]);
      } else if (currentView === 'edit') {
        response = await api.update(selectedClient._id, clientData);
        setClients(
          clients.map((client) =>
            client._id === selectedClient._id ? response.data : client
          )
        );
      }
      setCurrentView('list');
      resetForm();
    } catch (error) {
      setError('Failed to save client. Please try again.');
      console.error(
        'Error saving client:',
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (clientId) => {
    console.log('Deleting client with ID:', clientId);
    if (!clientId || typeof clientId !== 'string') {
      console.error('Invalid client ID:', clientId);
      alert('Invalid client ID.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this client?')) return;

    try {
      setLoading(true);
      await api.remove(clientId);
      setClients(clients.filter((client) => client._id !== clientId));
    } catch (error) {
      setError('Failed to delete client. Please try again.');
      console.error('Error deleting client:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setDocuments(client.documents || []);
    setTags(client.tags || []);
    setCurrentView('view');
  };

  const handleAddTag = (tag) => {
    if (tag && !tags.includes(tag)) setTags([...tags, tag]);
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const renderClientList = () => (
    <div>
           {' '}
      <div className="flex items-center justify-between mb-6">
               {' '}
        <h2 className="text-2xl font-bold text-gray-800">Client Management</h2> 
             {' '}
        <button
          onClick={() => {
            resetForm();
            setCurrentView('create');
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
                    Add New Client        {' '}
        </button>
             {' '}
      </div>
           {' '}
      <ClientList
        clients={filteredClients}
        loading={loading}
        error={error}
        onView={handleViewClient}
        onEdit={prepareEditForm}
        onDelete={handleDelete}
      />
         {' '}
    </div>
  );

  const renderClientForm = () => (
    <ClientForm
      formData={formData}
      onChange={handleInputChange}
      onSubmit={handleSubmit}
      loading={loading}
      error={error}
      onCancel={() => setCurrentView('list')}
      isEdit={currentView === 'edit'}
    />
  );

  const renderClientDetails = () =>
    selectedClient && (
      <div>
             {' '}
        <ClientDetails
          client={selectedClient}
          onEdit={prepareEditForm}
          onBack={() => setCurrentView('list')}
          tags={tags}
          setTags={setTags}
          availableTags={availableTags}
          documents={documents}
          setDocuments={setDocuments} // Pass down the add/remove tag functions if ClientDetails needs to modify tags directly
          onAddTag={handleAddTag}
          onRemoveTag={handleRemoveTag}
        />
             {' '}
      </div>
    );

  const renderView = () => {
    switch (currentView) {
      case 'create':
      case 'edit':
        return renderClientForm();
      case 'view':
        return renderClientDetails();
      default:
        return renderClientList();
    }
  };

  return (
    <div className="client-management-container">
      <style jsx>{`
        .client-management-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .page-title {
          font-size: 1.875rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .add-client-btn {
          background-color: #3b82f6;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          border: none;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .add-client-btn:hover {
          background-color: #2563eb;
          transform: translateY(-1px);
        }

        .search-container {
          margin-bottom: 1.5rem;
          width: 100%;
        }

        .search-input {
          width: 100%;
          padding: 0.5rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 0.375rem;
          font-size: 1rem;
        }

        .search-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .view-container {
          background: white;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 1.5rem;
        }

        @media (max-width: 640px) {
          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .add-client-btn {
            width: 100%;
          }
        }

        /* Loading and error states */
        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255, 255, 255, 0.8);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }

        .spinner {
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-radius: 50%;
          border-top: 4px solid #3b82f6;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .error-banner {
          background-color: #fef2f2;
          color: #dc2626;
          padding: 1rem;
          border-radius: 0.375rem;
          margin-bottom: 1.5rem;
          border-left: 4px solid #dc2626;
        }
      `}</style>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}

      <div className="view-container">
        {error && <div className="error-banner">{error}</div>}

        {currentView === 'list' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">Client Management</h1>
              <button
                onClick={() => {
                  resetForm();
                  setCurrentView('create');
                }}
                className="add-client-btn"
              >
                Add New Client
              </button>
            </div>

            <div className="search-container">
              <input
                type="text"
                placeholder="Search clients by name, email or company..."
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
            />
          </div>
        )}

        {['create', 'edit'].includes(currentView) && renderClientForm()}
        {currentView === 'view' && renderClientDetails()}
      </div>
    </div>
  );
};

export default ClientManagement;

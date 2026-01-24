import React from 'react';
import '../../../styles/pages/clientmanagement.css'; // Ensure styles are loaded

const ClientList = ({ clients, loading, error, onView, onEdit, onDelete }) => {
  const safeClients = Array.isArray(clients) ? clients : [];

  if (loading) return <p className="loading-message">Loading clients...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="table-responsive">
      {safeClients.length === 0 ? (
        <div className="no-clients-message">No clients found.</div>
      ) : (
        <table className="client-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Company</th>
              <th>Status</th>
              <th>Type</th>
              <th>Tags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {safeClients.map((client) => (
              <tr key={client._id}>
                <td>{client.name}</td>
                <td>{client.email}</td>
                <td>{client.company || '-'}</td>
                <td>
                  <span className={`status-${client.status}`}>
                    {client.status}
                  </span>
                </td>
                <td>
                  {client.type?.charAt(0).toUpperCase() + client.type?.slice(1)}
                </td>
                <td>
                  {Array.isArray(client.tags) && client.tags.length > 0 ? (
                    client.tags.map((tag, idx) => (
                      <span key={idx} className="tag-chip">
                        {tag}
                      </span>
                    ))
                  ) : (
                    <em>None</em>
                  )}
                </td>
                <td>
                  <div className="action-buttons-wrapper">
                    <button
                      className="action-button view-button"
                      onClick={() => onView(client)}
                    >
                      View
                    </button>
                    <button
                      className="action-button edit-button"
                      onClick={() => onEdit(client)}
                    >
                      Edit
                    </button>
                    <button onClick={() => onDelete(client._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ClientList;

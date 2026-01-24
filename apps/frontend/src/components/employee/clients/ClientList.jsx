import React from 'react';

const ClientList = ({ clients, loading, error, onView, onEdit, onDelete }) => {
  if (loading) return <p className="loading-message">Loading clients...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="client-list-container">
      <style jsx>{`
        .client-list-container {
          overflow-x: auto;
          margin: 1.5rem 0;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .client-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          min-width: 800px;
        }

        .client-table th {
          background-color: #f8fafc;
          text-align: left;
          font-weight: 600;
          color: #334155;
          position: sticky;
          top: 0;
        }

        .client-table th,
        .client-table td {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .client-table tr:hover {
          background-color: #f8fafc;
        }

        .no-clients-message {
          text-align: center;
          padding: 2rem;
          color: #64748b;
          font-style: italic;
        }

        .loading-message {
          text-align: center;
          padding: 2rem;
          color: #64748b;
        }

        .error-message {
          text-align: center;
          padding: 2rem;
          color: #ef4444;
          font-weight: 500;
        }

        .status-active {
          color: #10b981;
          background-color: #ecfdf5;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-weight: 500;
          display: inline-block;
          min-width: 80px;
          text-align: center;
        }

        .status-inactive {
          color: #ef4444;
          background-color: #fef2f2;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-weight: 500;
          display: inline-block;
          min-width: 80px;
          text-align: center;
        }

        .status-pending {
          color: #f59e0b;
          background-color: #fffbeb;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-weight: 500;
          display: inline-block;
          min-width: 80px;
          text-align: center;
        }

        .tag-item {
          background-color: #e2e8f0;
          color: #334155;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
          font-weight: 500;
          white-space: nowrap;
        }

        .no-tag {
          color: #9ca3af;
          font-style: italic;
        }

        .view-button {
          color: #3b82f6;
          background-color: #eff6ff;
          padding: 0.375rem 0.75rem;
          border-radius: 0.25rem;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-right: 0.5rem;
        }

        .edit-button {
          color: #f59e0b;
          background-color: #fffbeb;
          padding: 0.375rem 0.75rem;
          border-radius: 0.25rem;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-right: 0.5rem;
        }

        .delete-button {
          color: #ef4444;
          background-color: #fef2f2;
          padding: 0.375rem 0.75rem;
          border-radius: 0.25rem;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .view-button:hover,
        .edit-button:hover,
        .delete-button:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .actions-cell {
          white-space: nowrap;
        }

        @media (max-width: 768px) {
          .client-list-container {
            border-radius: 0;
            box-shadow: none;
          }

          .client-table {
            display: block;
            min-width: auto;
          }

          .client-table thead {
            display: none;
          }

          .client-table tr {
            display: block;
            margin-bottom: 1rem;
            border: 1px solid #e2e8f0;
            border-radius: 0.5rem;
          }

          .client-table td {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.75rem 1rem;
            border-bottom: 1px solid #e2e8f0;
          }

          .client-table td:last-child {
            border-bottom: none;
          }

          .client-table td::before {
            content: attr(data-label);
            font-weight: 600;
            color: #64748b;
            margin-right: 1rem;
          }

          .actions-cell div {
            justify-content: flex-end;
          }

          .tag-item {
            white-space: normal;
          }
        }
      `}</style>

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
          {clients.length === 0 ? (
            <tr>
              <td colSpan="7" className="no-clients-message">
                No clients found
              </td>
            </tr>
          ) : (
            clients.map((client) => (
              <tr key={client._id}>
                <td data-label="Name" className="font-medium">
                  {client.name || '-'}
                </td>
                <td data-label="Email">{client.email || '-'}</td>
                <td data-label="Company">{client.company || '-'}</td>
                <td data-label="Status">
                  <span
                    className={`
                    ${client.status === 'active' ? 'status-active' : ''}
                    ${client.status === 'inactive' ? 'status-inactive' : ''}
                    ${client.status === 'pending' ? 'status-pending' : ''}
                  `}
                  >
                    {client.status || '-'}
                  </span>
                </td>
                <td data-label="Type">{client.type || '-'}</td>
                <td data-label="Tags" className="flex flex-wrap gap-1">
                  {client.tags && client.tags.length > 0 ? (
                    client.tags.map((tag, idx) => (
                      <span key={idx} className="tag-item">
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="no-tag">None</span>
                  )}
                </td>
                <td data-label="Actions" className="actions-cell">
                  <div className="flex-space-x-2">
                    <button
                      onClick={() => onView(client)}
                      className="view-button"
                    >
                      View
                    </button>
                    <button
                      onClick={() => onEdit(client)}
                      className="edit-button"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(client._id)}
                      className="delete-button"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClientList;

import React from 'react';

const ClientList = ({
  clients,
  loading,
  error,
  onView,
  onEdit,
  onDelete,
  highlightedClientId,
}) => {
  const safeClients = Array.isArray(clients) ? clients : [];

  // Inline styles
  const styles = {
    container: {
      width: '100%',
      overflowX: 'auto',
      borderRadius: '12px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      backgroundColor: '#fff',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '800px',
    },
    tableHeader: {
      backgroundColor: '#f8fafc',
      padding: '16px',
      textAlign: 'left',
      fontWeight: 600,
      fontSize: '0.875rem',
      color: '#475569',
      textTransform: 'uppercase',
      letterSpacing: '0.025em',
      borderBottom: '1px solid #e2e8f0',
    },
    tableCell: {
      padding: '16px',
      borderBottom: '1px solid #f1f5f9',
      verticalAlign: 'middle',
    },
    tableRow: {
      transition: 'background-color 0.2s',
    },
    tableRowHover: {
      backgroundColor: '#f8fafc',
    },
    tableRowHighlighted: {
      backgroundColor: '#e3f3ff',
      boxShadow: 'inset 0 0 0 1px #3b82f6',
    },
    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: 500,
      textTransform: 'capitalize',
    },
    statusActive: {
      backgroundColor: '#dcfce7',
      color: '#166534',
    },
    statusInactive: {
      backgroundColor: '#fee2e2',
      color: '#991b1b',
    },
    statusPending: {
      backgroundColor: '#fef3c7',
      color: '#92400e',
    },
    tagContainer: {
      display: 'flex',
      gap: '0.4rem',
      flexWrap: 'wrap',
    },
    tagChip: {
      backgroundColor: '#e0f2fe',
      color: '#0369a1',
      fontWeight: 500,
      padding: '0.25rem 0.625rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      whiteSpace: 'nowrap',
    },
    actionButtonsWrapper: {
      display: 'flex',
      gap: '0.5rem',
      flexDirection: 'row',
      flexWrap: 'nowrap',
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    actionButton: {
      padding: '0.375rem 0.75rem',
      fontSize: '0.75rem',
      fontWeight: 500,
      borderRadius: '0.375rem',
      border: '1px solid',
      cursor: 'pointer',
      transition: 'all 0.2s',
    },
    viewButton: {
      color: '#2563eb',
      borderColor: '#2563eb',
      backgroundColor: 'white',
    },
    editButton: {
      color: '#f59e0b',
      borderColor: '#f59e0b',
      backgroundColor: 'white',
    },
    deleteButton: {
      color: '#ef4444',
      borderColor: '#ef4444',
      backgroundColor: 'white',
    },
    loadingMessage: {
      padding: '2rem',
      textAlign: 'center',
      color: '#64748b',
    },
    errorMessage: {
      padding: '1rem',
      color: '#b91c1c',
      backgroundColor: '#fee2e2',
      borderRadius: '0.5rem',
      textAlign: 'center',
      margin: '1rem',
    },
    noClientsMessage: {
      padding: '2rem',
      textAlign: 'center',
      color: '#64748b',
      fontStyle: 'italic',
    },
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'active':
        return { ...styles.statusBadge, ...styles.statusActive };
      case 'inactive':
        return { ...styles.statusBadge, ...styles.statusInactive };
      case 'pending':
        return { ...styles.statusBadge, ...styles.statusPending };
      default:
        return styles.statusBadge;
    }
  };

  return (
    <div style={styles.container}>
      {loading ? (
        <p style={styles.loadingMessage}>Loading clients...</p>
      ) : error ? (
        <p style={styles.errorMessage}>{error}</p>
      ) : safeClients.length === 0 ? (
        <div style={styles.noClientsMessage}>No clients found.</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.tableHeader}>Email</th>
              <th style={styles.tableHeader}>Company</th>
              <th style={styles.tableHeader}>Status</th>
              <th style={styles.tableHeader}>Type</th>
              <th style={styles.tableHeader}>Tags</th>
              <th style={styles.tableHeader}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {safeClients.map((client) => {
              const rowStyle =
                highlightedClientId === client._id
                  ? { ...styles.tableRow, ...styles.tableRowHighlighted }
                  : styles.tableRow;

              return (
                <tr
                  key={client._id}
                  style={rowStyle}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      styles.tableRowHover.backgroundColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      highlightedClientId === client._id
                        ? styles.tableRowHighlighted.backgroundColor
                        : 'white';
                  }}
                >
                  <td style={styles.tableCell}>{client.email}</td>
                  <td style={styles.tableCell}>{client.company || '-'}</td>
                  <td style={styles.tableCell}>
                    <span style={getStatusStyle(client.status)}>
                      {client.status}
                    </span>
                  </td>
                  <td style={styles.tableCell}>
                    {client.type?.charAt(0).toUpperCase() +
                      client.type?.slice(1)}
                  </td>
                  <td style={styles.tableCell}>
                    <div style={styles.tagContainer}>
                      {Array.isArray(client.tags) && client.tags.length > 0 ? (
                        client.tags.map((tag, idx) => (
                          <span key={idx} style={styles.tagChip}>
                            {tag}
                          </span>
                        ))
                      ) : (
                        <em>None</em>
                      )}
                    </div>
                  </td>
                  <td style={styles.tableCell}>
                    <div style={styles.actionButtonsWrapper}>
                      <button
                        style={{ ...styles.actionButton, ...styles.viewButton }}
                        onClick={() => onView(client)}
                      >
                        View
                      </button>
                      <button
                        style={{ ...styles.actionButton, ...styles.editButton }}
                        onClick={() => onEdit(client)}
                      >
                        Edit
                      </button>
                      <button
                        style={{
                          ...styles.actionButton,
                          ...styles.deleteButton,
                        }}
                        onClick={() => onDelete(client._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ClientList;

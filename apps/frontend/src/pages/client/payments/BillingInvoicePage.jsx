import React, { useState, useEffect } from 'react';
import '../../styles/pages/billinginvoice.css'; // This import remains as per your request
import {
  Download,
  Eye, // Used for View Details
  DollarSign, // Used for Pay Now
  CheckCircle, // Paid status icon
  XCircle, // Unpaid status icon
  AlertCircle, // Overdue status icon
  Search,
  Filter,
  Check, // Notification success icon
  X, // Close modal icon
} from 'lucide-react';

const BillingInvoicePage = () => {
  // Sample invoice data - refined to include 'Overdue' status for better filtering demonstration
  const [invoices, setInvoices] = useState([
    {
      id: 'INV-2024-001',
      date: '2024-05-01',
      attorneyName: 'Global Solutions Inc.',
      amount: 5000.0,
      status: 'paid',
      services: [
        { description: 'Monthly Retainer', quantity: 1, price: 5000.0 },
      ],
    },
    {
      id: 'INV-2024-002',
      date: '2024-04-15',
      attorneyName: 'Dynamic Innovations',
      amount: 7000.0,
      status: 'paid',
      services: [
        { description: 'Software License', quantity: 1, price: 7000.0 },
      ],
    },
    {
      id: 'INV-2024-003',
      date: '2024-03-10',
      attorneyName: 'Startup Ventures',
      amount: 2000.0,
      status: 'unpaid',
      services: [{ description: 'Legal Advisory', quantity: 1, price: 2000.0 }],
    },
    {
      id: 'INV-2024-004',
      date: '2024-02-20',
      attorneyName: 'Creative Minds Agency',
      amount: 3500.0,
      status: 'overdue',
      services: [
        { description: 'Trademark Registration', quantity: 1, price: 3500.0 },
      ],
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Function to add a new notification
  const addNotification = (message, type = 'success') => {
    const notification = {
      id: Date.now(),
      message,
      type,
    };
    setNotifications((prev) => [...prev, notification]);
    // Automatically remove notification after 3 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
    }, 3000);
  };

  const handleDownload = (invoiceId) => {
    addNotification(`Downloading invoice ${invoiceId}`);
    // In a real app, this would trigger a PDF download or open a new window
  };

  const handleView = (invoice) => {
    setSelectedInvoice(invoice);
    setShowDetailModal(true);
  };

  const handlePay = (invoiceId) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'paid' } : inv
      )
    );
    addNotification(`Payment initiated for invoice ${invoiceId}`);
    // In a real app, this would redirect to a payment gateway
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.attorneyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Function to get the CSS class for invoice status for styling
  const getStatusClass = (status) => {
    switch (status) {
      case 'paid':
        return 'status-badge-paid';
      case 'unpaid':
        return 'status-badge-unpaid';
      case 'overdue':
        return 'status-badge-overdue';
      default:
        return 'status-badge-default';
    }
  };

  // Function to get the Lucide icon for invoice status
  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid':
        return <CheckCircle size={14} />;
      case 'unpaid':
        return <XCircle size={14} />;
      case 'overdue':
        return <AlertCircle size={14} />;
      default:
        return null;
    }
  };

  return (
    <div className="billing-page-container">
      {/* Notifications */}
      <div className="billing-notifications-container">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`billing-notification ${
              notification.type === 'error'
                ? 'billing-notification-error'
                : 'billing-notification-success'
            }`}
          >
            {notification.type === 'error' ? (
              <AlertCircle size={20} />
            ) : (
              <Check size={20} />
            )}
            <span>{notification.message}</span>
          </div>
        ))}
      </div>

      <h1>Billing & Invoice</h1>

      {/* Account Summary */}
      <div className="billing-summary-section">
        <h2>Account Summary</h2>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Total Invoices:</span>
            <span className="summary-value">{invoices.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Paid:</span>
            <span className="summary-value paid-amount">
              ₹
              {invoices
                .filter((inv) => inv.status === 'paid')
                .reduce((sum, inv) => sum + inv.amount, 0)
                .toFixed(2)}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Outstanding:</span>
            <span className="summary-value unpaid-amount">
              ₹
              {invoices
                .filter(
                  (inv) => inv.status === 'unpaid' || inv.status === 'overdue'
                )
                .reduce((sum, inv) => sum + inv.amount, 0)
                .toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Invoice History */}
      <div className="invoice-history-section">
        <h2>Invoice History</h2>

        {/* Search and Filter Bar */}
        <div className="history-filter-bar">
          <div className="history-search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by invoice ID or attorney..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="history-filter-wrapper">
            <Filter size={18} className="filter-icon" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="status-select"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div className="history-table-responsive">
          <table className="history-table">
            <thead>
              <tr className="history-table-header-row">
                <th className="history-table-header">Date</th>
                <th className="history-table-header">Invoice #</th>
                <th className="history-table-header">Attorney</th>
                <th className="history-table-header text-right">Amount</th>
                <th className="history-table-header text-center">Status</th>
                <th className="history-table-header text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="history-table-row">
                    <td className="history-table-cell">{invoice.date}</td>
                    <td className="history-table-cell font-medium">
                      {invoice.id}
                    </td>
                    <td className="history-table-cell">
                      {invoice.attorneyName}
                    </td>
                    <td className="history-table-cell text-right">
                      ₹{invoice.amount.toFixed(2)}
                    </td>
                    <td className="history-table-cell text-center">
                      <span
                        className={`status-badge ${getStatusClass(invoice.status)}`}
                      >
                        {getStatusIcon(invoice.status)}
                        <span>{invoice.status}</span>
                      </span>
                    </td>
                    <td className="history-table-cell actions-cell">
                      <button
                        className="action-button-icon view-button"
                        onClick={() => handleView(invoice)}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="action-button-icon download-button"
                        onClick={() => handleDownload(invoice.id)}
                        title="Download Invoice"
                      >
                        <Download size={16} />
                      </button>
                      {invoice.status === 'unpaid' ||
                      invoice.status === 'overdue' ? (
                        <button
                          className="action-button-icon pay-button"
                          onClick={() => handlePay(invoice.id)}
                          title="Pay Now"
                        >
                          <DollarSign size={16} />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-invoices-found">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      {showDetailModal && selectedInvoice && (
        <div className="billing-modal-overlay">
          <div className="billing-modal-content">
            <div className="billing-modal-header">
              <h2 className="billing-modal-title">
                Invoice Details: {selectedInvoice.id}
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="billing-modal-close-btn"
              >
                <X size={24} />
              </button>
            </div>

            <div className="billing-detail-grid">
              <div>
                <h3 className="billing-detail-section-title">
                  Invoice Information
                </h3>
                <div className="billing-detail-info-list">
                  <p>
                    <span className="billing-detail-label">
                      Invoice Number:
                    </span>{' '}
                    {selectedInvoice.id}
                  </p>
                  <p>
                    <span className="billing-detail-label">Attorney:</span>{' '}
                    {selectedInvoice.attorneyName}
                  </p>
                  <p>
                    <span className="billing-detail-label">Date Issued:</span>{' '}
                    {selectedInvoice.date}
                  </p>
                  <div className="billing-detail-status">
                    <span className="billing-detail-label">Status:</span>
                    <span
                      className={`status-badge ${getStatusClass(selectedInvoice.status)}`}
                    >
                      {getStatusIcon(selectedInvoice.status)}
                      <span>{selectedInvoice.status}</span>
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="billing-detail-section-title">Total Amount</h3>
                <p className="billing-detail-total-amount">
                  ₹{selectedInvoice.amount.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="billing-detail-services-section">
              <h3 className="billing-detail-section-title">
                Services Rendered
              </h3>
              <div className="billing-table-responsive">
                <table className="billing-detail-services-table">
                  <thead>
                    <tr className="billing-table-header-row">
                      <th className="billing-table-header">Description</th>
                      <th className="billing-table-header text-center">
                        Quantity
                      </th>
                      <th className="billing-table-header text-right">Price</th>
                      <th className="billing-table-header text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.services &&
                      selectedInvoice.services.map((service, index) => (
                        <tr key={index}>
                          <td className="billing-table-cell">
                            {service.description}
                          </td>
                          <td className="billing-table-cell text-center">
                            {service.quantity}
                          </td>
                          <td className="billing-table-cell text-right">
                            ₹{service.price.toFixed(2)}
                          </td>
                          <td className="billing-table-cell text-right">
                            ₹{(service.quantity * service.price).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="billing-detail-actions">
              <button
                onClick={() => handleDownload(selectedInvoice.id)}
                className="billing-action-button-secondary"
              >
                <Download size={16} />
                <span>Download PDF</span>
              </button>
              {(selectedInvoice.status === 'unpaid' ||
                selectedInvoice.status === 'overdue') && (
                <button
                  onClick={() => {
                    handlePay(selectedInvoice.id);
                    setShowDetailModal(false);
                  }}
                  className="billing-action-button-primary"
                >
                  <DollarSign size={16} />
                  <span>Pay Invoice</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingInvoicePage;

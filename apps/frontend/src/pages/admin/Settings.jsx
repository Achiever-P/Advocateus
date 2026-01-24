import React, { useState } from 'react';
import styles from '../../styles/pages/settings.module.css';

// Mock Data
const mockLawyers = [
  { id: 1, name: 'A. Smith' },
  { id: 2, name: 'B. Johnson' },
  { id: 3, name: 'C. Lee' },
];
const mockInvoices = [
  { id: 1, date: '2024-04-01', amount: 1200, status: 'Paid' },
  { id: 2, date: '2024-03-01', amount: 1200, status: 'Paid' },
  { id: 3, date: '2024-02-01', amount: 1200, status: 'Unpaid' },
];
const mockAuditLogs = [
  {
    id: 1,
    user: 'admin',
    action: 'Changed billing cycle',
    time: '2024-04-10 10:00',
  },
  {
    id: 2,
    user: 'jsmith',
    action: 'Updated 2FA policy',
    time: '2024-04-09 15:30',
  },
  {
    id: 3,
    user: 'admin',
    action: 'Added new lawyer',
    time: '2024-04-08 09:20',
  },
];

const TABS = [
  { key: 'notifications', label: 'Notifications' },
  { key: 'billing', label: 'Billing & Payments' },
  { key: 'security', label: 'Security & Data' },
];

const Settings = () => {
  // Layout: 'tabs' or 'accordion'
  const [layout, setLayout] = useState('tabs');
  const [activeTab, setActiveTab] = useState('notifications');
  const [saveStatus, setSaveStatus] = useState('idle');

  // Notification settings
  const [firmNotifications, setFirmNotifications] = useState({
    policyChange: true,
    newCase: true,
    eventReminders: false,
  });
  const [lawyerNotifications, setLawyerNotifications] = useState(
    mockLawyers.map((lawyer) => ({
      ...lawyer,
      caseUpdates: true,
      clientComm: false,
    }))
  );

  // Billing
  const [paymentMethod, setPaymentMethod] = useState({
    type: 'Credit Card',
    last4: '4242',
    expiry: '12/25',
  });
  const [billingCycle, setBillingCycle] = useState('Monthly');

  // Security & Data
  const [global2FA, setGlobal2FA] = useState(false);
  const [dataRetention, setDataRetention] = useState('1 year');
  const [securityProtocols, setSecurityProtocols] = useState(
    'All staff must use strong passwords.'
  );

  // Accordion open states
  const [openSections, setOpenSections] = useState({});
  const toggleSection = (key) =>
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));

  // Save handler
  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      await new Promise((res) => setTimeout(res, 1200));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  // Renderers
  const renderNotifications = () => (
    <div className={styles.sectionBody}>
      <h3>Firm-Wide Notifications</h3>
      <div className={styles.toggleRow}>
        <label>
          <input
            type="checkbox"
            checked={firmNotifications.policyChange}
            onChange={() =>
              setFirmNotifications((f) => ({
                ...f,
                policyChange: !f.policyChange,
              }))
            }
          />{' '}
          Policy Change Alerts
        </label>
        <label>
          <input
            type="checkbox"
            checked={firmNotifications.newCase}
            onChange={() =>
              setFirmNotifications((f) => ({ ...f, newCase: !f.newCase }))
            }
          />{' '}
          New Case Alerts
        </label>
        <label>
          <input
            type="checkbox"
            checked={firmNotifications.eventReminders}
            onChange={() =>
              setFirmNotifications((f) => ({
                ...f,
                eventReminders: !f.eventReminders,
              }))
            }
          />{' '}
          Firm Event Reminders
        </label>
      </div>
      <h3>Lawyer Notifications</h3>
      <div className={styles.lawyerList}>
        {lawyerNotifications.map((lawyer, idx) => (
          <div key={lawyer.id} className={styles.lawyerRow}>
            <span className={styles.lawyerName}>{lawyer.name}</span>
            <label>
              <input
                type="checkbox"
                checked={lawyer.caseUpdates}
                onChange={() =>
                  setLawyerNotifications((list) =>
                    list.map((l, i) =>
                      i === idx ? { ...l, caseUpdates: !l.caseUpdates } : l
                    )
                  )
                }
              />{' '}
              Case Updates
            </label>
            <label>
              <input
                type="checkbox"
                checked={lawyer.clientComm}
                onChange={() =>
                  setLawyerNotifications((list) =>
                    list.map((l, i) =>
                      i === idx ? { ...l, clientComm: !l.clientComm } : l
                    )
                  )
                }
              />{' '}
              Client Communication
            </label>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBilling = () => (
    <div className={styles.sectionBody}>
      <h3>Firm Billing Information</h3>
      <div className={styles.billingRow}>
        <label>Payment Method:</label>
        <select
          value={paymentMethod.type}
          onChange={(e) =>
            setPaymentMethod((pm) => ({ ...pm, type: e.target.value }))
          }
          aria-label="Payment Method"
        >
          <option>Credit Card</option>
          <option>ACH</option>
        </select>
        <input
          type="text"
          value={paymentMethod.last4}
          onChange={(e) =>
            setPaymentMethod((pm) => ({ ...pm, last4: e.target.value }))
          }
          maxLength={4}
          aria-label="Last 4 digits"
          placeholder="Last 4 digits"
        />
        <input
          type="text"
          value={paymentMethod.expiry}
          onChange={(e) =>
            setPaymentMethod((pm) => ({ ...pm, expiry: e.target.value }))
          }
          aria-label="Expiry"
          placeholder="MM/YY"
        />
      </div>
      <div className={styles.billingRow}>
        <label>Billing Cycle:</label>
        <select
          value={billingCycle}
          onChange={(e) => setBillingCycle(e.target.value)}
          aria-label="Billing Cycle"
        >
          <option>Monthly</option>
          <option>Quarterly</option>
          <option>Annually</option>
        </select>
      </div>
      <h4>Previous Invoices</h4>
      <div
        className={styles.invoiceList}
        tabIndex={0}
        aria-label="Previous Invoices"
      >
        {mockInvoices.map((inv) => (
          <div key={inv.id} className={styles.invoiceRow}>
            <span>{inv.date}</span>
            <span>${inv.amount}</span>
            <span
              className={inv.status === 'Paid' ? styles.paid : styles.unpaid}
            >
              {inv.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className={styles.sectionBody}>
      <h3>Audit Logs</h3>
      <div
        className={styles.auditLogTable}
        tabIndex={0}
        aria-label="Audit Logs"
      >
        <div className={styles.auditLogHeader}>
          <span>User</span>
          <span>Action</span>
          <span>Timestamp</span>
        </div>
        <div className={styles.auditLogBody}>
          {mockAuditLogs.map((log) => (
            <div key={log.id} className={styles.auditLogRow}>
              <span>{log.user}</span>
              <span>{log.action}</span>
              <span>{log.time}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.securityRow}>
        <label>
          <input
            type="checkbox"
            checked={global2FA}
            onChange={() => setGlobal2FA((v) => !v)}
          />{' '}
          Enable 2FA for all users
        </label>
      </div>
      <div className={styles.securityRow}>
        <label htmlFor="dataRetention">Data Retention Policy:</label>
        <select
          id="dataRetention"
          value={dataRetention}
          onChange={(e) => setDataRetention(e.target.value)}
        >
          <option>1 year</option>
          <option>3 years</option>
          <option>indefinite</option>
        </select>
      </div>
      <div className={styles.securityRow}>
        <label htmlFor="securityProtocols">Security Protocols:</label>
        <textarea
          id="securityProtocols"
          value={securityProtocols}
          onChange={(e) => setSecurityProtocols(e.target.value)}
          rows={3}
        />
      </div>
    </div>
  );

  // Layouts
  const renderTabs = () => (
    <div className={styles.settingsPage}>
      <div className={styles.layoutToggle}>
        <button
          className={styles.btnSecondary}
          onClick={() => setLayout('accordion')}
          aria-label="Switch to Accordion Layout"
        >
          Accordion Layout
        </button>
      </div>
      <div className={styles.tabs} role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={activeTab === tab.key ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab(tab.key)}
            role="tab"
            aria-selected={activeTab === tab.key}
            tabIndex={0}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styles.tabPanel} role="tabpanel">
        {activeTab === 'notifications' && renderNotifications()}
        {activeTab === 'billing' && renderBilling()}
        {activeTab === 'security' && renderSecurity()}
      </div>
      <div className={styles.saveRow}>
        <button
          className={styles.btnPrimary}
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving'
            ? 'Saving…'
            : saveStatus === 'saved'
              ? 'Saved!'
              : saveStatus === 'error'
                ? 'Error!'
                : 'Save Settings'}
        </button>
      </div>
    </div>
  );

  const renderAccordion = () => (
    <div className={styles.settingsPage}>
      <div className={styles.layoutToggle}>
        <button
          className={styles.btnSecondary}
          onClick={() => setLayout('tabs')}
          aria-label="Switch to Tab Layout"
        >
          Tab Layout
        </button>
      </div>
      <div className={styles.accordion}>
        <div className={styles.accordionSection}>
          <button
            className={styles.accordionHeader}
            onClick={() => toggleSection('notifications')}
            aria-expanded={!!openSections['notifications']}
            aria-controls="panel-notifications"
          >
            Notifications
          </button>
          {openSections['notifications'] && (
            <div id="panel-notifications">{renderNotifications()}</div>
          )}
        </div>
        <div className={styles.accordionSection}>
          <button
            className={styles.accordionHeader}
            onClick={() => toggleSection('billing')}
            aria-expanded={!!openSections['billing']}
            aria-controls="panel-billing"
          >
            Billing & Payments
          </button>
          {openSections['billing'] && (
            <div id="panel-billing">{renderBilling()}</div>
          )}
        </div>
        <div className={styles.accordionSection}>
          <button
            className={styles.accordionHeader}
            onClick={() => toggleSection('security')}
            aria-expanded={!!openSections['security']}
            aria-controls="panel-security"
          >
            Security & Data
          </button>
          {openSections['security'] && (
            <div id="panel-security">{renderSecurity()}</div>
          )}
        </div>
      </div>
      <div className={styles.saveRow}>
        <button
          className={styles.btnPrimary}
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving'
            ? 'Saving…'
            : saveStatus === 'saved'
              ? 'Saved!'
              : saveStatus === 'error'
                ? 'Error!'
                : 'Save Settings'}
        </button>
      </div>
    </div>
  );

  return layout === 'tabs' ? renderTabs() : renderAccordion();
};

export default Settings;

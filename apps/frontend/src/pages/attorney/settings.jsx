import React, { useState } from 'react';
import {
  Clock,
  Bell,
  CreditCard,
  Shield,
  Check,
  Eye,
  EyeOff,
  Save,
  AlertCircle,
  Calendar,
  Users,
  FileText,
  Smartphone,
  Mail,
  X,
  Plus,
  Trash2,
} from 'lucide-react';
import styles from '../../styles/pages/settingsat.module.css';

const AttorneySettings = () => {
  const [settings, setSettings] = useState({
    // Availability Settings
    officeHoursStart: '09:00',
    officeHoursEnd: '17:00',
    availableForConsultations: true,
    syncGoogleCalendar: true,
    syncOutlookCalendar: false,

    // Notification Settings
    newCaseAlerts: true,
    statusChangeAlerts: true,
    deadlineAlerts: true,
    clientMessageAlerts: true,
    caseUpdateAlerts: true,

    // Billing & Payments
    defaultPaymentMethod: 'visa-4242',
    invoicePreferences: 'client-facing',

    // Security Settings
    twoFA: false,
    showLoginHistory: false,
  });

  // Payment Methods
  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: 'visa-4242',
      type: 'Visa',
      last4: '4242',
      expiry: '12/25',
      isDefault: true,
    },
    {
      id: 'mastercard-8888',
      type: 'Mastercard',
      last4: '8888',
      expiry: '03/26',
      isDefault: false,
    },
  ]);

  // Login History (mock data)
  const loginHistory = [
    {
      id: 1,
      device: 'Chrome on Windows',
      location: 'New York, NY',
      time: '2 hours ago',
      current: true,
    },
    {
      id: 2,
      device: 'Safari on iPhone',
      location: 'New York, NY',
      time: '1 day ago',
      current: false,
    },
    {
      id: 3,
      device: 'Firefox on MacOS',
      location: 'Boston, MA',
      time: '3 days ago',
      current: false,
    },
    {
      id: 4,
      device: 'Edge on Windows',
      location: 'Chicago, IL',
      time: '1 week ago',
      current: false,
    },
  ];

  // Password change state
  const [passwordChange, setPasswordChange] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // UI States
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [showAddMethodModal, setShowAddMethodModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle', 'saving', 'saved', 'error'

  const handleToggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleInputChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handlePasswordChange = (field, value) => {
    setPasswordChange((prev) => ({ ...prev, [field]: value }));
  };

  const removePaymentMethod = (id) => {
    setPaymentMethods((prev) => prev.filter((method) => method.id !== id));
    if (settings.defaultPaymentMethod === id) {
      const remaining = paymentMethods.filter((method) => method.id !== id);
      if (remaining.length > 0) {
        handleInputChange('defaultPaymentMethod', remaining[0].id);
      }
    }
  };

  const setDefaultPaymentMethod = (id) => {
    setPaymentMethods((prev) =>
      prev.map((method) => ({
        ...method,
        isDefault: method.id === id,
      }))
    );
    handleInputChange('defaultPaymentMethod', id);
  };

  const handleSaveSettings = async () => {
    setSaveStatus('saving');

    // Simulate API call
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handlePasswordUpdate = () => {
    if (passwordChange.newPassword !== passwordChange.confirmPassword) {
      alert('New passwords do not match');
      return;
    }
    if (passwordChange.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }
    // Handle password update logic here
    alert('Password updated successfully');
    setPasswordChange({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setShowPasswordFields(false);
  };

  // Reusable components
  const ToggleOption = ({ label, checked, onChange, description }) => (
    <div className={styles.toggleOption}>
      <label className={styles.toggleLabel}>
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className={styles.visuallyHidden}
        />
        <span className={styles.toggleSwitch}>
          <span
            className={`${styles.toggleThumb} ${checked ? styles.toggleThumbActive : ''}`}
          />
        </span>
        <div className={styles.toggleContent}>
          <span className={styles.toggleText}>{label}</span>
          {description && (
            <span className={styles.toggleDescription}>{description}</span>
          )}
        </div>
      </label>
    </div>
  );

  const RadioOption = ({ label, checked, onChange, name, description }) => (
    <div className={styles.radioOption}>
      <label className={styles.radioLabel}>
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={onChange}
          className={styles.visuallyHidden}
        />
        <span className={styles.radioButton}>
          {checked && <span className={styles.radioDot}></span>}
        </span>
        <div className={styles.radioContent}>
          <span className={styles.radioText}>{label}</span>
          {description && (
            <span className={styles.radioDescription}>{description}</span>
          )}
        </div>
      </label>
    </div>
  );

  return (
    <div className={styles.settingsPage}>
      <div className={styles.settingsHeader}>
        <h1>Attorney Settings</h1>
        <p>
          Manage your availability, notifications, billing, and security
          preferences
        </p>
      </div>

      <div className={styles.settingsSections}>
        {/* Availability Section */}
        <section className={styles.settingsSection}>
          <h2>
            <Clock size={20} />
            Availability Settings
          </h2>
          <div className={styles.settingsCard}>
            <div className={styles.formGroup}>
              <label>Office Hours</label>
              <div className={styles.timeInputs}>
                <div className={styles.timeInput}>
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={settings.officeHoursStart}
                    onChange={(e) =>
                      handleInputChange('officeHoursStart', e.target.value)
                    }
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.timeInput}>
                  <label>End Time</label>
                  <input
                    type="time"
                    value={settings.officeHoursEnd}
                    onChange={(e) =>
                      handleInputChange('officeHoursEnd', e.target.value)
                    }
                    className={styles.formInput}
                  />
                </div>
              </div>
            </div>

            <ToggleOption
              label="Available for Consultations"
              checked={settings.availableForConsultations}
              onChange={() => handleToggle('availableForConsultations')}
              description="Allow clients to book consultation appointments during your office hours"
            />

            <div className={styles.divider} />

            <h3>External Calendar Sync</h3>
            <ToggleOption
              label="Sync with Google Calendar"
              checked={settings.syncGoogleCalendar}
              onChange={() => handleToggle('syncGoogleCalendar')}
              description="Automatically sync your appointments with Google Calendar"
            />
            <ToggleOption
              label="Sync with Outlook Calendar"
              checked={settings.syncOutlookCalendar}
              onChange={() => handleToggle('syncOutlookCalendar')}
              description="Automatically sync your appointments with Outlook Calendar"
            />
          </div>
        </section>

        {/* Notifications Section */}
        <section className={styles.settingsSection}>
          <h2>
            <Bell size={20} />
            Notifications
          </h2>
          <div className={styles.settingsCard}>
            <h3>Case Notifications</h3>
            <ToggleOption
              label="New case assignments"
              checked={settings.newCaseAlerts}
              onChange={() => handleToggle('newCaseAlerts')}
            />
            <ToggleOption
              label="Case status changes"
              checked={settings.statusChangeAlerts}
              onChange={() => handleToggle('statusChangeAlerts')}
            />
            <ToggleOption
              label="Deadline reminders"
              checked={settings.deadlineAlerts}
              onChange={() => handleToggle('deadlineAlerts')}
            />

            <div className={styles.divider} />

            <h3>Client Notifications</h3>
            <ToggleOption
              label="Client messages"
              checked={settings.clientMessageAlerts}
              onChange={() => handleToggle('clientMessageAlerts')}
            />
            <ToggleOption
              label="Case updates for clients"
              checked={settings.caseUpdateAlerts}
              onChange={() => handleToggle('caseUpdateAlerts')}
            />
          </div>
        </section>

        {/* Billing & Payments Section */}
        <section className={styles.settingsSection}>
          <h2>
            <CreditCard size={20} />
            Billing & Payments
          </h2>
          <div className={styles.settingsCard}>
            <div className={styles.sectionHeader}>
              <h3>Payment Methods</h3>
              <button
                className={styles.btnPrimary}
                onClick={() => setShowAddMethodModal(true)}
              >
                <Plus size={16} />
                Add Method
              </button>
            </div>

            <div className={styles.paymentMethods}>
              {paymentMethods.map((method) => (
                <div key={method.id} className={styles.paymentMethodItem}>
                  <div className={styles.paymentInfo}>
                    <CreditCard className={styles.paymentIcon} size={20} />
                    <div>
                      <p className={styles.paymentTitle}>
                        {method.type} ending in {method.last4}
                      </p>
                      <p className={styles.paymentDetails}>
                        Expires {method.expiry}
                      </p>
                    </div>
                    {method.isDefault && (
                      <span className={styles.defaultBadge}>Default</span>
                    )}
                  </div>
                  <div className={styles.paymentActions}>
                    {!method.isDefault && (
                      <button
                        onClick={() => setDefaultPaymentMethod(method.id)}
                        className={styles.btnSecondary}
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => removePaymentMethod(method.id)}
                      className={styles.btnIcon}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.divider} />

            <div className={styles.formGroup}>
              <label>Invoice Preferences</label>
              <div className={styles.radioGroup}>
                <RadioOption
                  label="Client-facing invoices"
                  checked={settings.invoicePreferences === 'client-facing'}
                  onChange={() =>
                    handleInputChange('invoicePreferences', 'client-facing')
                  }
                  name="invoicePreferences"
                  description="Invoices will be visible to clients in their portal"
                />
                <RadioOption
                  label="Internal only"
                  checked={settings.invoicePreferences === 'internal-only'}
                  onChange={() =>
                    handleInputChange('invoicePreferences', 'internal-only')
                  }
                  name="invoicePreferences"
                  description="Invoices will only be visible to firm members"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section className={styles.settingsSection}>
          <h2>
            <Shield size={20} />
            Security
          </h2>
          <div className={styles.settingsCard}>
            <ToggleOption
              label="Two-Factor Authentication (2FA)"
              checked={settings.twoFA}
              onChange={() => handleToggle('twoFA')}
              description="Add an extra layer of security to your account"
            />
            {settings.twoFA && (
              <div className={styles.securityStatus}>
                <Check className={styles.statusIcon} size={16} />
                <span>2FA is enabled and protecting your account</span>
              </div>
            )}

            <div className={styles.divider} />

            <div className={styles.sectionHeader}>
              <label>Login History</label>
              <button
                onClick={() => handleToggle('showLoginHistory')}
                className={styles.btnText}
              >
                {settings.showLoginHistory ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
                {settings.showLoginHistory ? 'Hide' : 'Show'} History
              </button>
            </div>
            {settings.showLoginHistory && (
              <div className={styles.loginHistory}>
                {loginHistory.map((login) => (
                  <div key={login.id} className={styles.loginHistoryItem}>
                    <div className={styles.loginInfo}>
                      <Smartphone className={styles.deviceIcon} size={16} />
                      <div>
                        <p className={styles.deviceName}>{login.device}</p>
                        <p className={styles.deviceDetails}>
                          {login.location} • {login.time}
                        </p>
                      </div>
                    </div>
                    <div className={styles.loginActions}>
                      {login.current ? (
                        <span className={styles.currentSessionBadge}>
                          Current Session
                        </span>
                      ) : (
                        <button className={styles.btnDangerText}>
                          End Session
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.divider} />

            <div className={styles.sectionHeader}>
              <label>Change Password</label>
              <button
                onClick={() => setShowPasswordFields(!showPasswordFields)}
                className={styles.btnText}
              >
                {showPasswordFields ? 'Cancel' : 'Change Password'}
              </button>
            </div>
            {showPasswordFields && (
              <div className={styles.passwordFields}>
                <div className={styles.formGroup}>
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={passwordChange.currentPassword}
                    onChange={(e) =>
                      handlePasswordChange('currentPassword', e.target.value)
                    }
                    className={styles.formInput}
                    placeholder="Enter current password"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>New Password</label>
                  <input
                    type="password"
                    value={passwordChange.newPassword}
                    onChange={(e) =>
                      handlePasswordChange('newPassword', e.target.value)
                    }
                    className={styles.formInput}
                    placeholder="Enter new password"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordChange.confirmPassword}
                    onChange={(e) =>
                      handlePasswordChange('confirmPassword', e.target.value)
                    }
                    className={styles.formInput}
                    placeholder="Confirm new password"
                  />
                </div>
                <button
                  onClick={handlePasswordUpdate}
                  className={styles.btnPrimary}
                >
                  Update Password
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Save Changes Button */}
      <div className={styles.settingsActions}>
        {saveStatus === 'saving' && (
          <div className={styles.saveStatus}>
            <div className={styles.spinner}></div>
            Saving...
          </div>
        )}
        {saveStatus === 'saved' && (
          <div className={styles.saveStatus}>
            <Check size={16} />
            Settings saved successfully!
          </div>
        )}
        {saveStatus === 'error' && (
          <div className={styles.saveStatus}>
            <AlertCircle size={16} />
            Error saving settings. Please try again.
          </div>
        )}
        <button
          className={styles.btnPrimary}
          onClick={handleSaveSettings}
          disabled={saveStatus === 'saving'}
        >
          <Save size={16} />
          Save Settings
        </button>
      </div>

      {/* Add Payment Method Modal */}
      {showAddMethodModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Add Payment Method</h3>
              <button
                className={styles.btnIcon}
                onClick={() => setShowAddMethodModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label>Card Type</label>
                <select className={styles.formSelect}>
                  <option value="Visa">Visa</option>
                  <option value="Mastercard">Mastercard</option>
                  <option value="American Express">American Express</option>
                  <option value="Discover">Discover</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Card Number</label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Expiry Date</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>CVV</label>
                  <input
                    type="text"
                    placeholder="123"
                    className={styles.formInput}
                  />
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                className={styles.btnSecondary}
                onClick={() => setShowAddMethodModal(false)}
              >
                Cancel
              </button>
              <button className={styles.btnPrimary}>Add Payment Method</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttorneySettings;

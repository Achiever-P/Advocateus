import React from 'react';
import '../../../styles/pages/settingsprivacy.css';

const SettingsPrivacyPage = () => {
  return (
    <div className="settings-privacy-page container">
      <h1>Settings & Privacy</h1>
      <div className="settings-card">
        <h2>Account Settings</h2>
        <div className="settings-row">
          <label>Full Name</label>
          <input type="text" value="Aditi Soni" readOnly />
        </div>
        <div className="settings-row">
          <label>Email</label>
          <input type="email" value="aditisoni291003@gmail.com" readOnly />
        </div>
      </div>
      <div className="settings-card">
        <h2>Change Password</h2>
        <form className="password-form">
          <div className="settings-row">
            <label>Current Password</label>
            <input type="password" placeholder="Current password" />
          </div>
          <div className="settings-row">
            <label>New Password</label>
            <input type="password" placeholder="New password" />
          </div>
          <div className="settings-row">
            <label>Confirm New Password</label>
            <input type="password" placeholder="Confirm new password" />
          </div>
          <button className="btn btn-primary btn-sm" type="submit">
            Update Password
          </button>
        </form>
      </div>
      <div className="settings-card">
        <h2>Privacy Preferences</h2>
        <div className="settings-row">
          <label>
            <input type="checkbox" checked readOnly />
            Receive email notifications
          </label>
        </div>
        <div className="settings-row">
          <label>
            <input type="checkbox" checked readOnly />
            Allow lawyers to view my profile
          </label>
        </div>
      </div>
    </div>
  );
};

export default SettingsPrivacyPage;

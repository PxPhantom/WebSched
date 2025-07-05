"use client"

import React from "react";
import { useNavigate } from "react-router-dom";
import Header from "./header.jsx";
import "../../css/profile.css";

function Profile() {
  const navigate = useNavigate(); // used to redirect user

  const handleSave = (field) => {
    // Handle save logic for each field
    console.log(`Saving ${field}`);
    // Optional: Add success message logic here
  };

  const handleLogout = () => {
    // Clear local storage and redirect to /logout
    localStorage.clear();
    navigate("/logout");
  };

  return (
    <div className="profile-page">
      <Header />
      <div className="profile-container">
        <div className="background-effects">
          <div className="floating-orb orb-1"></div>
          <div className="floating-orb orb-2"></div>
        </div>

        <div className="profile-content">
          <div className="profile-header">
            <h1>Profile Settings</h1>
            <p>Manage your account information and preferences</p>
          </div>

          <div className="settings-grid">
            {/* Username Section */}
            <div className="setting-card">
              <div className="setting-header">
                <h3>Username</h3>
                <p>Update your display name</p>
              </div>
              <div className="setting-content">
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Enter new username"
                    className="setting-input"
                    defaultValue="current_username"
                  />
                  <button className="save-btn" onClick={() => handleSave("username")}>
                    Save
                  </button>
                </div>
              </div>
            </div>

            {/* Email Section */}
            <div className="setting-card">
              <div className="setting-header">
                <h3>Email Address</h3>
                <p>Change your email address</p>
              </div>
              <div className="setting-content">
                <div className="input-group">
                  <input
                    type="email"
                    placeholder="Enter new email"
                    className="setting-input"
                    defaultValue="user@example.com"
                  />
                  <button className="save-btn" onClick={() => handleSave("email")}>
                    Save
                  </button>
                </div>
              </div>
            </div>

            {/* Password Section */}
            <div className="setting-card">
              <div className="setting-header">
                <h3>Password</h3>
                <p>Update your account password</p>
              </div>
              <div className="setting-content">
                <div className="password-inputs">
                  <div className="input-group">
                    <input type="password" placeholder="Current password" className="setting-input" />
                  </div>
                  <div className="input-group">
                    <input type="password" placeholder="New password" className="setting-input" />
                  </div>
                  <div className="input-group">
                    <input type="password" placeholder="Confirm new password" className="setting-input" />
                  </div>
                  <button className="save-btn full-width" onClick={() => handleSave("password")}>
                    Update Password
                  </button>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="setting-card danger-zone">
              <div className="setting-header">
                <h3>Account Actions</h3>
                <p>Manage your account session</p>
              </div>
              <div className="setting-content">
                <button className="logout-btn" onClick={handleLogout}>
                  <span className="logout-icon">🚪</span>
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Success Message */}
          <div className="success-message hidden">
            <span className="success-icon">✓</span>
            Settings saved successfully!
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;

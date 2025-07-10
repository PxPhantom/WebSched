"use client"
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./header.jsx";
import "../../css/profile.css";
import api from "../../api.js";

function Profile() {
  const navigate = useNavigate();
  const [errorMessages, setErrorMessages] = useState({ username: '', email: '' });
  const [userData, setUserData] = useState({ username: '', email: '' });
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successField, setSuccessField] = useState('');

  const checkAvailability = async (field, value) => {
    try {
      const payload = { [field]: value };
      await api.post('/api/user/check-availability/', payload);
      setErrorMessages(prev => ({ ...prev, [field]: '' }));
      return true;
    } catch (error) {
      const msg = error.response?.data?.[field] || `That ${field} is already taken.`;
      setErrorMessages(prev => ({ ...prev, [field]: msg }));
      return false;
    }
  };

  // Load user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get("/api/user/me/");
        const data = response.data;
        setUserData({ username: data.username, email: data.email });
        setFormData(prev => ({ ...prev, username: data.username, email: data.email }));
      } catch (error) {
        console.error("Error fetching user data:", error);
        localStorage.clear();
        navigate("/login");
      }
    };
    fetchUserData();
  }, [navigate]);

  useEffect(() => {
    setSuccessMessage('');
    setSuccessField('');
  }, [formData.username, formData.email]);

  const showSuccessMessage = (message, field) => {
    setSuccessMessage(message);
    setSuccessField(field);
    setTimeout(() => {
      setSuccessMessage('');
      setSuccessField('');
    }, 3000);
  };

  const handleSave = async (field) => {
    if (!field) return;

    const setLoading = {
      username: setIsSavingUsername,
      email: setIsSavingEmail,
      password: setIsUpdatingPassword
    }[field];
    setLoading(true);

    try {
      let endpoint = '';
      let requestBody = {};

      // ✅ First, check availability for username/email before trying to update
      if (field === 'username') {
        const isAvailable = await checkAvailability('username', formData.username);
        if (!isAvailable) {
          setLoading(false);
          return;
        }
        endpoint = '/api/user/update-username/';
        requestBody = { username: formData.username };

      } else if (field === 'email') {
        const isAvailable = await checkAvailability('email', formData.email);
        if (!isAvailable) {
          setLoading(false);
          return;
        }
        endpoint = '/api/user/update-email/';
        requestBody = { email: formData.email };

      } else if (field === 'password') {
        // ✅ Password does not need availability check
        if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
          alert('Please fill in all password fields');
          setLoading(false);
          return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
          alert('New passwords do not match');
          setLoading(false);
          return;
        }
        endpoint = '/api/user/change-password/';
        requestBody = {
          old_password: formData.currentPassword,
          new_password: formData.newPassword
        };
      }

      // ✅ Now send the actual update request
      const response = await api.put(endpoint, requestBody);

      if (field === 'username') {
        setUserData(prev => ({ ...prev, username: formData.username }));
        showSuccessMessage('Username updated successfully!', 'username');
      } else if (field === 'email') {
        setUserData(prev => ({ ...prev, email: formData.email }));
        showSuccessMessage('Email updated successfully!', 'email');
      } else if (field === 'password') {
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        showSuccessMessage('Password updated successfully!', 'password');
      }

    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      const err = error.response?.data?.detail || `Failed to update ${field}`;
      alert(err);
    } finally {
      setLoading(false);
    }
  };


  const handleLogout = () => {
    localStorage.clear();
    navigate("/logout");
  };

  const handleDelete = () => {
    alert("Delete Function Here Line 166");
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
                    className={`setting-input ${errorMessages.username ? 'error' : ''}`}
                    value={formData.username}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, username: e.target.value }));
                      setErrorMessages(prev => ({ ...prev, username: '' }));
                    }}

                  />
                  <button
                    className="save-btn"
                    onClick={() => handleSave("username")}
                    disabled={
                      isSavingUsername ||
                      formData.username === userData.username ||
                      !!errorMessages.username
                    }
                  >
                    {isSavingUsername ? <>Saving<span className="wait_spin"></span></> : 'Save'}
                  </button>
                </div>
                {errorMessages.username && (
                  <div className="error-text">{errorMessages.username}</div>
                )}
                {successMessage && successField === 'username' && (
                  <div className="success-toast inline">
                    <span className="success-icon">✓</span>
                    {successMessage}
                  </div>
                )}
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
                    className={`setting-input ${errorMessages.email ? 'error' : ''}`}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, email: e.target.value }));
                      setErrorMessages(prev => ({ ...prev, email: '' }));
                    }}
                  />
                  <button
                    className="save-btn"
                    onClick={() => handleSave("email")}
                    disabled={
                      isSavingEmail ||
                      formData.email === userData.email ||
                      !!errorMessages.email
                    }
                  >
                    {isSavingEmail ? <>Saving<span className="wait_spin"></span></> : 'Save'}
                  </button>
                </div>
                {errorMessages.email && (
                  <div className="error-text">{errorMessages.email}</div>
                )}
                {successMessage && successField === 'email' && (
                  <div className="success-toast inline">
                    <span className="success-icon">✓</span>
                    {successMessage}
                  </div>
                )}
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
                    <input
                      type="password"
                      placeholder="Current password"
                      className="setting-input"
                      value={formData.currentPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    />
                  </div>
                  <div className="input-group">
                    <input
                      type="password"
                      placeholder="New password"
                      className="setting-input"
                      value={formData.newPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                    />
                  </div>
                  <div className="input-group">
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="setting-input"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    />
                  </div>
                  <button
                    className="save-btn full-width"
                    onClick={() => handleSave("password")}
                    disabled={isUpdatingPassword}
                  >
                    {isUpdatingPassword ? <>Updating<span className="wait_spin"></span></> : 'Update Password'}
                  </button>
                </div>
                {successMessage && successField === 'password' && (
                  <div className="success-toast inline">
                    <span className="success-icon">✓</span>
                    {successMessage}
                  </div>
                )}
              </div>
            </div>

            {/* Account Actions */}
            <div className="setting-card danger-zone">
              <div className="setting-header">
                <h3>Account Actions</h3>
                <p>Manage your account session</p>
              </div>
              <div className="setting-content-actions">
                <button className="logout-btn" onClick={handleLogout}>
                  <span className="logout-icon">🚪</span>
                  Logout
                </button>
                <button className="delete-btn" onClick={handleDelete}>
                  <span className="delete-icon">🗑️</span>
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
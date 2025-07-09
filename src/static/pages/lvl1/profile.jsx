"use client"
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./header.jsx";
import "../../css/profile.css";

function Profile() {
  const apiUrl = import.meta.env.VITE_API_URL; //When in LocalChange to "import.meta.env.VITE_API_URL" When in Production Change to "https://kriano314.pythonanywhere.com"
  const navigate = useNavigate(); // used to redirect user
  
  // Add state for user data and form inputs
  const [userData, setUserData] = useState({
    username: '',
    email: ''
  });
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch current user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('access');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch(`${apiUrl}/api/user/me/`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUserData({
            username: data.username,
            email: data.email
          });
          setFormData(prev => ({
            ...prev,
            username: data.username,
            email: data.email
          }));
        } else if (response.status === 401) {
          // Token expired, redirect to login
          localStorage.clear();
          navigate('/login');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, [navigate]);

  // Show success message temporarily
  const showSuccessMessage = (message) => {
    setSuccessMessage(message);
    const successElement = document.querySelector('.success-message');
    if (successElement) {
      successElement.classList.remove('hidden');
      setTimeout(() => {
        successElement.classList.add('hidden');
        setSuccessMessage('');
      }, 3000);
    }
  };

  const handleSave = async (field) => {
    // Handle save logic for each field
    console.log(`Saving ${field}`);
    setIsLoading(true);

    try {
      const token = localStorage.getItem('access');
      if (!token) {
        navigate('/login');
        return;
      }

      let endpoint = '';
      let requestBody = {};

      if (field === 'username') {
        endpoint = `${apiUrl}/api/user/update-username/`;
        requestBody = { username: formData.username };
      } else if (field === 'email') {
        endpoint = `${apiUrl}/api/user/update-email/`;
        requestBody = { email: formData.email };
      } else if (field === 'password') {
        if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
          alert('Please fill in all password fields');
          setIsLoading(false);
          return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
          alert('New passwords do not match');
          setIsLoading(false);
          return;
        }
        endpoint = `${apiUrl}/api/user/change-password/`;
        requestBody = {
          old_password: formData.currentPassword,
          new_password: formData.newPassword
        };
      }

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const data = await response.json();
        
        if (field === 'username') {
          setUserData(prev => ({ ...prev, username: formData.username }));
          showSuccessMessage('Username updated successfully!');
        } else if (field === 'email') {
          setUserData(prev => ({ ...prev, email: formData.email }));
          showSuccessMessage('Email updated successfully!');
        } else if (field === 'password') {
          // Clear password fields after successful update
          setFormData(prev => ({
            ...prev,
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          }));
          showSuccessMessage('Password updated successfully!');
        }
      } else {
        const errorData = await response.json();
        alert(errorData.detail || `Failed to update ${field}`);
      }
    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      alert(`Error updating ${field}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    // Clear local storage and redirect to /logout
    localStorage.clear();
    navigate("/logout");
  };
  const handleDelete = () => {
    // Remove from this Database
    alert("Delete Function Here Line 166")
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
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  />
                  <button 
                    className="save-btn" 
                    onClick={() => handleSave("username")}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : 'Save'}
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
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  />
                  <button 
                    className="save-btn" 
                    onClick={() => handleSave("email")}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : 'Save'}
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
                    disabled={isLoading}
                  >
                    {isLoading ? 'Updating...' : 'Update Password'}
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
          {/* Success Message */}
          <div className="success-message hidden">
            <span className="success-icon">✓</span>
            {successMessage || 'Settings saved successfully!'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;

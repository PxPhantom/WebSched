"use client"
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./header.jsx";
import "../../css/profile.css";
import api from "../../api.js";

function Profile() {
  const navigate = useNavigate();
  const [errorMessages, setErrorMessages] = useState({ username: [], email: [] });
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
  const [usernameAvailable, setUsernameAvailable] = useState(false);
  const [emailAvailable, setEmailAvailable] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({ newPassword: [], confirmPassword: [] });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, loading }) {
    if (!isOpen) return null;

    const onModalClick = (e) => {
      e.stopPropagation();
    };

    return (
      <div className="confirm-modal-overlay" onClick={onCancel}>
        <div className="confirm-modal" onClick={onModalClick}>
          <h2>{title || "Confirm Action"}</h2>
          <p>{message || "Are you sure?"}</p>
          <div className="button-group">
            <button
              className="btn-cancel"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="btn-delete"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete("/api/user/delete-account/");
      alert("Your account has been deleted.");
      localStorage.clear();
      navigate("/login");
    } catch (error) {
      console.error("Error deleting account:", error);
      const errMsg = error.response?.data?.detail || "Failed to delete account.";
      alert(errMsg);
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  // Replace your validatePassword with this:
  const validatePassword = (val) => {
    const errors = [];
    if (val.length < 8) errors.push("Password must be at least 8 characters.");
    if (!/\d/.test(val)) errors.push("Password must include at least one number.");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(val)) errors.push("Password must include at least one special character.");
    return errors;
  };

  // Confirm password validation stays the same
  const validateConfirmPassword = (confirmPassword, newPassword) => {
    const errors = [];
    if (confirmPassword !== newPassword) errors.push("Passwords do not match.");
    return errors;
  };

  // Fix: check length of errorMessages array
  const isUsernameValid =
    formData.username.trim().length >= 4 &&
    formData.username !== userData.username &&
    errorMessages.username.length === 0;

  const isEmailValid =
    formData.email.trim().length > 0 &&
    formData.email !== userData.email &&
    errorMessages.email.length === 0;

  const checkAvailability = async (field, value) => {
    try {
      const payload = { [field]: value };
      await api.post('/api/user/check-availability/', payload);
      // Fix: clear errors on success
      setErrorMessages(prev => ({ ...prev, [field]: [] }));

      return true;
    } catch (error) {
      const msg = error.response?.data?.[field] || `That ${field} is already taken.`;
      setErrorMessages(prev => ({ ...prev, [field]: [msg] }));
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
        if (errorMessages.username.length > 0) {
          setLoading(false);
          return;
        }
        endpoint = '/api/user/update-username/';
        requestBody = { username: formData.username };
      } else if (field === 'email') {
        if (errorMessages.email.length > 0) {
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

  useEffect(() => {
    const value = formData.username.trim();

    if (value === userData.username || value.length < 4) {
      // Don't overwrite manual "Username is unchanged." message
      return;
    }

    const timeout = setTimeout(async () => {
      const available = await checkAvailability("username", value);
      if (!available) return;
    }, 500);

    return () => clearTimeout(timeout);
  }, [formData.username, userData.username]);

  useEffect(() => {
    const email = formData.email.trim();
    if (email === userData.email || email.length === 0) {
      setErrorMessages(prev => ({ ...prev, email: [] }));
      return;
    }

    const timeout = setTimeout(async () => {
      const available = await checkAvailability("email", email);
      if (!available) return;
    }, 500); // debounce

    return () => clearTimeout(timeout);
  }, [formData.email, userData.email]);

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
                    className={`setting-input ${formData.username.trim().length < 4 || errorMessages.username.length > 0 ? 'error' :
                      formData.username !== userData.username && usernameAvailable ? 'valid' : ''
                      }`}
                    value={formData.username}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      setFormData(prev => ({ ...prev, username: newValue }));

                      const errors = [];
                      if (newValue === userData.username) errors.push("Username is unchanged.");
                      if (newValue.trim().length < 4) errors.push("Username must be at least 4 characters.");

                      setErrorMessages(prev => ({ ...prev, username: errors }));
                      setUsernameAvailable(true); // reset availability on change
                    }}
                    onBlur={() => {
                      if (formData.username.trim() === '') {
                        // Reset to last saved username if input is empty on blur
                        setFormData(prev => ({ ...prev, username: userData.username }));
                        setErrorMessages(prev => ({ ...prev, username: [] }));
                        setUsernameAvailable(true);
                      }
                    }}
                  />
                  <button
                    className="save-btn"
                    onClick={() => handleSave("username")}
                    disabled={
                      isSavingUsername ||
                      formData.username === userData.username ||
                      errorMessages.username.length > 0 ||
                      formData.username.trim() === ""
                    }
                  >
                    {isSavingUsername ? <>Saving<span className="wait_spin"></span></> : 'Save'}
                  </button>
                </div>
                {errorMessages.username.length > 0 && (
                  <div className="error-text">
                    {errorMessages.username.map((err, i) => (
                      <div key={i}>{err}</div>
                    ))}
                  </div>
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
                    className={`setting-input ${errorMessages.email.length > 0 ? 'error' : ''} ${isEmailValid && emailAvailable ? 'valid' : ''}`}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, email: e.target.value }));
                      setErrorMessages(prev => ({ ...prev, email: [] }));
                      setEmailAvailable(true); // reset availability on change
                    }}
                    onBlur={() => {
                      if (formData.email.trim() === '') {
                        // Reset to last saved email if input is empty on blur
                        setFormData(prev => ({ ...prev, email: userData.email }));
                        setErrorMessages(prev => ({ ...prev, email: [] }));
                        setEmailAvailable(true);
                      }
                    }}
                  />
                  <button
                    className="save-btn"
                    onClick={() => handleSave("email")}
                    disabled={
                      isSavingEmail ||
                      formData.email === userData.email ||
                      errorMessages.email.length > 0 ||
                      formData.email.trim() === ""
                    }
                  >
                    {isSavingEmail ? <>Saving<span className="wait_spin"></span></> : 'Save'}
                  </button>
                </div>
                {errorMessages.email.length > 0 && (
                  <div className="error-text">
                    {errorMessages.email.map((err, i) => (
                      <div key={i}>{err}</div>
                    ))}
                  </div>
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
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, currentPassword: e.target.value }))
                      }
                    />
                  </div>
                  {/* New Password */}
                  <div className="input-group">
                    <input
                      type="password"
                      placeholder="New password"
                      className={`setting-input ${formData.newPassword.length > 0 && passwordErrors.newPassword.length === 0
                        ? "valid"
                        : passwordErrors.newPassword.length > 0
                          ? "error"
                          : ""
                        }`}
                      value={formData.newPassword}
                      onChange={(e) => {
                        const newPass = e.target.value;
                        setFormData(prev => ({ ...prev, newPassword: newPass }));
                        const newPassErrors = validatePassword(newPass);
                        setPasswordErrors(prev => ({ ...prev, newPassword: newPassErrors }));
                        const confirmPassErrors = validateConfirmPassword(formData.confirmPassword, newPass);
                        setPasswordErrors(prev => ({ ...prev, confirmPassword: confirmPassErrors }));
                      }}
                    />
                    {passwordErrors.newPassword.length > 0 && (
                      <div className="error-text">
                        {passwordErrors.newPassword.map((err, i) => (
                          <div key={i}>{err}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Confirm New Password */}
                  <div className="input-group">
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className={`setting-input ${formData.confirmPassword.length > 0 && passwordErrors.confirmPassword.length === 0
                        ? "valid"
                        : passwordErrors.confirmPassword.length > 0
                          ? "error"
                          : ""
                        }`}
                      value={formData.confirmPassword}
                      onChange={(e) => {
                        const confirmPass = e.target.value;
                        setFormData(prev => ({ ...prev, confirmPassword: confirmPass }));

                        const confirmPassErrors = validateConfirmPassword(confirmPass, formData.newPassword);
                        setPasswordErrors(prev => ({ ...prev, confirmPassword: confirmPassErrors }));
                      }}
                    />
                    {passwordErrors.confirmPassword.length > 0 && (
                      <div className="error-text">
                        {passwordErrors.confirmPassword.map((err, i) => (
                          <div key={i}>{err}</div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    className="save-btn full-width"
                    onClick={() => handleSave("password")}
                    disabled={isUpdatingPassword}
                  >
                    {isUpdatingPassword ? (
                      <>
                        Updating<span className="wait_spin"></span>
                      </>
                    ) : (
                      "Update Password"
                    )}
                  </button>
                </div>
                {successMessage && successField === "password" && (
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
                <button className="delete-btn" onClick={() => setShowDeleteModal(true)}>
                  <span className="delete-icon">🗑️</span>
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Account?"
        message="Are you sure you want to delete your account? This action cannot be undone."
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        loading={isDeleting}
      />
    </div>
  );
}

export default Profile;
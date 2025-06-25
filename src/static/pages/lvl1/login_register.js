import React, { useState } from 'react';
import '../../css/login_register.css';
import { useNavigate } from 'react-router-dom';

import gIcon from '../../font/g_icon.png';
import fbIcon from '../../font/fb_icon.png';
import mailIcon from '../../font/enve_icon.svg';
import lockIcon from '../../font/lock_icon.svg';
import eyeIcon from '../../font/eye_icon.svg';
import userIcon from '../../font/user.png';
import userPng from '../../font/user.png';

function RegisterSuccess({ onContinue }) {
    return (
        <div className="register-success-bg">
            <div className="register-success-container">
                <div className="register-success-top">
                    <div className="register-success-icon">
                        <svg width="80" height="80" viewBox="0 0 80 80">
                            <circle cx="40" cy="40" r="40" fill="#4ade80" />
                            <polyline points="25,43 38,55 58,30" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <div className="register-success-title">SUCCESS</div>
                </div>
                <div className="register-success-bottom">
                    <div className="register-success-msg">Congratulations, your account has been successfully created.</div>
                    <button className="register-success-btn" onClick={onContinue}>Continue</button>
                </div>
            </div>
        </div>
    );
}

function LoginRegister() {
    const [screen, setScreen] = useState('login');
    const [showPassword, setShowPassword] = useState(false);
    const [showRegPassword, setShowRegPassword] = useState(false);
    const [showRegConfirm, setShowRegConfirm] = useState(false);
    const navigate = useNavigate();

    // Login Form
    const Login = () => (
        <div className="auth-bg">
            <div className="auth-container login">
                <h1 className="auth-title">LOGIN</h1>
                <form
                    className="auth-form"
                    onSubmit={e => {
                        e.preventDefault();
                        // TODO: Add your login validation here
                        navigate('/'); // <-- Redirect to homepage.js
                    }}
                >
                    <label className="auth-label">Email / Username</label>
                    <div className="input-icon-group">
                        <img src={mailIcon} alt="mail" className="input-icon" />
                        <input type="email" placeholder="Enter your email or username" className="auth-input" />
                    </div>
                    <label className="auth-label">Password</label>
                    <div className="input-icon-group">
                        <img src={lockIcon} alt="lock" className="input-icon" />
                        <input type={showPassword ? 'text' : 'password'} placeholder="Enter your password" className="auth-input" />
                        <img src={eyeIcon} alt="show/hide" className="input-icon eye" onClick={() => setShowPassword(v => !v)} />
                    </div>
                    <div className="auth-row-between">
                        <label className="remember-label">
                            <input type="checkbox" /> Remember Password
                        </label>
                        <span className="auth-link right" onClick={() => setScreen('forgot')}>Forgot Password?</span>
                    </div>
                    <button type="submit" className="auth-btn main-btn">Login</button>
                </form>
                <div className="divider"><span>Or connect with</span></div>
                <div className="social-row">
                    <button className="social-btn google"><img src={gIcon} alt="Google" /> Google</button>
                    <button className="social-btn facebook"><img src={fbIcon} alt="Facebook" /> Facebook</button>
                </div>
                <div className="auth-bottom-link">
                    Don't have an account? <span className="auth-link" onClick={() => setScreen('register')}>Register</span>
                </div>
                <footer className="auth-footer">
                    <div>© 2025 WebSched. All rights reserved</div>
                    <div className="auth-footer-links">
                        <span>Privacy Policy</span>
                        <span>Terms of Service</span>
                        <span>Contact Us</span>
                    </div>
                </footer>
            </div>
        </div>
    );

    // Register Form
    const Register = () => (
        <div className="auth-bg">
            <div className="auth-container register">
                <h1 className="auth-title">REGISTER</h1>
                <div className="auth-subtitle">Based on input (***, ***)</div>
                <form className="auth-form" onSubmit={e => { e.preventDefault(); setScreen('success'); }}>
                    <div className="auth-row">
                        <div className="input-icon-group">
                            <img src={userIcon} alt="user" className="input-icon" />
                            <input type="text" placeholder="Enter your full name" className="auth-input" />
                        </div>
                        <div className="input-icon-group">
                            <img src={lockIcon} alt="lock" className="input-icon" />
                            <input type={showRegPassword ? 'text' : 'password'} placeholder="Enter your password" className="auth-input" />
                            <img src={eyeIcon} alt="show/hide" className="input-icon eye" onClick={() => setShowRegPassword(v => !v)} />
                        </div>
                    </div>
                    <div className="auth-row">
                        <div className="input-icon-group">
                            <img src={mailIcon} alt="mail" className="input-icon" />
                            <input type="email" placeholder="Enter your email" className="auth-input" />
                        </div>
                        <div className="input-icon-group">
                            <img src={lockIcon} alt="lock" className="input-icon" />
                            <input type={showRegConfirm ? 'text' : 'password'} placeholder="Confirm you" className="auth-input" />
                            <img src={eyeIcon} alt="show/hide" className="input-icon eye" onClick={() => setShowRegConfirm(v => !v)} />
                        </div>
                    </div>
                    <label className="auth-label">Role</label>
                    <select className="auth-input">
                        <option value="">Select your role</option>
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                    </select>
                    <div className="auth-checkbox-row">
                        <input type="checkbox" id="terms" />
                        <label htmlFor="terms">I agree to the Terms and Conditions and Privacy Policy</label>
                    </div>
                    <button type="submit" className="auth-btn main-btn">Register</button>
                </form>
                <div className="auth-bottom-link">
                    Already have an account? <span className="auth-link" onClick={() => setScreen('login')}>Login</span>
                </div>
                <footer className="auth-footer">
                    <div>© 2025 WebSched. All rights reserved</div>
                    <div className="auth-footer-links">
                        <span>Privacy Policy</span>
                        <span>Terms of Service</span>
                        <span>Contact Us</span>
                    </div>
                </footer>
            </div>
        </div>
    );

    // Forgot Password Form
    const ForgotPassword = () => (
        <div className="auth-bg">
            <div className="auth-container forgot">
                <h1 className="auth-title">FORGOT PASSWORD</h1>
                <div className="auth-subtitle">Enter your Email Address</div>
                <form className="auth-form" onSubmit={e => { e.preventDefault(); setScreen('setnew'); }}>
                    <input type="email" placeholder="Enter your email address" className="auth-input" />
                    <button type="submit" className="auth-btn main-btn">Continue</button>
                </form>
            </div>
        </div>
    );

    // Set New Password Form
    const SetNewPassword = () => (
        <div className="auth-bg">
            <div className="auth-container forgot">
                <h1 className="auth-title">New Password</h1>
                <div className="auth-subtitle" style={{ color: '#3fffd6' }}>
                    Please create a new password that you don't use on any other site.
                </div>
                <form className="auth-form" onSubmit={e => { e.preventDefault(); setScreen('pwdsuccess'); }}>
                    <input type="password" placeholder="Create new password" className="auth-input" />
                    <input type="password" placeholder="Confirm new password" className="auth-input" />
                    <button type="submit" className="auth-btn main-btn">Change</button>
                </form>
            </div>
        </div>
    );

    // Password Changed Success Screen
    const PasswordChanged = ({ onBackToLogin }) => (
        <div style={{
            minHeight: '100vh',
            width: '100vw',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#fff'
        }}>
            <div style={{
                background: '#fff',
                borderRadius: '18px',
                boxShadow: '0 4px 32px rgba(0,0,0,0.08)',
                padding: '36px 32px 28px 32px',
                minWidth: '320px',
                maxWidth: '400px',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}>
                <div style={{ marginBottom: 18 }}>
                    <svg width="70" height="70" viewBox="0 0 70 70">
                        <circle cx="35" cy="35" r="32" fill="#22c55e" />
                        <polyline points="22,38 32,48 50,28" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <h2 style={{ color: '#222', fontWeight: 700, marginBottom: 6 }}>Password Changed!</h2>
                <div style={{ color: '#888', fontSize: '1rem', marginBottom: 28, textAlign: 'center' }}>
                    Your password has been changed successfully.
                </div>
                <button
                    style={{
                        width: '100%',
                        padding: '14px 0',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#23272f',
                        color: '#fff',
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                    onClick={onBackToLogin}
                >
                    Back to Login
                </button>
            </div>
        </div>
    );

    if (screen === 'success') {
        return <RegisterSuccess onContinue={() => setScreen('login')} />;
    }
    if (screen === 'pwdsuccess') {
        return <PasswordChanged onBackToLogin={() => setScreen('login')} />;
    }
    if (screen === 'forgot') {
        return <ForgotPassword />;
    }
    if (screen === 'setnew') {
        return <SetNewPassword />;
    }
    return screen === 'login' ? <Login /> : <Register />;
}

export default LoginRegister;

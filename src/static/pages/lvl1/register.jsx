"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../../api"

import mailIcon from "../../font/enve_icon.svg"
import lockIcon from "../../font/lock_icon.svg"
import eyeIcon from "../../font/eye_icon.svg"
import userIcon from "../../font/user.png"
import "../../css/login_register.css"
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../../constant"

export default function Register() {
    const navigate = useNavigate()
    const [showRegPassword, setShowRegPassword] = useState(false)
    const [showRegConfirm, setShowRegConfirm] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    const [passwordValidations, setPasswordValidations] = useState({
        length: false,
        number: false,
        specialChar: false,
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (username.length < 4) {
            alert("Username must be at least 4 characters long.");
            return;
        }

        if (!passwordValidations.length || !passwordValidations.number || !passwordValidations.specialChar) {
            alert("Password must meet all strength requirements.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        try {
            const res = await api.post("/api/user/register/", {
                username,
                email,
                password,
            });

            setShowSuccess(true);
        } catch (error) {
            console.error("Registration error:", error);
            alert("Registration failed. Please try again.");
        }
    };

    if (showSuccess) {
        return <RegisterSuccess onContinue={() => navigate("/login")} />
    }

    return (
        <div className="auth-bg">
            <div className="auth-container register">
                <h1 className="auth-title">REGISTER</h1>
                <div className="auth-subtitle">Create your WebSched account</div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-row">
                        <div className="input-icon-group">
                            <img src={userIcon} alt="user" className="input-icon" />
                            <input
                                type="text"
                                placeholder="Enter your username"
                                className="auth-input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="input-icon-group">
                            <img src={mailIcon} alt="mail" className="input-icon" />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="auth-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="auth-row">
                        <div className="input-icon-group">
                            <img src={lockIcon} alt="lock" className="input-icon" />
                            <input
                                type={showRegPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                className="auth-input"
                                value={password}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setPassword(val);
                                    setPasswordValidations({
                                        length: val.length >= 8,
                                        number: /\d/.test(val),
                                        specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(val),
                                    });
                                }}
                                required
                            />
                            <img
                                src={eyeIcon}
                                alt="show/hide"
                                className="input-icon eye"
                                onClick={() => setShowRegPassword((v) => !v)}
                            />
                        </div>

                        <div className="input-icon-group">
                            <img src={lockIcon} alt="lock" className="input-icon" />
                            <input
                                type={showRegConfirm ? "text" : "password"}
                                placeholder="Confirm password"
                                className="auth-input"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                            <img
                                src={eyeIcon}
                                alt="show/hide"
                                className="input-icon eye"
                                onClick={() => setShowRegConfirm((v) => !v)}
                            />
                        </div>
                    </div>

                    {/* ✅ Password validation feedback */}
                    <div className="setting-content">
                        <div style={{ color: passwordValidations.length ? "green" : "red" }}>
                            {passwordValidations.length ? "✅" : "❌"} At least 8 characters
                        </div>
                        <div style={{ color: passwordValidations.number ? "green" : "red" }}>
                            {passwordValidations.number ? "✅" : "❌"} Contains a number
                        </div>
                        <div style={{ color: passwordValidations.specialChar ? "green" : "red" }}>
                            {passwordValidations.specialChar ? "✅" : "❌"} Contains a special character
                        </div>
                    </div>

                    <div className="auth-checkbox-row">
                        <input type="checkbox" id="terms" required />
                        <label htmlFor="terms">
                            I agree to the Terms and Conditions and Privacy Policy
                        </label>
                    </div>

                    <button type="submit" className="auth-btn main-btn">
                        Create Account
                    </button>
                </form>

                <div className="auth-bottom-link">
                    Already have an account?{" "}
                    <span className="auth-link" onClick={() => navigate("/login")}>
                        Login
                    </span>
                </div>

                <footer className="auth-footer">
                    <div>© 2025 WebSched.</div>
                    <div className="auth-footer-links">
                        <span>Privacy Policy</span>
                        <span>Terms of Service</span>
                        <span>Contact Us</span>
                    </div>
                </footer>
            </div>
        </div>
    )
}

function RegisterSuccess({ onContinue }) {
    return (
        <div className="register-success-bg">
            <div className="register-success-container">
                <div className="register-success-top">
                    <div className="register-success-icon">
                        <svg width="80" height="80" viewBox="0 0 80 80">
                            <defs>
                                <linearGradient id="checkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#a855f7" />
                                    <stop offset="100%" stopColor="#3b82f6" />
                                </linearGradient>
                            </defs>
                            <circle cx="40" cy="40" r="40" fill="#fff" />
                            <polyline
                                points="25,43 38,55 58,30"
                                fill="none"
                                stroke="url(#checkGradient)"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                    <div className="register-success-title">SUCCESS</div>
                </div>
                <div className="register-success-bottom">
                    <div className="register-success-msg">
                        Congratulations, your account has been successfully created.
                    </div>
                    <button className="register-success-btn" onClick={onContinue}>
                        Continue
                    </button>
                </div>
            </div>
        </div>
    )
}

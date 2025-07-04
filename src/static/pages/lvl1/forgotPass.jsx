// File: components/ForgotPassword.jsx
"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import "../../css/login_register.css"

export default function ForgotPassword() {
    const [step, setStep] = useState("request")
    const navigate = useNavigate()

    const handleRequest = (e) => {
        e.preventDefault()
        setStep("setnew")
    }

    const handleReset = (e) => {
        e.preventDefault()
        setStep("success")
    }

    if (step === "success") {
        return <PasswordChanged onBackToLogin={() => navigate("/login")} />
    }

    if (step === "setnew") {
        return (
            <div className="auth-bg">
                <div className="auth-container forgot">
                    <h1 className="auth-title">New Password</h1>
                    <div className="auth-subtitle">Please create a new password that you don’t use on any other site.</div>
                    <form className="auth-form" onSubmit={handleReset}>
                        <input type="password" placeholder="Create new password" className="auth-input" />
                        <input type="password" placeholder="Confirm new password" className="auth-input" />
                        <button type="submit" className="auth-btn main-btn">Change Password</button>
                    </form>
                </div>
            </div>
        )
    }

    return (
        <div className="auth-bg">
            <div className="auth-container forgot">
                <h1 className="auth-title">FORGOT PASSWORD</h1>
                <div className="auth-subtitle">Enter your Email Address</div>
                <form className="auth-form" onSubmit={handleRequest}>
                    <input type="email" placeholder="Enter your email address" className="auth-input" />
                    <button type="submit" className="auth-btn main-btn">Continue</button>
                </form>
                <div className="auth-bottom-link">
                    Remember your password?{" "}
                    <span className="auth-link" onClick={() => navigate("/login")}>Back to Login</span>
                </div>
            </div>
        </div>
    )
}

function PasswordChanged({ onBackToLogin }) {
    return (
        <div className="register-success-bg">
            <div className="register-success-container">
                <div className="register-success-top" style={{ background: "linear-gradient(135deg, #a855f7, #3b82f6)" }}>
                    <div className="register-success-icon">
                        <svg width="70" height="70" viewBox="0 0 70 70">
                            <circle cx="35" cy="35" r="32" fill="#fff" />
                            <polyline
                                points="22,38 32,48 50,28"
                                fill="none"
                                stroke="#a855f7"
                                strokeWidth="5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                    <div className="register-success-title">PASSWORD CHANGED!</div>
                </div>
                <div className="register-success-bottom">
                    <div className="register-success-msg">Your password has been changed successfully.</div>
                    <button className="register-success-btn" onClick={onBackToLogin}>
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    )
}

"use client"

import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import api from "../../api"
import "../../css/login_register.css"

export default function ForgotPassword() {
    const [step, setStep] = useState("request") // 'request', 'setnew', 'success'
    const [email, setEmail] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState("")
    const navigate = useNavigate()
    const query = new URLSearchParams(window.location.search)
    const uid = query.get("uid")
    const token = query.get("token")

    function getInboxLink(email) {
        if (!email) return "#"
        const domain = email.split("@")[1]?.toLowerCase()
        if (domain === "gmail.com") return "https://mail.google.com/"
        if (domain === "yahoo.com") return "https://mail.yahoo.com/"
        if (domain === "outlook.com" || domain === "hotmail.com" || domain === "live.com") return "https://outlook.live.com/"
        return `mailto:${email}`
    }

    // 1️⃣ - Step 1: Send email request
    const handleRequest = async (e) => {
        e.preventDefault()
        try {
            await api.post("/api/user/request-password-reset/", { email })
            setStep("sent")
        } catch (err) {
            setError("Failed to request password reset.")
            console.error(err)
        }
    }

    // 2️⃣ - Step 2: Submit new password using token
    const handleReset = async (e) => {
        e.preventDefault()
        setError("")

        if (newPassword !== confirmPassword) {
            return setError("Passwords do not match.")
        }

        try {
            await api.post("/api/user/reset-password/", {
                uid,
                token,
                new_password: newPassword,
            })
            setStep("success")
        } catch (err) {
            console.error("Reset failed:", err)
            setError("Failed to reset password. Your link may have expired.")
        }
    }

    // 3️⃣ - Step 3: Show success screen
    if (step === "success") {
        return <PasswordChanged onBackToLogin={() => navigate("/login")} />
    }

    // 2️⃣ Reset password form (with token)
    if (step === "setnew" || (uid && token)) {
        return (
            <div className="auth-bg">
                <div className="auth-container forgot">
                    <h1 className="auth-title">New Password</h1>
                    <div className="auth-subtitle">Create a new password for your account.</div>
                    {error && <div className="error-popup">{error}</div>}
                    <form className="auth-form" onSubmit={handleReset}>
                        <input
                            type="password"
                            placeholder="Create new password"
                            className="auth-input"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Confirm new password"
                            className="auth-input"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                        <button type="submit" className="auth-btn main-btn">Change Password</button>
                    </form>
                </div>
            </div>
        )
    }
    if (step === "sent") {
        return (
            <div className="auth-bg">
                <div className="auth-container forgot">
                    <h1 className="auth-title">Check your inbox</h1>
                    <div className="auth-subtitle">
                        <p>
                            We’ve sent a link to&nbsp;
                            <a
                                href={getInboxLink(email)}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "#3B82F6", textDecoration: "underline" }}
                            >
                                {email}
                            </a>
                            &nbsp;to reset your password.
                        </p>
                        <br />
                        If it doesn’t arrive soon, check your spam folder or try again.
                    </div>
                    <button className="auth-btn main-btn" onClick={() => navigate("/login")}>
                        Back to Login
                    </button>
                </div>
            </div>
        )
    }

    // 1️⃣ Request password reset via email
    return (
        <div className="auth-bg">
            <div className="auth-container forgot">
                <h1 className="auth-title">FORGOT PASSWORD</h1>
                <div className="auth-subtitle">Enter your Email Address</div>
                {error && <div className="error-popup">{error}</div>}
                <form className="auth-form" onSubmit={handleRequest}>
                    <input
                        type="email"
                        placeholder="Enter your email address"
                        className="auth-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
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
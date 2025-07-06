"use client"

import { useState } from "react"
import "../../css/login_register.css"
import { useNavigate } from "react-router-dom"

import mailIcon from "../../font/enve_icon.svg"
import lockIcon from "../../font/lock_icon.svg"
import eyeIcon from "../../font/eye_icon.svg"
import userIcon from "../../font/user.png"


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
          <div className="register-success-msg">Congratulations, your account has been successfully created.</div>
          <button className="register-success-btn" onClick={onContinue}>
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}

function LoginRegister() {
  const [screen, setScreen] = useState("login")
  const [showPassword, setShowPassword] = useState(false)
  const [showRegPassword, setShowRegPassword] = useState(false)
  const [showRegConfirm, setShowRegConfirm] = useState(false)
  const navigate = useNavigate()

  // Login Form
  const Login = () => (
    <div className="auth-bg">
      <div className="auth-container login">
        <h1 className="auth-title">LOGIN</h1>
        <p className="auth-subtitle">Welcome back to WebSched</p>
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            // TODO: Add your login validation here
            navigate("/") // <-- Redirect to homepage.js
          }}
        >
          <label className="auth-label">Email / Username</label>
          <div className="input-icon-group">
            <img src={mailIcon || "/placeholder.svg"} alt="mail" className="input-icon" />
            <input type="email" placeholder="Enter your email or username" className="auth-input" />
          </div>
          <label className="auth-label">Password</label>
          <div className="input-icon-group">
            <img src={lockIcon || "/placeholder.svg"} alt="lock" className="input-icon" />
            <input type={showPassword ? "text" : "password"} placeholder="Enter your password" className="auth-input" />
            <img
              src={eyeIcon || "/placeholder.svg"}
              alt="show/hide"
              className="input-icon eye"
              onClick={() => setShowPassword((v) => !v)}
            />
          </div>
          <div className="auth-row-between">
            <label className="remember-label">
              <input type="checkbox" /> Remember Password
            </label>
            <span className="auth-link right" onClick={() => setScreen("forgot")}>
              Forgot Password?
            </span>
          </div>
          <button type="submit" className="auth-btn main-btn">
            Login
          </button>
        </form>
        <div className="auth-bottom-link">
          Don't have an account?{" "}
          <span className="auth-link" onClick={() => setScreen("register")}>
            Register
          </span>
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
  )

  // Register Form
  const Register = () => (
    <div className="auth-bg">
      <div className="auth-container register">
        <h1 className="auth-title">REGISTER</h1>
        <div className="auth-subtitle">Create your WebSched account</div>
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            setScreen("success")
          }}
        >
          <div className="auth-row">
            <div className="input-icon-group">
              <img src={userIcon || "/placeholder.svg"} alt="user" className="input-icon" />
              <input type="text" placeholder="Enter your full name" className="auth-input" />
            </div>
            <div className="input-icon-group">
              <img src={mailIcon || "/placeholder.svg"} alt="mail" className="input-icon" />
              <input type="email" placeholder="Enter your email" className="auth-input" />
            </div>
          </div>
          <div className="auth-row">
            <div className="input-icon-group">
              <img src={lockIcon || "/placeholder.svg"} alt="lock" className="input-icon" />
              <input
                type={showRegPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="auth-input"
              />
              <img
                src={eyeIcon || "/placeholder.svg"}
                alt="show/hide"
                className="input-icon eye"
                onClick={() => setShowRegPassword((v) => !v)}
              />
            </div>
            <div className="input-icon-group">
              <img src={lockIcon || "/placeholder.svg"} alt="lock" className="input-icon" />
              <input
                type={showRegConfirm ? "text" : "password"}
                placeholder="Confirm password"
                className="auth-input"
              />
              <img
                src={eyeIcon || "/placeholder.svg"}
                alt="show/hide"
                className="input-icon eye"
                onClick={() => setShowRegConfirm((v) => !v)}
              />
            </div>
          </div>
          <div className="auth-checkbox-row">
            <input type="checkbox" id="terms" />
            <label htmlFor="terms">I agree to the Terms and Conditions and Privacy Policy</label>
          </div>
          <button type="submit" className="auth-btn main-btn">
            Create Account
          </button>
        </form>
        <div className="auth-bottom-link">
          Already have an account?{" "}
          <span className="auth-link" onClick={() => setScreen("login")}>
            Login
          </span>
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
  )

  // Forgot Password Form
  const ForgotPassword = () => (
    <div className="auth-bg">
      <div className="auth-container forgot">
        <h1 className="auth-title">FORGOT PASSWORD</h1>
        <div className="auth-subtitle">Enter your Email Address</div>
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            setScreen("setnew")
          }}
        >
          <input type="email" placeholder="Enter your email address" className="auth-input" />
          <button type="submit" className="auth-btn main-btn">
            Continue
          </button>
        </form>
        <div className="auth-bottom-link">
          Remember your password?{" "}
          <span className="auth-link" onClick={() => setScreen("login")}>
            Back to Login
          </span>
        </div>
      </div>
    </div>
  )

  // Set New Password Form
  const SetNewPassword = () => (
    <div className="auth-bg">
      <div className="auth-container forgot">
        <h1 className="auth-title">New Password</h1>
        <div className="auth-subtitle" style={{ color: "#a855f7" }}>
          Please create a new password that you don't use on any other site.
        </div>
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            setScreen("pwdsuccess")
          }}
        >
          <input type="password" placeholder="Create new password" className="auth-input" />
          <input type="password" placeholder="Confirm new password" className="auth-input" />
          <button type="submit" className="auth-btn main-btn">
            Change Password
          </button>
        </form>
      </div>
    </div>
  )

  // Password Changed Success Screen
  const PasswordChanged = ({ onBackToLogin }) => (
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
          <button
            className="register-success-btn"
            onClick={onBackToLogin}
            style={{ background: "linear-gradient(135deg, #a855f7, #3b82f6)" }}
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  )

  if (screen === "success") {
    return <RegisterSuccess onContinue={() => setScreen("login")} />
  }
  if (screen === "pwdsuccess") {
    return <PasswordChanged onBackToLogin={() => setScreen("login")} />
  }
  if (screen === "forgot") {
    return <ForgotPassword />
  }
  if (screen === "setnew") {
    return <SetNewPassword />
  }
  return screen === "login" ? <Login /> : <Register />
}

export default LoginRegister
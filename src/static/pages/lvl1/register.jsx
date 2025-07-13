"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import api from "../../api"
import privacyPolicy from "../../components/privacypolicy.js"
import termsOfService from "../../components/termsnservice.js"
import mailIcon from "../../font/enve_icon.svg"
import lockIcon from "../../font/lock_icon.svg"
import eyeIcon from "../../font/eye_icon.svg"
import userIcon from "../../font/user.png"
import "../../css/login_register.css"

export default function Register() {
    const navigate = useNavigate()
    const [showRegPassword, setShowRegPassword] = useState(false)
    const [showRegConfirm, setShowRegConfirm] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const [toast, setToast] = useState(null)
    const [activeModal, setActiveModal] = useState(null)
    const closeModal = () => setActiveModal(null)

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [errorMessages, setErrorMessages] = useState({})
    const [pulsePass, setPulsePass] = useState(false)
    const [validUsername, setValidUsername] = useState(false)
    const [validEmail, setValidEmail] = useState(false)
    const [showUsernameValidation, setShowUsernameValidation] = useState(false)
    const hideUsernameTimeout = useRef(null)
    const [showEmailValidation, setShowEmailValidation] = useState(false)
    const hideEmailTimeout = useRef(null)
    const toastTimeoutRef = useRef(null)

    function ValidationItem({ valid, label }) {
        return (
            <div className={`validation-item ${valid ? "valid" : "invalid"}`}>
                <div className={`status-icon ${valid ? "valid" : "invalid"}`} />
                <span>{label}</span>
            </div>
        )
    }

    const isValidEmailFormat = (email) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        !email.includes("..") &&
        !email.startsWith(".") &&
        !email.endsWith(".") &&
        !email.endsWith("@")

    const [passwordValidations, setPasswordValidations] = useState({
        length: false,
        number: false,
        specialChar: false,
    })

    const canSubmit =
        username.length >= 4 &&
        validUsername &&
        isValidEmailFormat(email) &&
        validEmail &&
        passwordValidations.length &&
        passwordValidations.number &&
        passwordValidations.specialChar &&
        confirmPassword === password

    const modalContent = {
        privacy: {
            title: "Privacy Policy",
            content: privacyPolicy.content
        },
        terms: {
            title: "Terms of Service",
            content: termsOfService.content
        },
        contact: {
            title: "Contact Us",
            content: "For inquiries, please email us at websched@gmail.com"
        }
    }

    const showToast = (message) => {
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
        setToast(message)
        toastTimeoutRef.current = setTimeout(() => {
            setToast(null)
            toastTimeoutRef.current = null
        }, 3000)
    }

    const clearToast = () => {
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
        setToast(null)
    }

    const checkAvailability = async (field, value) => {
        try {
            const payload = { [field]: value }
            await api.post("/api/user/check-availability/", payload)
            setErrorMessages((prev) => ({ ...prev, [field]: "" }))
            if (field === "username") setValidUsername(true)
            if (field === "email") setValidEmail(true)
            return true
        } catch (error) {
            const msg = error.response?.data?.[field] || `That ${field} is already taken.`
            setErrorMessages((prev) => ({ ...prev, [field]: msg }))
            showToast(msg)
            if (field === "username") setValidUsername(false)
            if (field === "email") setValidEmail(false)
            return false
        }
    }

    const validatePassword = (val) => ({
        length: val.length >= 8,
        number: /\d/.test(val),
        specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(val),
    })

    const handleUsernameBlur = useCallback(async () => {
        if (username.length >= 4) {
            const available = await checkAvailability("username", username)
            setShowUsernameValidation(true)
            if (available) {
                if (hideUsernameTimeout.current) clearTimeout(hideUsernameTimeout.current)
                hideUsernameTimeout.current = setTimeout(() => {
                    setShowUsernameValidation(false)
                    hideUsernameTimeout.current = null
                }, 1000)
            }
        }
    }, [username])

    const handleEmailBlur = useCallback(async () => {
        setShowEmailValidation(true)
        if (email && isValidEmailFormat(email)) {
            const available = await checkAvailability("email", email)
            if (available) {
                if (hideEmailTimeout.current) clearTimeout(hideEmailTimeout.current)
                hideEmailTimeout.current = setTimeout(() => {
                    setShowEmailValidation(false)
                    hideEmailTimeout.current = null
                }, 1000)
            }
        }
    }, [email])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (username.length < 4) return showToast("Username must be at least 4 characters long.")
        if (!passwordValidations.length || !passwordValidations.number || !passwordValidations.specialChar)
            return showToast("Password must meet all strength requirements.")
        if (password !== confirmPassword) return showToast("Passwords do not match")
        if (!isValidEmailFormat(email)) return showToast("Invalid email format. Please check again.")
        console.log("Sending email:", email)
        console.log("Submitted email:", email)
        const usernameAvailable = await checkAvailability("username", username)
        const emailAvailable = await checkAvailability("email", email)
        if (!usernameAvailable || !emailAvailable) return

        try {
            const response = await api.post("/api/user/register/", {
                username,
                email,
                password
            })
            console.log("Backend response:", response.data)
            setShowSuccess(true)
        } catch (error) {
            console.error("Registration error:", error)
            showToast("Registration failed. Please try again.")
        }
    }

    useEffect(() => () => clearTimeout(toastTimeoutRef.current), [])
    useEffect(() => {
        if (username && (username.length < 4 || !validUsername)) {
            setShowUsernameValidation(true)
            clearTimeout(hideUsernameTimeout.current)
        }
    }, [username, validUsername])
    useEffect(() => () => clearTimeout(hideUsernameTimeout.current), [])
    useEffect(() => {
        if (email && (!validEmail || !email.includes("@"))) {
            setShowEmailValidation(true)
            clearTimeout(hideEmailTimeout.current)
        }
    }, [email, validEmail])
    useEffect(() => () => clearTimeout(hideEmailTimeout.current), [])

    return showSuccess ? (
        <RegisterSuccess onContinue={() => navigate("/login")} />
    ) : (
        <div className="auth-bg">
            {toast && <div className="error-popup">{toast}</div>}

            <div className="auth-container register">
                <h1 className="auth-title">REGISTER</h1>
                <div className="auth-subtitle">Create your WebSched account</div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="input-icon-group">
                        <img src={userIcon || "/placeholder.svg"} alt="user" className="input-icon" />
                        <input
                            type="text"
                            placeholder="Enter your username"
                            className={`auth-input 
                                        ${errorMessages.username ? "input-error" : ""} 
                                        ${validUsername && username.length >= 4 ? "pulse-pass" : ""}`}
                            value={username}
                            onChange={(e) => {
                                const value = e.target.value
                                setUsername(value)
                                setValidUsername(false)
                                if (value.length < 4) {
                                    setErrorMessages(prev => ({
                                        ...prev,
                                        username: "Username must be at least 4 characters long."
                                    }))
                                } else {
                                    setErrorMessages(prev => ({ ...prev, username: "" }))
                                }
                            }}
                            onBlur={handleUsernameBlur}
                            required
                        />
                    </div>
                    {showUsernameValidation && (
                        <div
                            className={`setting-card danger-zone password-validations ${username.length >= 4 && validUsername ? "valid-zone" : ""}`}
                            id="auth-input-areas"
                        >
                            <ValidationItem valid={username.length >= 4} label="At least 4 characters" />
                            <ValidationItem
                                valid={validUsername}
                                label={
                                    username.length < 4
                                        ? "Username too short"
                                        : validUsername
                                            ? "Username available"
                                            : errorMessages.username || "Checking username..."
                                }
                            />
                        </div>
                    )}

                    <div className="input-icon-group">
                        <img src={mailIcon || "/placeholder.svg"} alt="mail" className="input-icon" />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className={`auth-input 
                                    ${errorMessages.email || (!validEmail && email.length > 0) ? "input-error" : ""}
                                    ${validEmail ? "pulse-pass" : ""}
                                `}
                            value={email}
                            onChange={(e) => {
                                const value = e.target.value
                                setEmail(value)
                                setValidEmail(false)
                            }}
                            onBlur={handleEmailBlur}
                            required
                        />
                    </div>
                    {showEmailValidation && (
                        <div
                            className={`fade-match ${showEmailValidation ? "visible" : ""} setting-card danger-zone password-validations ${validEmail ? "valid-zone" : ""}`}
                            id="auth-input-areas"
                        >
                            <ValidationItem
                                valid={isValidEmailFormat(email) && validEmail}
                                label={
                                    email.length === 0
                                        ? "Enter your email"
                                        : email.startsWith("@")
                                            ? "Cannot start with '@'"
                                            : email.endsWith("@")
                                                ? "Cannot end with '@'"
                                                : email.includes("..")
                                                    ? "Cannot contain consecutive dots"
                                                    : email.startsWith(".") || email.endsWith(".")
                                                        ? "Cannot start or end with '.'"
                                                        : !email.includes("@")
                                                            ? "Missing '@'"
                                                            : !email.match(/\.[a-z]{2,}$/i)
                                                                ? "Missing domain (.com, etc.)"
                                                                : errorMessages.email
                                                                    ? errorMessages.email
                                                                    : !validEmail
                                                                        ? "Checking email availability..."
                                                                        : "Email is valid and available"

                                }
                            />
                        </div>
                    )}
                    <div className="input-icon-group">
                        <img src={lockIcon || "/placeholder.svg"} alt="lock" className="input-icon" />
                        <input
                            type={showRegPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className={`auth-input 
                                    ${pulsePass ? "pulse-pass" : ""}
                                    ${password && (!passwordValidations.length || !passwordValidations.number || !passwordValidations.specialChar) ? "input-error" : ""}
                                    ${passwordValidations.length && passwordValidations.number && passwordValidations.specialChar ? "valid-pass" : ""}
                                `}
                            value={password}
                            onChange={(e) => {
                                const val = e.target.value
                                setPassword(val)
                                const validations = validatePassword(val)
                                setPasswordValidations(validations)

                                if (validations.length && validations.number && validations.specialChar) {
                                    setPulsePass(true)
                                    clearToast()
                                    setTimeout(() => setPulsePass(false), 600)
                                }
                            }}
                            required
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
                            className={`auth-input ${confirmPassword && confirmPassword !== password ? "input-error" :
                                confirmPassword && confirmPassword === password ? "valid-pass" : ""
                                }`}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                        <img
                            src={eyeIcon || "/placeholder.svg"}
                            alt="show/hide"
                            className="input-icon eye"
                            onClick={() => setShowRegConfirm((v) => !v)}
                        />
                    </div>

                    <div className={`setting-card danger-zone password-validations ${passwordValidations.length && passwordValidations.number && passwordValidations.specialChar && confirmPassword === password ? "valid-zone" : ""}`}>
                        <ValidationItem valid={passwordValidations.length} label="At least 8 characters" />
                        <ValidationItem valid={passwordValidations.number} label="Contains a number" />
                        <ValidationItem valid={passwordValidations.specialChar} label="Contains a special character" />
                        <div className={`fade-match ${confirmPassword ? "visible" : ""}`}>
                            <ValidationItem
                                valid={confirmPassword === password}
                                label={confirmPassword === password ? "Passwords match" : "Passwords do not match"}
                            />
                        </div>
                    </div>

                    <div className="auth-checkbox-row">
                        <input type="checkbox" id="terms" required />
                        <label htmlFor="terms">I agree to the Terms and Conditions and Privacy Policy</label>
                    </div>

                    <button
                        type="submit"
                        className="auth-btn main-btn"
                        disabled={!canSubmit}
                    >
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
                    <div>© 2025 WebSched Project – 2025</div>
                    <div className="auth-footer-links">
                        <span onClick={() => setActiveModal("privacy")}>Privacy Policy</span>
                        <span onClick={() => setActiveModal("terms")}>Terms of Service</span>
                        <span onClick={() => setActiveModal("contact")}>Contact Us</span>
                    </div>
                </footer>

                {activeModal && (
                    <div className="modal-overlay" onClick={closeModal}>
                        <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{modalContent[activeModal].title}</h2>
                                <button className="modal-close" onClick={closeModal}>✕</button>
                            </div>
                            <div className="modal-body">
                                {modalContent[activeModal].content.split("\n\n").map((section, idx) => (
                                    <p key={idx} style={{ marginBottom: "1rem", whiteSpace: "pre-wrap" }}>{section.trim()}</p>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

function RegisterSuccess({ onContinue }) {
  return (
    <div className="register-success-bg">
      <div className="register-success-container animate-success-entrance">
        <div className="register-success-top">
          <div className="register-success-icon animate-icon-bounce">
            <svg width="80" height="80" viewBox="0 0 80 80">
              <defs>
                <linearGradient id="checkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              <circle cx="40" cy="40" r="40" fill="#fff" className="animate-circle-scale" />
              <polyline
                points="25,43 38,55 58,30"
                fill="none"
                stroke="url(#checkGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-checkmark-draw"
              />
            </svg>
          </div>
          <div className="register-success-title animate-title-fade">SUCCESS</div>
        </div>
        <div className="register-success-bottom">
          <div className="register-success-msg animate-message-slide">
            Congratulations, your account has been successfully created.
          </div>
          <button className="register-success-btn animate-button-fade" onClick={onContinue}>
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}
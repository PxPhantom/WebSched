import { useState, useRef } from "react"
import api from "../../api"
import { useNavigate } from "react-router-dom"
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../../constant"
import mailIcon from "../../font/enve_icon.svg"
import lockIcon from "../../font/lock_icon.svg"
import eyeIcon from "../../font/eye_icon.svg"
import "../../css/login_register.css"

export default function Login() {
    const [username, setIdentifier] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const errorTimeoutRef = useRef(null)
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const res = await api.post("/api/token/", {
                username,
                password
            })

            localStorage.setItem(ACCESS_TOKEN, res.data.access);
            localStorage.setItem(REFRESH_TOKEN, res.data.refresh);

            navigate("/homepage")
        } catch (error) {
            console.error("[Login Error]", error)

            let message = "Login failed. Please try again."

            if (error.response?.data?.detail) {
                message = error.response.data.detail
            } else if (error.response?.data) {
                const data = error.response.data
                message = Object.values(data).flat().join(" ")
            }

            if (message === "This field may not be blank.") {
                message = "Please fill out the fields."
            }
            if (message === "No active account found with the given credentials") {
                message = "Invalid email/username or password."
            }
            if (message === "Invalid credentials.") {
                message = "Incorrect email/username or password."
            }

            setError(message)

            if (errorTimeoutRef.current) {
                clearTimeout(errorTimeoutRef.current)
            }

            errorTimeoutRef.current = setTimeout(() => {
                setError("")
                errorTimeoutRef.current = null
            }, 3000)
        }
    }

    return (
        <div className="auth-bg">
            <div className="auth-container login">
                {error && (
                    <div className="auth-error-glass fade-in">
                        <span>{error}</span>
                    </div>
                )}
                <h1 className="auth-title">LOGIN</h1>
                <p className="auth-subtitle">Welcome back to WebSched</p>
                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="auth-label">Email / Username</label>
                    <div className="input-icon-group">
                        <img src={mailIcon} alt="mail" className="input-icon" />
                        <input
                            type="text"
                            placeholder="Enter your email or username"
                            className="auth-input"
                            value={username}
                            onChange={(e) => setIdentifier(e.target.value)}
                        />
                    </div>
                    <label className="auth-label">Password</label>
                    <div className="input-icon-group">
                        <img src={lockIcon} alt="lock" className="input-icon" />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className="auth-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <img
                            src={eyeIcon}
                            alt="show/hide"
                            className="input-icon eye"
                            onClick={() => setShowPassword((v) => !v)}
                        />
                    </div>
                    <div className="auth-row-between">
                        <label className="remember-label">
                            <input type="checkbox" /> Remember Password
                        </label>
                        <span className="auth-link right" onClick={() => navigate("/forgotPass")}>
                            Forgot Password?
                        </span>
                    </div>
                    <button type="submit" className="auth-btn main-btn">Login</button>
                </form>
                <div className="auth-bottom-link">
                    Don’t have an account?{" "}
                    <span className="auth-link" onClick={() => navigate("/register")}>Register</span>
                </div>
            </div>
        </div>
    )
}

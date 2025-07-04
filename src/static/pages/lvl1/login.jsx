import { useState } from "react"
import api from "../../api"
import { useNavigate } from "react-router-dom"
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../../constant"
import mailIcon from "../../font/enve_icon.svg"
import lockIcon from "../../font/lock_icon.svg"
import eyeIcon from "../../font/eye_icon.svg"
import "../../css/login_register.css"

export default function Login() {
    const [username, setIdentifier] = useState("") // can be email or username
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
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
            alert("Login failed. Please check your credentials.")
            console.error(error)
        }
    }

    return (
        <div className="auth-bg">
            <div className="auth-container login">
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

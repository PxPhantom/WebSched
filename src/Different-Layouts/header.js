"use client"

import React from "react"
import { useNavigate, useLocation } from "react-router-dom"
import * as img from "../static/img/images"
import "../Different-Layouts/header.css"

function Header() {
    const navigate = useNavigate()
    const location = useLocation()

    // Helper function to check if current route is active
    const isActive = (path) => {
        if (path === "/") {
            return location.pathname === "/"
        }
        return location.pathname.startsWith(path)
    }

    // Navigation items configuration
    const navItems = [
        { path: "/", label: "Home" },
        { path: "/MySched", label: "MySchedule" },
        { path: "/Settings", label: "Settings" },
        { path: "/Profile", label: "Profile" },
        { path: "/login_register", label: "Login/Register", isTemporary: true },
    ]

    const handleNavigation = (path) => {
        navigate(path)
    }

    const handleLogoClick = () => {
        navigate("/")
    }

    return (
        <header className="header_container" role="banner">
            <div
                className="img_logo"
                onClick={handleLogoClick}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        handleLogoClick()
                    }
                }}
            >
                <img className="logo" src={img.logo || "/placeholder.svg"} alt="WebSched Logo" loading="eager" />
                <h1 className="logo_text">WebSched</h1>
            </div>

            <nav className="nav_links_container" role="navigation" aria-label="Main navigation">
                <ul>
                    {navItems.map((item, index) => (
                        <React.Fragment key={item.path}>
                            <li>
                                <button
                                    onClick={() => handleNavigation(item.path)}
                                    className={isActive(item.path) ? "active" : ""}
                                    aria-current={isActive(item.path) ? "page" : undefined}
                                    title={`Navigate to ${item.label}`}
                                >
                                    {item.label}
                                </button>
                            </li>
                            {index < navItems.length - 1 && <div className="vertical_line" aria-hidden="true" />}
                        </React.Fragment>
                    ))}
                </ul>
            </nav>
        </header>
    )
}

export default Header;

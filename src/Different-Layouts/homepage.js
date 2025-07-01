"use client"

import "../Different-Layouts/homepage.css"
import * as img from "../static/img/images"
import { useNavigate } from "react-router-dom"
import Header from "./header"

function HomePage() {
    const navigate = useNavigate()

    const features = [
        {
            title: "Smart Scheduling",
            description: "AI-powered scheduling that adapts to your preferences",
            icon: "📅",
        },
        {
            title: "Time Optimization",
            description: "Maximize productivity with intelligent suggestions",
            icon: "⚡",
        },
        {
            title: "Team Collaboration",
            description: "Seamlessly coordinate with your team",
            icon: "👥",
        },
        {
            title: "Instant Sync",
            description: "Real-time sync across all devices",
            icon: "🔄",
        },
    ]

    const stats = [
        { value: "2.5M+", label: "Active Users" },
        { value: "98%", label: "Satisfaction" },
        { value: "40%", label: "Time Saved" },
    ]

    return (
        <div className="home_page">
            <Header />

            {/* Hero Section */}
            <div className="homepage_content_container">
                {/* Background Effects */}
                <div className="background_effects">
                    <div className="floating_orb orb_1"></div>
                    <div className="floating_orb orb_2"></div>
                </div>

                <div className="greeting_card_container">
                    {/* Left Content */}
                    <div className="greeting_container">
                        <div className="welcome_badge">
                            <span className="badge_icon">⚡</span>
                            <span>Welcome back, Alex!</span>
                        </div>

                        <div className="hero_content">
                            <h1 className="hero_title">
                                Schedule Your
                                <span className="gradient_text"> Future</span>
                            </h1>
                            <p className="hero_description">
                                Transform chaos into clarity with AI-powered scheduling that adapts to your life. Make every moment
                                count with intelligent time management.
                            </p>
                        </div>

                        <div className="cta_buttons">
                            <button onClick={() => navigate("./MySched")} className="primary_btn">
                                <span>View My Schedule</span>
                                <img src={img.arrow || "/placeholder.svg"} alt="Arrow icon" className="btn_arrow" />
                            </button>
                            <button className="secondary_btn">Learn More</button>
                        </div>

                        {/* Stats */}
                        <div className="stats_container">
                            {stats.map((stat, index) => (
                                <div key={index} className="stat_item">
                                    <div className="stat_value">{stat.value}</div>
                                    <div className="stat_label">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Content - Dashboard Preview */}
                    <div className="dashboard_preview_container">
                        <div className="dashboard_preview">
                            <div className="browser_header">
                                <div className="browser_dots">
                                    <span className="dot red"></span>
                                    <span className="dot yellow"></span>
                                    <span className="dot green"></span>
                                </div>
                            </div>

                            <div className="dashboard_content">
                                <div className="dashboard_header">
                                    <h3>Today's Schedule</h3>
                                    <span className="date">March 15, 2024</span>
                                </div>

                                <div className="schedule_items">
                                    <div className="schedule_item purple">
                                        <div className="item_indicator"></div>
                                        <div className="item_content">
                                            <div className="item_title">Team Standup</div>
                                            <div className="item_time">9:00 AM - 9:30 AM</div>
                                        </div>
                                    </div>

                                    <div className="schedule_item blue">
                                        <div className="item_indicator"></div>
                                        <div className="item_content">
                                            <div className="item_title">Product Review</div>
                                            <div className="item_time">2:00 PM - 3:00 PM</div>
                                        </div>
                                    </div>

                                    <div className="schedule_item green">
                                        <div className="item_indicator"></div>
                                        <div className="item_content">
                                            <div className="item_title">Client Call</div>
                                            <div className="item_time">4:30 PM - 5:30 PM</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Success Badge */}
                            <div className="floating_badge">
                                <span>✓</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="features_section">
                <div className="features_header">
                    <h2>Why Choose WebSched?</h2>
                    <p>Discover the features that make WebSched the ultimate scheduling solution</p>
                </div>

                <div className="features_grid">
                    {features.map((feature, index) => (
                        <div key={index} className="feature_card">
                            <div className="feature_icon">{feature.icon}</div>
                            <h3 className="feature_title">{feature.title}</h3>
                            <p className="feature_description">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA Section */}
            <div className="cta_section">
                <h2>Ready to Transform Your Schedule?</h2>
                <p>Join millions of users who have revolutionized their time management</p>
                <button onClick={() => navigate("./MySched")} className="cta_button">
                    Get Started Free
                </button>
            </div>
        </div>
    )
}

export default HomePage;

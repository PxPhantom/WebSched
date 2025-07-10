import '../../css/homepage.css';
import '../../css/font.css';
import * as img from '../../img/images.js';
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from './header.jsx';
import api from "../../api";

function HomePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/api/user/me/");
        setUsername(response.data.username);
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setUsername("Guest");
      }
    };

    fetchUser();
  }, []);
  return (
    <div className='home_page'>
      <Header />
      <div className='homepage_content_container'>
        <div className='greeting_card_container'>
          <div className='greeting_text'>
            <div className="user_greeting">
              <span className="welcome_text">Welcome back,</span>
              <p className="user_name">{username}</p>
            </div>
            <h1>Schedule Your Future</h1>
            <p className='greeting_description'>
              Plan smarter, not harder. Our system empowers you to manage time efficiently with clean visual tools and intuitive scheduling blocks.
            </p>
            <button onClick={() => navigate("/MySched")} className='create_sched_btn'>
              See Schedule
              <img src={img.arrow} alt="Arrow icon" />
            </button>
          </div>

          <div className='greeting_image_container'>
            <img className='timetable_img' src={img.create} alt="Schedule illustration" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
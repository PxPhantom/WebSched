import '../../css/homepage.css';
import * as img from '../../img/images.js';
import { useNavigate } from "react-router-dom";
import Header from './header.jsx';

function HomePage() {
  const navigate = useNavigate();
  return (
    <div className='home_page'>
      <Header />
      <div className='homepage_content_container'>
        <div className='greeting_card_container'>
          <div className='greeting_container'>
            <div className='user_greeting'>
              <span className='welcome_text'>Welcome Back!</span>
              <p className='user_name'>[Username]</p>
            </div>
            <img className='timetable_img' src={img.error} alt="Schedule error illustration" />
          </div>
          <div className='greeting_text'>
            <h1>Schedule Your Future</h1>
            <span>
              Change Description. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,
              quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis
              aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
              pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
              deserunt mollit anim id est laborum.
            </span>
            <button onClick={() => navigate("./MySched")} className='create_sched_btn'>
              See Schedule
              <img src={img.arrow} alt="Arrow icon" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

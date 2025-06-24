import React from 'react';
import * as img from '../../img/images.js';
import '../../css/header.css';
import { useNavigate, useLocation } from 'react-router-dom';


function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (path) => {
    if (location.pathname === path) {
      window.location.reload();
    } else {
      navigate(path);
    }
  };

    return (
        <div className='header_container'>
        <div className='img_logo'>
          <img className='logo' src={img.logo} alt='Logo'></img>
          <p className='logo_text'>WebSched</p>
        </div>
        <div className='nav_links_container'>
          <ul>
              <li><button onClick={() => navigate("/")}>Home</button></li>
              <hr className='vertical_line'></hr>
              <li><button onClick={() => navigate("/MySched")}>MySchedule</button></li>
              <hr className='vertical_line'></hr>
              <li><button onClick={() => navigate("/Settings")}>Settings</button></li>
              <hr className='vertical_line'></hr>
              <li><button onClick={() => navigate("/Profile")}>Profile</button></li>
              <hr className='vertical_line'></hr>
              <li><button onClick={() => navigate("/Login_Register")}>Login/Register</button></li> {/*temporary - delete*/}
          </ul>
        </div>
      </div>
    );
}

export default Header;
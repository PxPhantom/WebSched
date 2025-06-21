import React from 'react';
import * as img from '../../img/images.js';
import '../../css/header.css';

function Header() {
    return (
        <div className='header_container'>
        <div className='img_logo'>
          <img className='logo' src={img.logo} alt='Logo'></img>
          <p className='logo_text'>WebSched</p>
        </div>
        <div className='nav_links_container'>
          <ul>
              <li><a href='#'>Home</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>MySchedule</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Settings</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Profile</a></li>
          </ul>
        </div>
      </div>
    );
}

export default Header;
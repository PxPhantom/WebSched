import React from 'react';
import * as img from '../../img/images.js';
import '../../css/header.css';

function Header() {
    return (
        <div className='header_container'>
        <div className='img_logo'>
          <img className='logo' src={img.error} alt='Logo'></img>
          <p className='logo_text'>Test Logo</p>
        </div>
        <div className='nav_links_container'>
          <ul>
              <li><a href='#'>Home</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>MySchedule</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Profile</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Settings</a></li>
              <img className='guest_avatar_logo' src={img.guest_avtr} alt='Avatar Logo'></img>
          </ul>
        </div>
      </div>
    );
}

export default Header;
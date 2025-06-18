import logo from '../../../logo.svg';
import '../../css/homepage.css';
import * as img from '../../../static/img/images.js';
function HomePage() {
  return (
    <div className='home_page'>
      <div className='header_container'>
        <div className='img_logo'>
          <img className='logo' src={img.error}></img>
          <p className='logo_text'>Test Logo</p>
        </div>
        <div className='nav_links_container'>
          <ul>
              <li><a href='#'>Home</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>MySchedule</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Login/Register</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Profile</a></li>
              <hr className='vertical_line'></hr>
              <li><a href='#'>Settings</a></li>
              <img className='guest_avatar_logo' src={img.guest_avtr}></img>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
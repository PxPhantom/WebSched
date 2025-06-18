import '../../css/homepage.css';
import Header from './header.js';
function handleClick() {
  alert("Redirect to MySchedule Page");
}
function HomePage() {
  return (
    <div className='home_page'>
      <Header />
      <div className='homepage_content_container'>
        <div className='greeting_card_container'>
          <h1>Schedule Your Future</h1>
          <span>"Change Description. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</span>
          <button onClick={handleClick} className='create_sched_btn'>Create Schedule</button>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
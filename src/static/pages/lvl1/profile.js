import Header from './header.js';
import '../../css/profile.css';

function Profile() {
    return (
        <div className='profile-page'>
            <Header />
            <div className='profile-box'>
                <div className='profile-title'>
                    <h1>Profile</h1>
                    <p>Manage your account profile</p>
                    <div className='profile-divider'></div>
                    <div className='username-change'>
                        <h3>Username</h3>
                        <input type='text' placeholder='Username' className='input-user-change' />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
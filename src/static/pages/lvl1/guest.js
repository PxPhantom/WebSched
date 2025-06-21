import Header from '../lvl1/header';
import '../../css/guest.css';
import * as img from '../../img/images.js';
function Guest() {
    return (
        <div className="guest_page">
            <Header />
            <div className='guest_page_container'>
                <div className='guest_container'>
                    <span>Join Us Now:</span>
                    <img src={img.error}></img>
                </div>
            </div>
        </div>
    );
}

export default Guest;
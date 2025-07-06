import { useNavigate } from "react-router-dom";
import "../../css/not_found.css";

function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="not_found_container">
            <h1 className="not_found_heading">404</h1>
            <div className="not_found_subtext">Sorry, the page you're looking for doesn't exist.</div>
            <button className="not_found_button" onClick={() => navigate("/")}>
                Return Home
            </button>
        </div>
    );
}

export default NotFound;
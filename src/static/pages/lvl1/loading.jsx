import "../../css/loading.css";

function LoadingScreen() {
  return (
    <div className="loading-page-bg">
      <div className="loading-spinner-container">
        <div className="spinner"></div>
        <p className="auth-subtitle">Loading, please wait...</p>
      </div>
    </div>
  );
}

export default LoadingScreen;
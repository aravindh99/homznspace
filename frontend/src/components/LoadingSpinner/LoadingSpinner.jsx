import './LoadingSpinner.css';

function LoadingSpinner({ size = 'medium', color = 'primary' }) {
  return (
    <div className={`loading-spinner loading-spinner--${size} loading-spinner--${color}`}>
      <div className="spinner-circle"></div>
    </div>
  );
}

export default LoadingSpinner;
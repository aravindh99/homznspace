import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaHome, FaExclamationTriangle, FaArrowRight } from 'react-icons/fa';
import './Login.css';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme !== 'light';
  });

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    if (newMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  useEffect(() => {
    // Theme initialization for Login page
    // Theme initialization for Login page
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }

    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const result = await login(formData);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setIsLoading(false);
  };

  // Theme Drag State
  const [themePosition, setThemePosition] = useState({ bottom: 30, left: 30 });
  const themeDragRef = useRef({ isDragging: false, startX: 0, startY: 0, initialLeft: 0, initialBottom: 0, hasMoved: false });

  const handleThemeTouchStart = (e) => {
    const touch = e.touches[0];
    themeDragRef.current = {
      isDragging: true,
      startX: touch.clientX,
      startY: touch.clientY,
      initialLeft: themePosition.left,
      initialBottom: themePosition.bottom,
      hasMoved: false
    };
  };

  const handleThemeTouchMove = (e) => {
    if (!themeDragRef.current.isDragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - themeDragRef.current.startX;
    const dy = touch.clientY - themeDragRef.current.startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      themeDragRef.current.hasMoved = true;
    }

    setThemePosition({
      left: themeDragRef.current.initialLeft + dx,
      bottom: themeDragRef.current.initialBottom - dy
    });
  };

  const handleThemeTouchEnd = () => {
    themeDragRef.current.isDragging = false;
  };

  const handleThemeClick = () => {
    if (!themeDragRef.current.hasMoved) {
      toggleTheme();
    }
  };

  return (
    <div className="login-container">
      <img
        src="/text_logo.png"
        alt="HomznSpace"
        className="login-page-logo"
      />
      <div className="login-background">
        <div className="login-card fade-in">
          <div className="login-header">
            {/* Logo and subtitle removed as requested */}
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>Login</h2>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="error-message slide-in-right">
                <FaExclamationTriangle className="error-icon" />
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Username/Email
              </label>
              <div className="input-wrapper">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={isDarkMode ? "left form-input" : "left ligh form-input"}
                  placeholder="Enter your username"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={isDarkMode ? "left form-input" : "left ligh form-input"}
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="small" />
                  Signing In...
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <FaArrowRight className="button-arrow" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Theme Toggle Button */}
      <div
        className="login-theme-btn"
        onClick={handleThemeClick}
        onTouchStart={handleThemeTouchStart}
        onTouchMove={handleThemeTouchMove}
        onTouchEnd={handleThemeTouchEnd}
        title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        style={{
          bottom: `${themePosition.bottom}px`,
          left: `${themePosition.left}px`
        }}
      >
        <img
          src={isDarkMode ? "/moon.png" : "/sun.png"}
          alt="Theme"
        />
      </div>

    </div>
  );
}

export default Login;
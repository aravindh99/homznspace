import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../modules/auth/AuthContext';
import { FaSignOutAlt } from 'react-icons/fa';
import { HiSquare3Stack3D } from "react-icons/hi2";
import './Header.css';

function Header({ onMenuClick, menuPosition, setMenuPosition }) {
  const { user, logout } = useAuth();
  const [showLogout, setShowLogout] = useState(false);

  // Profile position state (local)
  const [profilePosition, setProfilePosition] = useState({ bottom: 30, right: 30 });

  // Drag refs
  const menuDragRef = useRef({ isDragging: false, startX: 0, startY: 0, initialLeft: 0, initialTop: 0 });
  const profileDragRef = useRef({ isDragging: false, startX: 0, startY: 0, initialRight: 0, initialBottom: 0 });

  const toggleLogout = () => {
    if (!profileDragRef.current.hasMoved) {
      setShowLogout(!showLogout);
    }
  };

  const handleMenuClick = (e) => {
    if (!menuDragRef.current.hasMoved) {
      onMenuClick();
    }
  };

  // Menu Drag Handlers
  const handleMenuTouchStart = (e) => {
    const touch = e.touches[0];
    menuDragRef.current = {
      isDragging: true,
      startX: touch.clientX,
      startY: touch.clientY,
      initialLeft: menuPosition.x,
      initialTop: menuPosition.y,
      hasMoved: false
    };
  };

  const handleMenuTouchMove = (e) => {
    if (!menuDragRef.current.isDragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - menuDragRef.current.startX;
    const dy = touch.clientY - menuDragRef.current.startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      menuDragRef.current.hasMoved = true;
    }

    setMenuPosition({
      x: menuDragRef.current.initialLeft + dx,
      y: menuDragRef.current.initialTop + dy
    });
  };

  const handleMenuTouchEnd = () => {
    menuDragRef.current.isDragging = false;
  };

  // Profile Drag Handlers (Simplified for bottom/right relative)
  // Actually, dragging from bottom-right corner is tricky with absolute positioning.
  // Let's just track screen coordinates and apply as fixed top/left for simplicity?
  // User asked "same user icon down also" - likely wants it draggable too.
  // To keep it simple, we will use fixed top/left for profile too once dragged?
  // Or stick to bottom/right offsets. Let's try bottom/right updates.

  const handleProfileTouchStart = (e) => {
    const touch = e.touches[0];
    profileDragRef.current = {
      isDragging: true,
      startX: touch.clientX,
      startY: touch.clientY,
      initialRight: profilePosition.right,
      initialBottom: profilePosition.bottom,
      hasMoved: false
    };
  };

  const handleProfileTouchMove = (e) => {
    if (!profileDragRef.current.isDragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - profileDragRef.current.startX; // moving right increases x
    const dy = touch.clientY - profileDragRef.current.startY; // moving down increases y

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      profileDragRef.current.hasMoved = true;
    }

    // Moving right (positive dx) decreases 'right' value
    // Moving down (positive dy) decreases 'bottom' value
    setProfilePosition({
      right: profileDragRef.current.initialRight - dx,
      bottom: profileDragRef.current.initialBottom - dy
    });
  };

  const handleProfileTouchEnd = () => {
    profileDragRef.current.isDragging = false;
  };

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check local storage for saved preference, default to dark
    const savedTheme = localStorage.getItem('theme');
    return savedTheme !== 'light';
  });

  useEffect(() => {
    // Apply theme on mount and change
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);
  const [themePosition, setThemePosition] = useState({ bottom: 30, left: 30 }); // Default bottom-left corner

  // Theme Drag Ref
  const themeDragRef = useRef({ isDragging: false, startX: 0, startY: 0, initialLeft: 0, initialBottom: 0, hasMoved: false });

  const toggleTheme = () => {
    if (!themeDragRef.current.hasMoved) {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      localStorage.setItem('theme', newMode ? 'dark' : 'light');
    }
  };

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

  return (
    <>
      <div
        className="floating-menu-btn"
        onClick={handleMenuClick}
        onTouchStart={handleMenuTouchStart}
        onTouchMove={handleMenuTouchMove}
        onTouchEnd={handleMenuTouchEnd}
        style={{ top: `${menuPosition.y}px`, left: `${menuPosition.x}px` }}
      >
        <HiSquare3Stack3D size={35} />
      </div>

      {/* Theme Toggle Button */}
      <div
        className="floating-theme-btn"
        onClick={toggleTheme}
        onTouchStart={handleThemeTouchStart}
        onTouchMove={handleThemeTouchMove}
        onTouchEnd={handleThemeTouchEnd}
        style={{
          bottom: `${themePosition.bottom}px`,
          left: `${themePosition.left}px`
        }}
      >
        <img
          src={isDarkMode ? "/moon.png" : "/sun.png"}
          alt="Theme"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>

      <div
        className="floating-profile-container"
        style={{ bottom: `${profilePosition.bottom}px`, right: `${profilePosition.right}px` }}
        onTouchStart={handleProfileTouchStart}
        onTouchMove={handleProfileTouchMove}
        onTouchEnd={handleProfileTouchEnd}
      >
        {showLogout && (
          <button className="floating-logout-btn" onClick={logout}>
            <FaSignOutAlt />
          </button>
        )}
        <div className="floating-profile-btn" onClick={toggleLogout}>
          <div className="user-avatar">
            <img src="/dp.jpg" alt="Profile" />
          </div>
        </div>
      </div>
    </>
  );
}

export default Header;
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../Header/Header';
import Navigation from '../Navigation/Navigation';
import './Layout.css';

function Layout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 20, y: 20 });
  const location = useLocation();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="layout">
      <Header
        onMenuClick={toggleSidebar}
        menuPosition={menuPosition}
        setMenuPosition={setMenuPosition}
      />

      <div className="layout-content">
        <Navigation
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          currentPath={location.pathname}
          menuPosition={menuPosition}
        />

        <main className="main-content">
          <div className="content-wrapper fade-in">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}
    </div>
  );
}

export default Layout;
import { Link } from 'react-router-dom';
import { useAuth } from '../../modules/auth/AuthContext';
import {
  FaChartBar,
  FaHome,
  FaPlus,
  FaUsers,
  FaChartLine
} from 'react-icons/fa';
import './Navigation.css';

function Navigation({ isOpen, onClose, currentPath }) {
  const { isAdmin } = useAuth();

  const navigationItems = [
    { path: '/dashboard', icon: <FaChartBar />, label: 'Dashboard', adminOnly: false },
    { path: '/properties', icon: <FaHome />, label: 'Properties', adminOnly: false },
    { path: '/properties/new', icon: <FaPlus />, label: 'Add', adminOnly: true },
    { path: '/users', icon: <FaUsers />, label: 'Users', adminOnly: true },
    { path: '/analytics', icon: <FaChartLine />, label: 'Analytics', adminOnly: true },
  ];

  const filteredItems = navigationItems.filter(item =>
    !item.adminOnly || (item.adminOnly && isAdmin)
  );

  return (
    <nav className={`radial-navigation ${isOpen ? 'open' : ''}`}>
      {/* Overlay to close when clicking outside, invisible blocking layer */}
      {isOpen && <div className="radial-overlay" onClick={onClose}></div>}

      <div className="radial-items-container">
        {filteredItems.map((item, index) => {
          const isActive = currentPath === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`radial-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
              style={{ '--i': index }}
              title={item.label}
            >
              <div className="radial-icon-wrapper">
                {item.icon}
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default Navigation;
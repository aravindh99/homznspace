import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { propertyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { 
  FaHome, 
  FaStar, 
  FaChartLine, 
  FaSearch, 
  FaPlus, 
  FaUsers, 
  FaChartBar,
  FaEye
} from 'react-icons/fa';
import './Dashboard.css';

function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalProperties: 0,
    popularProperties: [],
    isLoading: true,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [propertiesResponse, popularResponse] = await Promise.all([
        propertyAPI.getProperties({ limit: 1 }),
        propertyAPI.getPopularProperties({ limit: 5 }),
      ]);

      setStats({
        totalProperties: propertiesResponse.data?.pagination?.total_count || 0,
        popularProperties: popularResponse.data || [],
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setStats(prev => ({ ...prev, isLoading: false }));
    }
  };

  if (stats.isLoading) {
    return (
      <div className="dashboard-loading">
        <LoadingSpinner size="large" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">

      <div className="dashboard-stats slide-in-right">
        <div className="stat-card">
          <div className="stat-icon">
            <FaHome />
          </div>
          <div className="stat-content">
            <h3>{stats.totalProperties}</h3>
            <p>Total Properties</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaStar />
          </div>
          <div className="stat-content">
            <h3>{stats.popularProperties.length}</h3>
            <p>Popular Properties</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3>Active</h3>
            <p>System Status</p>
          </div>
        </div>
      </div>

      {/* Simple Chart Section */}
      <div className="dashboard-chart slide-in-left">
        <h2>Property Views Overview</h2>
        <div className="chart-container">
          <div className="chart-bars">
            {stats.popularProperties.slice(0, 5).map((property, index) => {
              const maxViews = Math.max(...stats.popularProperties.map(p => p.view_count));
              const height = maxViews > 0 ? (property.view_count / maxViews) * 100 : 0;
              
              return (
                <div key={property.id} className="chart-bar-wrapper">
                  <div className="chart-bar-container">
                    <div 
                      className="chart-bar" 
                      style={{ height: `${Math.max(height, 10)}%` }}
                    >
                      <span className="chart-value">{property.view_count}</span>
                    </div>
                  </div>
                  <div className="chart-label">
                    {property.project_name.length > 10 
                      ? property.project_name.substring(0, 10) + '...' 
                      : property.project_name
                    }
                  </div>
                </div>
              );
            })}
          </div>
          {stats.popularProperties.length === 0 && (
            <div className="chart-empty">
              <FaChartBar className="empty-icon" />
              <p>No data available yet</p>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-actions slide-in-left">
        <h2>Quick Actions</h2>
        <div className="action-grid">
          <Link to="/properties" className="action-card">
            <div className="action-icon">
              <FaSearch />
            </div>
            <h3>Browse Properties</h3>
            <p>View and filter all available properties</p>
          </Link>

          {isAdmin && (
            <Link to="/properties/new" className="action-card">
              <div className="action-icon">
                <FaPlus />
              </div>
              <h3>Add Property</h3>
              <p>Create a new property listing</p>
            </Link>
          )}

          {isAdmin && (
            <Link to="/users" className="action-card">
              <div className="action-icon">
                <FaUsers />
              </div>
              <h3>Manage Users</h3>
              <p>Create and manage employee accounts</p>
            </Link>
          )}

          {isAdmin && (
            <Link to="/analytics" className="action-card">
              <div className="action-icon">
                <FaChartBar />
              </div>
              <h3>View Analytics</h3>
              <p>Check performance metrics and insights</p>
            </Link>
          )}
        </div>
      </div>

      {stats.popularProperties.length > 0 && (
        <div className="dashboard-popular scale-in">
          <h2>Popular Properties</h2>
          <div className="popular-grid">
            {stats.popularProperties.map((property) => (
              <Link
                key={property.id}
                to={`/properties/${property.id}`}
                className="popular-card"
              >
                <div className="popular-info">
                  <h4>{property.project_name}</h4>
                  <p className="popular-price">
                    ₹{property.base_price_per_sqft?.toLocaleString()}/sqft
                  </p>
                  <p className="popular-views">
                    <FaEye /> {property.view_count} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
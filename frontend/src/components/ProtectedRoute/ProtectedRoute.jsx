import { Navigate } from 'react-router-dom';
import { useAuth } from '../../modules/auth/AuthContext';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import './ProtectedRoute.css';

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  if (isLoading) {
    return (
      <div className="protected-route-loading">
        <LoadingSpinner size="large" />
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="protected-route-error">
        <div className="error-icon">🚫</div>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
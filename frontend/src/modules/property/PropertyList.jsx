import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useProperty } from './PropertyContext';
import { API_BASE_URL } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import {
  FaExclamationTriangle,
  FaBuilding,
  FaEye,
  FaHome,
  FaChevronLeft,
  FaChevronRight,
  FaEdit
} from 'react-icons/fa';
import './PropertyList.css';

function PropertyList() {
  const {
    properties,
    isLoading,
    error,
    fetchProperties,
    pagination
  } = useProperty();
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchProperties();
  }, []);

  if (isLoading) {
    return (
      <div className="property-list-loading">
        <LoadingSpinner size="large" />
        <p>Loading properties...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="property-list-error">
        <div className="error-icon">
          <FaExclamationTriangle />
        </div>
        <h2>Error Loading Properties</h2>
        <p>{error}</p>
        <button onClick={() => fetchProperties()} className="retry-button">
          Try Again
        </button>
      </div>
    );
  }

  const getImageUrl = (image) => {
    if (!image) return null;

    let apiOrigin = '';
    try {
      apiOrigin = new URL(API_BASE_URL).origin;
    } catch {
      // Fallback if URL parsing fails
      apiOrigin = 'http://localhost:5001';
    }

    if (image.image_url.startsWith('http')) {
      // If the URL contains the hardcoded local IP or localhost, replace existing origin with the correct API origin
      if (image.image_url.includes('192.168.1.36') || image.image_url.includes('localhost')) {
        try {
          const urlObj = new URL(image.image_url);
          return `${apiOrigin}${urlObj.pathname}`;
        } catch (e) {
          return image.image_url;
        }
      }
      return image.image_url;
    }

    // Handle relative paths
    return `${apiOrigin}${image.image_url}`;
  };

  return (
    <div className="property-list">


      <div className="property-grid slide-in-right">
        {properties.map((property) => (
          <div key={property.id} className="property-card-wrapper">
            {isAdmin && (
              <Link
                to={`/properties/edit/${property.id}`}
                className="edit-property-btn"
                title="Edit Property"
              >
                <FaEdit />
              </Link>
            )}
            <Link
              to={`/properties/${property.id}`}
              className="property-card"
            >
              {property.images && property.images.length > 0 && (
                <div className="property-image">
                  <img
                    src={getImageUrl(property.images.find(img => img.is_cover) || property.images[0])}
                    alt={property.project_name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="property-info">
                <h3>{property.project_name}</h3>
                <p className="property-price">
                  ₹{property.base_price_per_sqft?.toLocaleString()}/sqft
                </p>
                <p className="property-bhk">{property.available_bhk}</p>
                <div className="property-meta">
                  <span className="property-units">
                    <FaBuilding /> {property.total_units} units
                  </span>
                  <span className="property-views">
                    <FaEye /> {property.view_count} views
                  </span>
                </div>
                {property.top_USP && (
                  <p className="property-usp">{property.top_USP}</p>
                )}
              </div>
            </Link>
          </div>
        ))}
      </div>

      {properties.length === 0 && (
        <div className="no-properties">
          <div className="no-properties-icon">
            <FaHome />
          </div>
          <h3>No Properties Found</h3>
          <p>No properties match your current filters.</p>
        </div>
      )}

      {pagination && pagination.total_pages > 1 && (
        <div className="pagination">
          <button
            className="pagination-button"
            disabled={!pagination.has_prev}
            onClick={() => fetchProperties({ page: pagination.current_page - 1 })}
          >
            <FaChevronLeft /> Previous
          </button>

          <span className="pagination-info">
            Page {pagination.current_page} of {pagination.total_pages}
          </span>

          <button
            className="pagination-button"
            disabled={!pagination.has_next}
            onClick={() => fetchProperties({ page: pagination.current_page + 1 })}
          >
            Next <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}

export default PropertyList;
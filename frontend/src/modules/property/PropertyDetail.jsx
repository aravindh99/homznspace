import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { propertyAPI, API_BASE_URL } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { FaArrowLeft, FaBed, FaRulerCombined, FaBuilding, FaPhone, FaUserTie, FaMapMarkerAlt } from 'react-icons/fa';
import './PropertyDetail.css';



function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      setIsLoading(true);
      const response = await propertyAPI.getProperty(id);
      if (response.success) {
        setProperty(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load property details');
    } finally {
      setIsLoading(false);
    }
  };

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

  if (isLoading) {
    return (
      <div className="property-detail-loading">
        <LoadingSpinner size="large" />
        <p>Loading details...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="property-detail-error">
        <h2>Error Loading Property</h2>
        <p>{error || 'Property not found'}</p>
        <button onClick={() => navigate('/properties')} className="back-button">
          Back to List
        </button>
      </div>
    );
  }

  const sortedImages = property.images?.sort((a, b) => a.sort_order - b.sort_order) || [];

  return (
    <div className="property-detail-container fade-in">
      <button onClick={() => navigate('/properties')} className="back-link">
        <FaArrowLeft /> Back to Properties
      </button>

      <div className="property-header">
        <div>
          <h1 className="property-title">{property.project_name}</h1>
          <p className="property-location">
            <FaMapMarkerAlt /> Premium Property Listing
          </p>
        </div>
        <div className="property-price-main">
          <span className="price-label">Base Price</span>
          <span className="price-value">₹{property.base_price_per_sqft?.toLocaleString()}/sqft</span>
        </div>
      </div>

      <div className="property-content-grid">
        {/* Left Column: Images & Key Details */}
        <div className="property-left-col">
          {/* Image Gallery */}
          {sortedImages.length > 0 && (
            <div className="property-gallery">
              <div className="main-image">
                <img
                  src={getImageUrl(sortedImages[activeImage])}
                  alt={property.project_name}
                />
              </div>
              <div className="thumbnail-list">
                {sortedImages.map((img, index) => (
                  <button
                    key={img.id}
                    className={`thumbnail ${activeImage === index ? 'active' : ''}`}
                    onClick={() => setActiveImage(index)}
                  >
                    <img src={getImageUrl(img)} alt={`View ${index + 1}`} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Additional Details */}
          <div className="detail-card">
            <h2><FaBuilding /> Project Overview</h2>
            <div className="specs-grid">
              <div className="spec-item">
                <span className="spec-label">Total Units</span>
                <span className="spec-value">{property.total_units}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Land Area</span>
                <span className="spec-value">{property.total_land_acres} Acres</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Project Height</span>
                <span className="spec-value">{property.project_height || 'N/A'}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Possession</span>
                <span className="spec-value">
                  {property.possession_month && property.possession_year
                    ? `${property.possession_month}/${property.possession_year}`
                    : 'Ready to Move'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing & Contact */}
        <div className="property-right-col">
          {/* Configuration Card */}
          <div className="detail-card highlight-card">
            <h2>Configuration</h2>
            <div className="config-item">
              <div className="config-icon"><FaBed /></div>
              <div className="config-info">
                <span>Available BHK</span>
                <strong>{property.available_bhk}</strong>
              </div>
            </div>
            <div className="config-item">
              <div className="config-icon"><FaRulerCombined /></div>
              <div className="config-info">
                <span>Unit Sizes</span>
                <strong>{property.unit_size_sqft ? `${property.unit_size_sqft} sqft` : 'Various'}</strong>
              </div>
            </div>
          </div>

          {/* Pricing Card */}
          <div className="detail-card">
            <h2>Financials</h2>
            <div className="price-row">
              <span>Price Range</span>
              <strong>₹{property.all_price_per_sqft_from?.toLocaleString()} - {property.all_price_per_sqft_to?.toLocaleString()} /sqft</strong>
            </div>
            {property.total_ticket_price_from && (
              <div className="price-row">
                <span>Ticket Price</span>
                <strong>₹{property.total_ticket_price_from?.toLocaleString()} - {property.total_ticket_price_to?.toLocaleString()}</strong>
              </div>
            )}
            <div className="price-row">
              <span>GST</span>
              <strong>{property.gst_percentage}%</strong>
            </div>
          </div>

          {/* USP & Offers */}
          {(property.top_USP || property.current_offers) && (
            <div className="detail-card">
              <h2>Highlights</h2>
              {property.top_USP && (
                <div className="highlight-box usp">
                  <h3>🌟 Top USP</h3>
                  <p>{property.top_USP}</p>
                </div>
              )}
              {property.current_offers && (
                <div className="highlight-box offer">
                  <h3>🏷️ Current Offers</h3>
                  <p>{property.current_offers}</p>
                </div>
              )}
            </div>
          )}

          {/* Contact Card */}
          <div className="detail-card contact-card">
            <h2>Sales Contact</h2>
            <div className="contact-info">
              <div className="contact-person">
                <FaUserTie />
                <div>
                  <span className="label">Sales Person</span>
                  <strong>{property.sales_person_name || 'N/A'}</strong>
                </div>
              </div>
              {property.sales_person_contact_no && (
                <div className="contact-person">
                  <FaPhone />
                  <div>
                    <span className="label">Contact</span>
                    <strong>{property.sales_person_contact_no}</strong>
                  </div>
                </div>
              )}
              <div className="bank-info">
                <span className="label">Bank Assistance</span>
                <p>{property.bank_assistance || 'Available via major banks'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetail;
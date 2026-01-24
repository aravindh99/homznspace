import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { propertyAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import './PropertyForm.css';

function PropertyForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [images, setImages] = useState([]); // New images to upload
  const [previewUrls, setPreviewUrls] = useState([]);
  const [existingImages, setExistingImages] = useState([]); // Existing images from backend

  const [formData, setFormData] = useState({
    project_name: '',
    total_land_acres: '',
    total_land_sqft: '',
    total_units: '',
    available_bhk: '',
    unit_size_sqft: '',
    base_price_per_sqft: '',
    all_price_per_sqft_from: '',
    all_price_per_sqft_to: '',
    total_ticket_price_from: '',
    total_ticket_price_to: '',
    project_height: '',
    floor_rise_charge_per_floor: '',
    top_USP: '',
    gst_percentage: '',
    possession_year: '',
    possession_month: '',
    bank_assistance: '',
    current_offers: '',
    sales_person_name: '',
    sales_person_contact_no: '',
    notes: '',
  });

  useEffect(() => {
    if (isEditMode) {
      fetchPropertyDetails();
    }
  }, [id]);

  const fetchPropertyDetails = async () => {
    try {
      setIsLoading(true);
      const response = await propertyAPI.getProperty(id);
      if (response.success) {
        const data = response.data;
        // Populate form data
        setFormData({
          project_name: data.project_name || '',
          total_land_acres: data.total_land_acres || '',
          total_land_sqft: data.total_land_sqft || '',
          total_units: data.total_units || '',
          available_bhk: data.available_bhk || '',
          unit_size_sqft: data.unit_size_sqft || '',
          base_price_per_sqft: data.base_price_per_sqft || '',
          all_price_per_sqft_from: data.all_price_per_sqft_from || '',
          all_price_per_sqft_to: data.all_price_per_sqft_to || '',
          total_ticket_price_from: data.total_ticket_price_from || '',
          total_ticket_price_to: data.total_ticket_price_to || '',
          project_height: data.project_height || '',
          floor_rise_charge_per_floor: data.floor_rise_charge_per_floor || '',
          top_USP: data.top_USP || '',
          gst_percentage: data.gst_percentage || '',
          possession_year: data.possession_year || '',
          possession_month: data.possession_month || '',
          bank_assistance: data.bank_assistance || '',
          current_offers: data.current_offers || '',
          sales_person_name: data.sales_person_name || '',
          sales_person_contact_no: data.sales_person_contact_no || '',
          notes: data.notes || '',
        });
        setExistingImages(data.images || []);
      }
    } catch (err) {
      setError('Failed to fetch property details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(prev => [...prev, ...files]);

    // Create preview URLs
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...newPreviews]);
  };

  const removeNewImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => {
      // Revoke URL to prevent memory leaks
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingImage = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    try {
      await propertyAPI.deleteImage(id, imageId);
      setExistingImages(prev => prev.filter(img => img.id !== imageId));
    } catch (err) {
      alert('Failed to delete image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isEditMode) {
        // Sanitize data -> remove empty strings
        const cleanData = {};
        Object.keys(formData).forEach(key => {
          if (formData[key] !== '' && formData[key] !== null && formData[key] !== undefined) {
            cleanData[key] = formData[key];
          }
        });

        // Update Fields
        await propertyAPI.updateProperty(id, cleanData);

        // Upload New Images if any
        if (images.length > 0) {
          const imageFormData = new FormData();
          images.forEach(image => {
            imageFormData.append('images', image);
          });
          // We enabled upload.array on the backend for this endpoint now
          await propertyAPI.addImage(id, imageFormData);
        }

      } else {
        // Create Mode
        const data = new FormData();
        Object.keys(formData).forEach(key => {
          if (formData[key] !== null && formData[key] !== '') {
            data.append(key, formData[key]);
          }
        });
        images.forEach(image => {
          data.append('images', image);
        });
        await propertyAPI.createProperty(data);
      }

      navigate('/properties');
    } catch (err) {
      setError(err.message || `Failed to ${isEditMode ? 'update' : 'create'} property`);
      setIsLoading(false);
    }
  };

  const getImageUrl = (image) => {
    if (!image) return '';
    if (image.image_url.startsWith('http')) return image.image_url;
    return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${image.image_url}`;
  };

  return (
    <div className="property-form-container">
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="property-form">
        <div className="form-header-row">
          <h2>{isEditMode ? 'Edit Property' : 'Create New Property'}</h2>
        </div>

        {/* Basic Details */}
        <div className="form-section">
          <h2>Basic Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Project Name *</label>
              <input
                type="text"
                name="project_name"
                value={formData.project_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Total Units *</label>
              <input
                type="number"
                name="total_units"
                value={formData.total_units}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Available BHK *</label>
              <input
                type="text"
                name="available_bhk"
                placeholder="e.g. 2 BHK, 3 BHK"
                value={formData.available_bhk}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Total Land (Acres)</label>
              <input
                type="number"
                step="0.01"
                name="total_land_acres"
                value={formData.total_land_acres}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Unit Size (Sq.ft)</label>
              <input
                type="number"
                name="unit_size_sqft"
                value={formData.unit_size_sqft}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Project Height</label>
              <input
                type="text"
                name="project_height"
                value={formData.project_height}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Pricing Details */}
        <div className="form-section">
          <h2>Pricing</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Base Price / Sq.ft *</label>
              <input
                type="number"
                name="base_price_per_sqft"
                value={formData.base_price_per_sqft}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Price Range From (/sq.ft) *</label>
              <input
                type="number"
                name="all_price_per_sqft_from"
                value={formData.all_price_per_sqft_from}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Price Range To (/sq.ft) *</label>
              <input
                type="number"
                name="all_price_per_sqft_to"
                value={formData.all_price_per_sqft_to}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Ticket Price From</label>
              <input
                type="number"
                name="total_ticket_price_from"
                value={formData.total_ticket_price_from}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Ticket Price To</label>
              <input
                type="number"
                name="total_ticket_price_to"
                value={formData.total_ticket_price_to}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>GST Percentage</label>
              <input
                type="number"
                step="0.01"
                name="gst_percentage"
                value={formData.gst_percentage}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Possession & Sales */}
        <div className="form-section">
          <h2>Possession & Sales Info</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Possession Year</label>
              <input
                type="number"
                name="possession_year"
                placeholder="YYYY"
                value={formData.possession_year}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Possession Month</label>
              <select
                name="possession_month"
                value={formData.possession_month}
                onChange={handleChange}
              >
                <option value="">Select Month</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Sales Person Name</label>
              <input
                type="text"
                name="sales_person_name"
                value={formData.sales_person_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Contact Number</label>
              <input
                type="number"
                name="sales_person_contact_no"
                value={formData.sales_person_contact_no}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group full-width">
            <label>Top USP</label>
            <textarea
              name="top_USP"
              value={formData.top_USP}
              onChange={handleChange}
              rows="3"
            />
          </div>
          <div className="form-group full-width">
            <label>Current Offers</label>
            <textarea
              name="current_offers"
              value={formData.current_offers}
              onChange={handleChange}
              rows="3"
            />
          </div>
          <div className="form-group full-width">
            <label>Bank Assistance</label>
            <textarea
              name="bank_assistance"
              value={formData.bank_assistance}
              onChange={handleChange}
              rows="3"
            />
          </div>
        </div>

        {/* Images */}
        <div className="form-section">
          <h2>Property Images</h2>

          {/* Existing Images (Edit Mode) */}
          {isEditMode && existingImages.length > 0 && (
            <div className="existing-images-section">
              <h3>Current Images</h3>
              <div className="image-previews">
                {existingImages.map((img) => (
                  <div key={img.id} className="preview-item">
                    <img src={getImageUrl(img)} alt="Property" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(img.id)}
                      className="remove-image-btn"
                      title="Delete Image"
                    >
                      ×
                    </button>
                    {img.is_cover && <span className="cover-badge">Cover</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="image-upload-container">
            <h3>{isEditMode ? 'Add New Images' : 'Upload Images'}</h3>
            <input
              type="file"
              id="image-input"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="hidden-input"
            />
            <label htmlFor="image-input" className="upload-label">
              <div className="upload-icon">📸</div>
              <span>Click to Upload</span>
              <small>Supported formats: JPG, PNG, WEBP</small>
            </label>
          </div>

          {previewUrls.length > 0 && (
            <div className="image-previews">
              {previewUrls.map((url, index) => (
                <div key={index} className="preview-item">
                  <img src={url} alt={`Preview ${index + 1}`} />
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="remove-image-btn"
                  >
                    ×
                  </button>
                  {!isEditMode && index === 0 && <span className="cover-badge">Cover</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate('/properties')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="submit-button"
            disabled={isLoading}
          >
            {isLoading ? <LoadingSpinner size="small" /> : (isEditMode ? 'Update Property' : 'Create Property')}
          </button>
        </div>
      </form>
    </div>
  );
}

export default PropertyForm;
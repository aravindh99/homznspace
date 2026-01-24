import PropertyService from './property.service.js';
import asyncHandler from '../../shared/asyncHandler.js';
import AppError from '../../shared/appError.js';

// CRUD Operations
export const createProperty = asyncHandler(async (req, res) => {
  const propertyData = req.body;
  const userId = req.user.id;

  // Validate admin role
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can create properties', 403);
  }

  // Handle uploaded images
  if (req.files && req.files.length > 0) {
    propertyData.images = req.files.map((file, index) => ({
      image_url: `/uploads/properties/${file.filename}`,
      is_cover: index === 0, // First image is cover by default
      sort_order: index
    }));
  }

  const property = await PropertyService.createProperty(propertyData, userId);

  res.status(201).json({
    success: true,
    data: property
  });
});

export const getProperties = asyncHandler(async (req, res) => {
  const filters = req.query;
  const pagination = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 10
  };

  const result = await PropertyService.getProperties(filters, pagination, req.user.id);

  res.json({
    success: true,
    data: result
  });
});

export const getPropertyById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const property = await PropertyService.getPropertyById(parseInt(id), userId);

  res.json({
    success: true,
    data: property
  });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  const userId = req.user.id;

  // Validate admin role
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can update properties', 403);
  }

  const property = await PropertyService.updateProperty(parseInt(id), updateData, userId);

  res.json({
    success: true,
    data: property
  });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Validate admin role
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can delete properties', 403);
  }

  const result = await PropertyService.deleteProperty(parseInt(id), userId);

  res.json({
    success: true,
    data: result
  });
});

// Search & Filtering
export const searchProperties = asyncHandler(async (req, res) => {
  const searchCriteria = req.query;
  const userId = req.user.id;

  const properties = await PropertyService.searchProperties(searchCriteria, userId);

  res.json({
    success: true,
    data: {
      properties,
      total_count: properties.length
    }
  });
});



// Analytics
export const getPropertyAnalytics = asyncHandler(async (req, res) => {
  const dateRange = req.query;

  // Only admins can access analytics
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can access analytics', 403);
  }

  const analytics = await PropertyService.getPropertyAnalytics(dateRange);

  res.json({
    success: true,
    data: analytics
  });
});

export const getMostViewedProperties = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;

  const properties = await PropertyService.getMostViewedProperties(limit);

  res.json({
    success: true,
    data: properties
  });
});

export const trackPropertyView = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await PropertyService.trackPropertyView(parseInt(id), userId);

  res.json({
    success: true,
    data: result
  });
});

// Image Management
export const addPropertyImage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Validate admin role
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can manage property images', 403);
  }

  if (!req.files || req.files.length === 0) {
    throw new AppError('Please upload at least one image', 400);
  }

  const uploadedImages = [];

  // Process each uploaded file
  for (const [index, file] of req.files.entries()) {
    const imageData = {
      image_url: `/uploads/properties/${file.filename}`,
      is_cover: false, // Default to false for added images unless specified?
      // Logic for sort_order handled in service or we pass it? 
      // Service calculates it if missing.
    };

    // Call service for each image
    const image = await PropertyService.addPropertyImage(parseInt(id), imageData, userId);
    uploadedImages.push(image);
  }

  res.status(201).json({
    success: true,
    data: uploadedImages
  });
});

export const getPropertyImages = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const property = await PropertyService.getPropertyById(parseInt(id), req.user.id);

  res.json({
    success: true,
    data: property.images
  });
});

export const updatePropertyImage = asyncHandler(async (req, res) => {
  const { id, imageId } = req.params;
  const updateData = req.body;
  const userId = req.user.id;

  // Validate admin role
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can manage property images', 403);
  }

  const image = await PropertyService.updatePropertyImage(
    parseInt(id),
    parseInt(imageId),
    updateData,
    userId
  );

  res.json({
    success: true,
    data: image
  });
});

export const deletePropertyImage = asyncHandler(async (req, res) => {
  const { id, imageId } = req.params;
  const userId = req.user.id;

  // Validate admin role
  if (req.user.role !== 'super_admin') {
    throw new AppError('Only admins can manage property images', 403);
  }

  const result = await PropertyService.deletePropertyImage(
    parseInt(id),
    parseInt(imageId),
    userId
  );

  res.json({
    success: true,
    data: result
  });
});
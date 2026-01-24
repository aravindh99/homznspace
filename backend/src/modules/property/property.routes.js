import express from 'express';
import {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  searchProperties,
  getPropertyAnalytics,
  getMostViewedProperties,
  trackPropertyView,
  addPropertyImage,
  getPropertyImages,
  updatePropertyImage,
  deletePropertyImage
} from './property.controller.js';
import { protect } from '../../shared/middlewares/auth.js';
import { restrictTo } from '../../shared/middlewares/role.js';

import upload from '../../shared/middlewares/upload.js';

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// Property CRUD routes
router.route('/')
  .post(restrictTo('super_admin'), upload.array('images', 10), createProperty)  // Only admins can create
  .get(getProperties);  // All authenticated users can list

router.route('/search')
  .get(searchProperties);  // Advanced search endpoint

// Analytics routes (admin only)
router.route('/analytics/dashboard')
  .get(restrictTo('super_admin'), getPropertyAnalytics);

router.route('/analytics/popular')
  .get(getMostViewedProperties);  // All users can see popular properties

// Individual property routes
router.route('/:id')
  .get(getPropertyById)  // All authenticated users can view
  .put(restrictTo('super_admin'), updateProperty)  // Only admins can update
  .delete(restrictTo('super_admin'), deleteProperty);  // Only admins can delete

// Property view tracking
router.route('/:id/view')
  .post(trackPropertyView);  // Track when property is viewed

// Property image management routes
router.route('/:id/images')
  .post(restrictTo('super_admin'), upload.array('images', 10), addPropertyImage)  // Add images (admin only)
  .get(getPropertyImages);  // Get all images for a property

router.route('/:id/images/:imageId')
  .put(restrictTo('super_admin'), updatePropertyImage)  // Update image (admin only)
  .delete(restrictTo('super_admin'), deletePropertyImage);  // Delete image (admin only)

export default router;
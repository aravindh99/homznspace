import { Op } from 'sequelize';
import Property from './property.model.js';
import PropertyImage from './property.image.model.js';
import PropertyViewLog from './property.viewlog.model.js';
import {
  createPropertySchema,
  updatePropertySchema,
  propertyFiltersSchema,
  comparePropertiesSchema
} from './property.validation.js';
import AppError from '../../shared/appError.js';

class PropertyService {
  // CRUD Operations
  async createProperty(propertyData, userId) {
    try {
      // images are handled separately or need to be passed to create options
      const { images, ...data } = propertyData;

      // Validate input data
      const validatedData = createPropertySchema.parse(data);

      // Create property record with transaction
      const property = await Property.create(validatedData);

      // Create images if present
      if (images && images.length > 0) {
        await PropertyImage.bulkCreate(
          images.map(img => ({ ...img, property_id: property.id }))
        );
      }

      // Return created property with all details
      return await this.getPropertyById(property.id, userId);
    } catch (error) {
      if (error.name === 'ZodError') {
        throw new AppError('Property validation failed', 400, error.errors);
      }
      throw error;
    }
  }

  async getProperties(filters, pagination, userId) {
    try {
      // Validate filters
      const validatedFilters = propertyFiltersSchema.parse({ ...filters, ...pagination });

      // Build WHERE clause
      const whereClause = this.buildPropertyFilters(validatedFilters);

      // Calculate offset
      const offset = (validatedFilters.page - 1) * validatedFilters.limit;

      // Build order clause
      const order = [[validatedFilters.sort, validatedFilters.order.toUpperCase()]];

      // Query properties with pagination
      const { count, rows: properties } = await Property.findAndCountAll({
        where: whereClause,
        include: [{
          model: PropertyImage,
          as: 'images',
          attributes: ['id', 'image_url', 'is_cover', 'sort_order'],
          order: [['sort_order', 'ASC']]
        }],
        limit: validatedFilters.limit,
        offset: offset,
        order: order,
        distinct: true
      });

      // Calculate pagination metadata
      const totalPages = Math.ceil(count / validatedFilters.limit);

      return {
        properties,
        pagination: {
          current_page: validatedFilters.page,
          total_pages: totalPages,
          total_count: count,
          limit: validatedFilters.limit,
          has_next: validatedFilters.page < totalPages,
          has_prev: validatedFilters.page > 1
        }
      };
    } catch (error) {
      if (error.name === 'ZodError') {
        throw new AppError('Filter validation failed', 400, error.errors);
      }
      throw error;
    }
  }

  async getPropertyById(id, userId) {
    const property = await Property.findOne({
      where: {
        id,
        is_active: true
      },
      include: [
        {
          model: PropertyImage,
          as: 'images',
          attributes: ['id', 'image_url', 'is_cover', 'sort_order'],
          order: [['sort_order', 'ASC']]
        },
        {
          model: PropertyViewLog,
          as: 'viewLogs',
          attributes: ['id', 'viewed_at'],
          limit: 10,
          order: [['viewed_at', 'DESC']]
        }
      ]
    });

    if (!property) {
      throw new AppError(`Property with ID ${id} not found`, 404);
    }

    return property;
  }

  async updateProperty(id, updateData, userId) {
    try {
      // Validate update data
      const validatedData = updatePropertySchema.parse(updateData);

      // Check if property exists
      const property = await Property.findOne({
        where: { id, is_active: true }
      });

      if (!property) {
        throw new AppError(`Property with ID ${id} not found`, 404);
      }

      // Update property
      await property.update(validatedData);

      // Return updated property with all details
      return await this.getPropertyById(id, userId);
    } catch (error) {
      if (error.name === 'ZodError') {
        throw new AppError('Property validation failed', 400, error.errors);
      }
      throw error;
    }
  }

  async deleteProperty(id, userId) {
    const property = await Property.findOne({
      where: { id, is_active: true }
    });

    if (!property) {
      throw new AppError(`Property with ID ${id} not found`, 404);
    }

    // Soft delete
    await property.update({ is_active: false });

    return {
      message: 'Property deleted successfully',
      property_id: id
    };
  }

  // Search & Filtering
  async searchProperties(searchCriteria, userId) {
    const whereClause = this.buildPropertyFilters(searchCriteria);

    // Add text search if provided
    if (searchCriteria.search) {
      const searchTerm = `%${searchCriteria.search}%`;
      whereClause[Op.or] = [
        { project_name: { [Op.iLike]: searchTerm } },
        { available_bhk: { [Op.iLike]: searchTerm } },
        { top_USP: { [Op.iLike]: searchTerm } },
        { project_height: { [Op.iLike]: searchTerm } }
      ];
    }

    const properties = await Property.findAll({
      where: whereClause,
      include: [{
        model: PropertyImage,
        as: 'images',
        attributes: ['id', 'image_url', 'is_cover', 'sort_order'],
        where: { is_cover: true },
        required: false
      }],
      order: [['priority_score', 'DESC'], ['view_count', 'DESC']],
      limit: 50 // Limit search results
    });

    return properties;
  }



  // Analytics
  async getPropertyAnalytics(dateRange) {
    const startDate = dateRange?.start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = dateRange?.end_date || new Date();

    // Most viewed properties
    const mostViewed = await Property.findAll({
      where: { is_active: true },
      include: [{
        model: PropertyImage,
        as: 'images',
        attributes: ['image_url'],
        where: { is_cover: true },
        required: false
      }],
      order: [['view_count', 'DESC']],
      limit: 10,
      attributes: ['id', 'project_name', 'view_count']
    });

    // Total counts
    const totalProperties = await Property.count({ where: { is_active: true } });
    const totalViews = await PropertyViewLog.count({
      where: {
        viewed_at: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    return {
      most_viewed: mostViewed,
      total_properties: totalProperties,
      total_views_period: totalViews,
      period: { start_date: startDate, end_date: endDate }
    };
  }

  async getMostViewedProperties(limit = 10) {
    return await Property.findAll({
      where: { is_active: true },
      include: [{
        model: PropertyImage,
        as: 'images',
        attributes: ['image_url'],
        where: { is_cover: true },
        required: false
      }],
      order: [['view_count', 'DESC']],
      limit,
      attributes: ['id', 'project_name', 'view_count', 'base_price_per_sqft']
    });
  }

  async trackPropertyView(propertyId, userId) {
    // Check if property exists
    const property = await Property.findOne({
      where: { id: propertyId, is_active: true }
    });

    if (!property) {
      throw new AppError(`Property with ID ${propertyId} not found`, 404);
    }

    // Prevent duplicate counting (within last 5 minutes)
    const recentView = await PropertyViewLog.findOne({
      where: {
        property_id: propertyId,
        viewed_at: {
          [Op.gte]: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
        }
      }
    });

    if (!recentView) {
      // Increment view count and log view
      await Promise.all([
        property.increment('view_count'),
        PropertyViewLog.create({
          property_id: propertyId,
          viewed_at: new Date()
        })
      ]);
    }

    return {
      property_id: propertyId,
      new_view_count: property.view_count + (recentView ? 0 : 1),
      view_logged: !recentView
    };
  }

  // Image Management
  async addPropertyImage(propertyId, imageData, userId) {
    // Check if property exists
    const property = await Property.findOne({
      where: { id: propertyId, is_active: true }
    });

    if (!property) {
      throw new AppError(`Property with ID ${propertyId} not found`, 404);
    }

    // Handle cover image logic
    if (imageData.is_cover) {
      await PropertyImage.update(
        { is_cover: false },
        { where: { property_id: propertyId } }
      );
    }

    // Set sort order if not provided
    if (!imageData.sort_order) {
      const maxOrder = await PropertyImage.max('sort_order', {
        where: { property_id: propertyId }
      });
      imageData.sort_order = (maxOrder || 0) + 1;
    }

    const image = await PropertyImage.create({
      property_id: propertyId,
      ...imageData
    });

    return image;
  }

  async updatePropertyImage(propertyId, imageId, updateData, userId) {
    const image = await PropertyImage.findOne({
      where: {
        id: imageId,
        property_id: propertyId
      }
    });

    if (!image) {
      throw new AppError('Property image not found', 404);
    }

    // Handle cover image switching
    if (updateData.is_cover) {
      await PropertyImage.update(
        { is_cover: false },
        { where: { property_id: propertyId, id: { [Op.ne]: imageId } } }
      );
    }

    await image.update(updateData);
    return image;
  }

  async deletePropertyImage(propertyId, imageId, userId) {
    const image = await PropertyImage.findOne({
      where: {
        id: imageId,
        property_id: propertyId
      }
    });

    if (!image) {
      throw new AppError('Property image not found', 404);
    }

    // If deleting cover image, set another as cover
    if (image.is_cover) {
      const nextImage = await PropertyImage.findOne({
        where: {
          property_id: propertyId,
          id: { [Op.ne]: imageId }
        },
        order: [['sort_order', 'ASC']]
      });

      if (nextImage) {
        await nextImage.update({ is_cover: true });
      }
    }

    await image.destroy();

    return {
      message: 'Property image deleted successfully',
      image_id: imageId
    };
  }

  // Utility Methods
  buildPropertyFilters(filters) {
    const whereClause = { is_active: true };

    // Price filtering
    if (filters.price_min || filters.price_max) {
      whereClause.base_price_per_sqft = {};
      if (filters.price_min) whereClause.base_price_per_sqft[Op.gte] = filters.price_min;
      if (filters.price_max) whereClause.base_price_per_sqft[Op.lte] = filters.price_max;
    }

    // Ticket price filtering
    if (filters.ticket_price_min || filters.ticket_price_max) {
      if (filters.ticket_price_min) {
        whereClause.total_ticket_price_to = { [Op.gte]: filters.ticket_price_min };
      }
      if (filters.ticket_price_max) {
        whereClause.total_ticket_price_from = { [Op.lte]: filters.ticket_price_max };
      }
    }

    // BHK filtering
    if (filters.bhk) {
      const bhkArray = Array.isArray(filters.bhk) ? filters.bhk : [filters.bhk];
      whereClause[Op.or] = bhkArray.map(bhk => ({
        available_bhk: { [Op.iLike]: `%${bhk}%` }
      }));
    }

    // Size filtering
    if (filters.size_min || filters.size_max) {
      whereClause.unit_size_sqft = {};
      if (filters.size_min) whereClause.unit_size_sqft[Op.gte] = filters.size_min;
      if (filters.size_max) whereClause.unit_size_sqft[Op.lte] = filters.size_max;
    }

    // Units filtering
    if (filters.units_min || filters.units_max) {
      whereClause.total_units = {};
      if (filters.units_min) whereClause.total_units[Op.gte] = filters.units_min;
      if (filters.units_max) whereClause.total_units[Op.lte] = filters.units_max;
    }

    // Possession year filtering
    if (filters.possession_year) {
      whereClause.possession_year = filters.possession_year;
    }

    return whereClause;
  }

  calculateComparisonDifferences(properties) {
    const prices = properties.map(p => p.base_price_per_sqft).filter(Boolean);
    const sizes = properties.map(p => p.unit_size_sqft).filter(Boolean);
    const units = properties.map(p => p.total_units);

    return {
      price_range: {
        min: Math.min(...prices),
        max: Math.max(...prices),
        cheapest_property_id: properties.find(p => p.base_price_per_sqft === Math.min(...prices))?.id,
        most_expensive_property_id: properties.find(p => p.base_price_per_sqft === Math.max(...prices))?.id
      },
      size_range: sizes.length > 0 ? {
        min: Math.min(...sizes),
        max: Math.max(...sizes),
        smallest_property_id: properties.find(p => p.unit_size_sqft === Math.min(...sizes))?.id,
        largest_property_id: properties.find(p => p.unit_size_sqft === Math.max(...sizes))?.id
      } : null,
      units_range: {
        min: Math.min(...units),
        max: Math.max(...units),
        smallest_project_id: properties.find(p => p.total_units === Math.min(...units))?.id,
        largest_project_id: properties.find(p => p.total_units === Math.max(...units))?.id
      }
    };
  }
}

export default new PropertyService();
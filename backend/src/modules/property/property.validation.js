import { z } from 'zod';

// Property creation schema
export const createPropertySchema = z.object({
  project_name: z.string().min(3).max(255),
  total_land_acres: z.coerce.number().positive().nullable().optional(),
  total_land_sqft: z.coerce.number().int().positive().nullable().optional(),
  total_units: z.coerce.number().int().positive(),
  available_bhk: z.string(),
  unit_size_sqft: z.coerce.number().int().positive().nullable().optional(),
  base_price_per_sqft: z.coerce.number().int().positive(),
  all_price_per_sqft_from: z.coerce.number().int().positive(),
  all_price_per_sqft_to: z.coerce.number().int().positive(),
  total_ticket_price_from: z.coerce.number().int().positive().nullable().optional(),
  total_ticket_price_to: z.coerce.number().int().positive().nullable().optional(),
  project_height: z.string().nullable().optional(),
  floor_rise_charge_per_floor: z.string().nullable().optional(),
  top_USP: z.string().nullable().optional(),
  gst_percentage: z.coerce.number().min(0).max(100).nullable().optional(),
  possession_year: z.coerce.number().int().min(2024).max(2030).nullable().optional(),
  possession_month: z.coerce.number().int().min(1).max(12).nullable().optional(),
  bank_assistance: z.string().nullable().optional(),
  current_offers: z.string().nullable().optional(),
  sales_person_name: z.string().nullable().optional(),
  sales_person_contact_no: z.coerce.string().nullable().optional(),
  priority_score: z.coerce.number().int().min(0).max(100).default(0),
  notes: z.string().nullable().optional()
});

// Property update schema (all fields optional)
export const updatePropertySchema = createPropertySchema.partial();

// Property filters schema for search/filtering
export const propertyFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  price_min: z.coerce.number().positive().optional(),
  price_max: z.coerce.number().positive().optional(),
  ticket_price_min: z.coerce.number().positive().optional(),
  ticket_price_max: z.coerce.number().positive().optional(),
  bhk: z.union([z.string(), z.array(z.string())]).optional(),
  size_min: z.coerce.number().positive().optional(),
  size_max: z.coerce.number().positive().optional(),
  units_min: z.coerce.number().int().positive().optional(),
  units_max: z.coerce.number().int().positive().optional(),
  possession_year: z.coerce.number().int().optional(),
  sort: z.enum(['priority_score', 'base_price_per_sqft', 'view_count', 'created_at']).default('priority_score'),
  order: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().min(2).optional()
});

// Property comparison schema
export const comparePropertiesSchema = z.object({
  property_ids: z.array(z.number().int().positive()).min(2).max(4)
});

// Property image schema
export const propertyImageSchema = z.object({
  image_url: z.string().url(),
  is_cover: z.boolean().default(false),
  sort_order: z.number().int().positive().optional()
});

// Property view tracking schema
export const trackViewSchema = z.object({
  property_id: z.number().int().positive()
});

// Analytics date range schema
export const analyticsDateRangeSchema = z.object({
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  period: z.enum(['day', 'week', 'month', 'year']).default('week')
});
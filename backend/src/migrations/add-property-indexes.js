export async function up(queryInterface, Sequelize) {
  // Add indexes for performance optimization
  await Promise.all([
    // Index on base_price_per_sqft for price filtering
    queryInterface.addIndex('properties', ['base_price_per_sqft'], {
      name: 'idx_properties_price_range'
    }),
    
    // Composite index on ticket price range
    queryInterface.addIndex('properties', ['total_ticket_price_from', 'total_ticket_price_to'], {
      name: 'idx_properties_ticket_price'
    }),
    
    // Index on available_bhk for BHK filtering
    queryInterface.addIndex('properties', ['available_bhk'], {
      name: 'idx_properties_bhk'
    }),
    
    // Index on priority_score (descending) for default sorting
    queryInterface.addIndex('properties', [
      { name: 'priority_score', order: 'DESC' }
    ], {
      name: 'idx_properties_priority'
    }),
    
    // Index on is_active for filtering active properties
    queryInterface.addIndex('properties', ['is_active'], {
      name: 'idx_properties_active'
    }),
    
    // Index on property_images.property_id for joins
    queryInterface.addIndex('property_images', ['property_id'], {
      name: 'idx_property_images_property_id'
    }),
    
    // Index on property_view_logs.property_id for joins
    queryInterface.addIndex('property_view_logs', ['property_id'], {
      name: 'idx_property_view_logs_property_id'
    }),
    
    // Index on property_view_logs.viewed_at for date filtering
    queryInterface.addIndex('property_view_logs', ['viewed_at'], {
      name: 'idx_property_view_logs_date'
    })
  ]);
}

export async function down(queryInterface, Sequelize) {
  // Remove indexes in reverse order
  await Promise.all([
    queryInterface.removeIndex('properties', 'idx_properties_price_range'),
    queryInterface.removeIndex('properties', 'idx_properties_ticket_price'),
    queryInterface.removeIndex('properties', 'idx_properties_bhk'),
    queryInterface.removeIndex('properties', 'idx_properties_priority'),
    queryInterface.removeIndex('properties', 'idx_properties_active'),
    queryInterface.removeIndex('property_images', 'idx_property_images_property_id'),
    queryInterface.removeIndex('property_view_logs', 'idx_property_view_logs_property_id'),
    queryInterface.removeIndex('property_view_logs', 'idx_property_view_logs_date')
  ]);
}
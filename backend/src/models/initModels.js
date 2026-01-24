// src/models/initModels.js
import db from "../config/db.js";
import Property from "../modules/property/property.model.js";
import PropertyImage from "../modules/property/property.image.model.js";
import PropertyViewLog from "../modules/property/property.viewlog.model.js";

const initAssociations = () => {
  // Property hasMany PropertyImage relationship
  Property.hasMany(PropertyImage, { 
    foreignKey: 'property_id', 
    as: 'images',
    onDelete: 'CASCADE'
  });
  
  // Property hasMany PropertyViewLog relationship
  Property.hasMany(PropertyViewLog, { 
    foreignKey: 'property_id', 
    as: 'viewLogs',
    onDelete: 'CASCADE'
  });
  
  // PropertyImage belongsTo Property relationship
  PropertyImage.belongsTo(Property, { 
    foreignKey: 'property_id', 
    as: 'property' 
  });
  
  // PropertyViewLog belongsTo Property relationship
  PropertyViewLog.belongsTo(Property, { 
    foreignKey: 'property_id', 
    as: 'property' 
  });
};

initAssociations();

export default db;

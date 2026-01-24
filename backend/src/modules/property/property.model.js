import { DataTypes } from "sequelize";
import db from "../../config/db.js";

const Property = db.define(
  "property",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    project_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },



    total_land_acres: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: true,
    },

    total_land_sqft: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    total_units: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },



    available_bhk: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    unit_size_sqft: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    base_price_per_sqft: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },


    all_price_per_sqft_from: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    all_price_per_sqft_to: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    total_ticket_price_from: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },

    total_ticket_price_to: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },

    project_height: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    floor_rise_charge_per_floor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    top_USP: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    gst_percentage: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
    },

    possession_year: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    possession_month: {
      type: DataTypes.SMALLINT,
      allowNull: true,
    },


    bank_assistance: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    current_offers: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    sales_person_name: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    sales_person_contact_no: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    priority_score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    view_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: "properties",
    underscored: true,
  }
);

export default Property;

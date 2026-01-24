import { DataTypes } from "sequelize";
import db from "../../config/db.js";

const PropertyViewLog = db.define(
  "property_view_log",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    property_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    viewed_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "property_view_logs",
    underscored: true,
    timestamps: false,
  }
);

export default PropertyViewLog;

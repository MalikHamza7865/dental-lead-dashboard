const {
  AREA_VALUES,
  SOURCE_VALUES,
  STATUS_VALUES,
} = require("../utils/constants");

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "Lead",
    {
      clinic_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      doctor_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      whatsapp: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      area: {
        type: DataTypes.ENUM(...AREA_VALUES),
        allowNull: false,
        defaultValue: "Other",
      },
      source: {
        type: DataTypes.ENUM(...SOURCE_VALUES),
        allowNull: false,
        defaultValue: "Manual",
      },
      status: {
        type: DataTypes.ENUM(...STATUS_VALUES),
        allowNull: false,
        defaultValue: "new",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      website_url: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      follow_up_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      dedupe_key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
    },
    {
      tableName: "leads",
      underscored: true,
      timestamps: true,
    },
  );
};


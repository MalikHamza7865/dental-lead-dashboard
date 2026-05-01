const {
  AREA_VALUES,
  MESSAGE_TONE_VALUES,
  SERVICE_TYPE_VALUES,
} = require("../utils/constants");

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "MessageHistory",
    {
      clinic_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      doctor_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      area: {
        type: DataTypes.ENUM(...AREA_VALUES),
        allowNull: false,
      },
      service_type: {
        type: DataTypes.ENUM(...SERVICE_TYPE_VALUES),
        allowNull: false,
      },
      tone: {
        type: DataTypes.ENUM(...MESSAGE_TONE_VALUES),
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      tableName: "message_history",
      underscored: true,
      timestamps: true,
    },
  );
};


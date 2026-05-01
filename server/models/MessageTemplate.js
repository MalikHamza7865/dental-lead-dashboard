const { MESSAGE_TONE_VALUES } = require("../utils/constants");

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    "MessageTemplate",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      tone: {
        type: DataTypes.ENUM(...MESSAGE_TONE_VALUES),
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: "message_templates",
      underscored: true,
      timestamps: true,
    },
  );
};


const {
  AREA_VALUES,
  MESSAGE_TONE_VALUES,
  SERVICE_TYPE_VALUES,
} = require("../utils/constants");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("message_history", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      clinic_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      doctor_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      phone: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      area: {
        type: Sequelize.ENUM(...AREA_VALUES),
        allowNull: false,
      },
      service_type: {
        type: Sequelize.ENUM(...SERVICE_TYPE_VALUES),
        allowNull: false,
      },
      tone: {
        type: Sequelize.ENUM(...MESSAGE_TONE_VALUES),
        allowNull: false,
      },
      message: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("message_history");
  },
};


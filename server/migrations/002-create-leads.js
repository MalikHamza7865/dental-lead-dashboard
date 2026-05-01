const {
  AREA_VALUES,
  SOURCE_VALUES,
  STATUS_VALUES,
} = require("../utils/constants");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("leads", {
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
        allowNull: true,
      },
      phone: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      whatsapp: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      address: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      area: {
        type: Sequelize.ENUM(...AREA_VALUES),
        allowNull: false,
        defaultValue: "Other",
      },
      source: {
        type: Sequelize.ENUM(...SOURCE_VALUES),
        allowNull: false,
        defaultValue: "Manual",
      },
      status: {
        type: Sequelize.ENUM(...STATUS_VALUES),
        allowNull: false,
        defaultValue: "new",
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      website_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      follow_up_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      dedupe_key: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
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
    await queryInterface.dropTable("leads");
  },
};


const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const db = {
  Sequelize,
  sequelize,
};

db.User = require("./User")(sequelize, DataTypes);
db.Lead = require("./Lead")(sequelize, DataTypes);
db.MessageTemplate = require("./MessageTemplate")(sequelize, DataTypes);
db.MessageHistory = require("./MessageHistory")(sequelize, DataTypes);
db.ActivityLog = require("./ActivityLog")(sequelize, DataTypes);

module.exports = db;


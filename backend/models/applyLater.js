const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const ApplyLater = sequelize.define("applyLater", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  companyName: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  applyLink: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  applied: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
});

module.exports = ApplyLater;

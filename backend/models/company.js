const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Company = sequelize.define("company", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  companyName: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  companySize: {
    type: Sequelize.INTEGER,
  },
  industry: {
    type: Sequelize.STRING,
  },
  contactDetails: {
    type: Sequelize.STRING,
  },
  note: {
    type: Sequelize.TEXT,
  },
});

module.exports = Company;

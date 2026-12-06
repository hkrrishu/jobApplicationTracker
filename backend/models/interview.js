const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Interview = sequelize.define("interview", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  companyName: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  interviewDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
  },
  post: {
    type: Sequelize.STRING,
    allowNull: false,
  },
});

module.exports = Interview;

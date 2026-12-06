
const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Application = sequelize.define("application", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  companyName: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  post: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  applyDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
  },
  status: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: "Applied",
  },
  note: {
    type: Sequelize.TEXT,
  },
  attachments: {
    type: Sequelize.STRING,
  },
});

module.exports = Application;

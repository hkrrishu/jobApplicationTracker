const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Offer = sequelize.define("offer", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  companyName: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  lastDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
  },
  post: {
    type: Sequelize.STRING,
    allowNull: false,
  },
});

module.exports = Offer;

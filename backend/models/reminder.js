const Sequelize = require("sequelize");
const sequelize = require("../util/database");

const Reminder = sequelize.define("reminder", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  reminderDate: {
    type: Sequelize.DATEONLY,
    allowNull: false,
  },
  note: {
    type: Sequelize.TEXT,
    allowNull: false,
  },
  isSent: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
});

module.exports = Reminder;

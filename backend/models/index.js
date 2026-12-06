
const User = require("./user");
const Application = require("./application");
const ApplyLater = require("./applyLater");
const Company = require("./company");
const Interview = require("./interview");
const Note = require("./note");
const Offer = require("./offer");
const Reminder = require("./reminder");

User.hasMany(Application, {
  foreignKey: "userId",
  onDelete: "CASCADE",
});

Application.belongsTo(User, {
  foreignKey: "userId",
});

const userModels = [ApplyLater, Company, Interview, Note, Offer, Reminder];

userModels.forEach((model) => {
  User.hasMany(model, {
    foreignKey: "userId",
    onDelete: "CASCADE",
  });

  model.belongsTo(User, {
    foreignKey: "userId",
  });
});

module.exports = { User, Application, ApplyLater, Company, Interview, Note, Offer, Reminder };


const User = require("./user");
const Application = require("./application");

User.hasMany(Application, {
  foreignKey: "userId",
  onDelete: "CASCADE",
});

Application.belongsTo(User, {
  foreignKey: "userId",
});

module.exports = { User, Application };

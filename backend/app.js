require("dotenv").config();
require("./models");

const express = require("express");
const cors = require("cors");
const sequelize = require("./util/database");
const userRoute = require("./routes/userRoute");
const applicationRoute = require("./routes/applicationRoute");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/user", userRoute);
app.use("/applications", applicationRoute);

const PORT = process.env.PORT || 3000;

sequelize
  .sync()
  .then(() => {
    console.log("Database connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => console.log(err));
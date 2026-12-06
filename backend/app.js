require("dotenv").config();
require("./models");

const express = require("express");
const cors = require("cors");
const sequelize = require("./util/database");
const userRoute = require("./routes/userRoute");
const applicationRoute = require("./routes/applicationRoute");
const applyLaterRoute = require("./routes/applyLaterRoute");
const companyRoute = require("./routes/companyRoute");
const interviewRoute = require("./routes/interviewRoute");
const noteRoute = require("./routes/noteRoute");
const offerRoute = require("./routes/offerRoute");
const reminderRoute = require("./routes/reminderRoute");
const startReminderWorker = require("./services/cronService");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/user", userRoute);
app.use("/applications", applicationRoute);
app.use("/applyLater", applyLaterRoute);
app.use("/companies", companyRoute);
app.use("/interviews", interviewRoute);
app.use("/notes", noteRoute);
app.use("/offers", offerRoute);
app.use("/reminders", reminderRoute);

const PORT = process.env.PORT || 3000;

sequelize
  .sync()
  .then(() => {
    console.log("Database connected successfully");
    startReminderWorker();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => console.log(err));

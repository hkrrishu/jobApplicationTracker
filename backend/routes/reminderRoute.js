const express = require("express");
const reminderController = require("../controllers/reminderController");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, reminderController.addReminder);
router.get("/", authenticate, reminderController.getReminders);
router.get("/:id", authenticate, reminderController.getReminder);
router.put("/:id", authenticate, reminderController.updateReminder);
router.delete("/:id", authenticate, reminderController.deleteReminder);

module.exports = router;

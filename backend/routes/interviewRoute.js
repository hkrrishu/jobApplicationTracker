const express = require("express");
const interviewController = require("../controllers/interviewController");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, interviewController.addInterview);
router.get("/", authenticate, interviewController.getInterviews);
router.get("/:id", authenticate, interviewController.getInterview);
router.put("/:id", authenticate, interviewController.updateInterview);
router.delete("/:id", authenticate, interviewController.deleteInterview);

module.exports = router;

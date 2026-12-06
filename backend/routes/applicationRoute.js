
const express = require("express");
const router = express.Router();

const applicationController = require("../controllers/applicationController");
const authenticate = require("../middleware/auth");

router.post("/add", authenticate, applicationController.addApplication);

router.get("/all", authenticate, applicationController.getApplications);

router.get("/:id", authenticate, applicationController.getApplication);

router.put("/:id", authenticate, applicationController.updateApplication);

router.delete("/:id", authenticate, applicationController.deleteApplication);

module.exports = router;

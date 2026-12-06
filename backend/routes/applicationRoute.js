
const express = require("express");
const router = express.Router();

const applicationController = require("../controllers/applicationController");
const authenticate = require("../middleware/auth");
const { upload, handleUploadError } = require("../middleware/upload");

router.post(
  "/add",
  authenticate,
  upload.single("attachments"),
  handleUploadError,
  applicationController.addApplication,
);

router.get("/all", authenticate, applicationController.getApplications);

router.get("/:id/attachment", authenticate, applicationController.getApplicationAttachment);

router.get("/:id", authenticate, applicationController.getApplication);

router.put(
  "/:id",
  authenticate,
  upload.single("attachments"),
  handleUploadError,
  applicationController.updateApplication,
);

router.delete("/:id", authenticate, applicationController.deleteApplication);

module.exports = router;

const express = require("express");
const applyLaterController = require("../controllers/applyLaterController");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, applyLaterController.addApplyLater);
router.get("/", authenticate, applyLaterController.getApplyLaters);
router.get("/:id", authenticate, applyLaterController.getApplyLater);
router.put("/:id", authenticate, applyLaterController.updateApplyLater);
router.delete("/:id", authenticate, applyLaterController.deleteApplyLater);

module.exports = router;

const express = require("express");
const offerController = require("../controllers/offerController");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, offerController.addOffer);
router.get("/", authenticate, offerController.getOffers);
router.get("/:id", authenticate, offerController.getOffer);
router.put("/:id", authenticate, offerController.updateOffer);
router.delete("/:id", authenticate, offerController.deleteOffer);

module.exports = router;

const express = require("express");
const companyController = require("../controllers/companyController");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, companyController.addCompany);
router.get("/", authenticate, companyController.getCompanies);
router.get("/:id", authenticate, companyController.getCompany);
router.put("/:id", authenticate, companyController.updateCompany);
router.delete("/:id", authenticate, companyController.deleteCompany);

module.exports = router;

const express = require("express");
const noteController = require("../controllers/noteController");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, noteController.addNote);
router.get("/", authenticate, noteController.getNotes);
router.put("/:id", authenticate, noteController.updateNote);
router.delete("/:id", authenticate, noteController.deleteNote);

module.exports = router;

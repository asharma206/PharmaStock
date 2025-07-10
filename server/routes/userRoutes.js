const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/authorizeAdmin");
const UserController = require("../controllers/UserController");

router.get("/", authenticateToken, authorizeAdmin, UserController.getAllUsers);
router.put(
  "/:id",
  authenticateToken,
  authorizeAdmin,
  UserController.updateUser,
);

module.exports = router;

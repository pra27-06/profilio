const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Register & Login
router.post("/register", authController.register);
router.post("/login", authController.login);

// Google OAuth
router.get("/google/status", authController.googleStatus);
router.get("/google", authController.googleStart);
router.get("/google/callback", authController.googleCallback);

module.exports = router;

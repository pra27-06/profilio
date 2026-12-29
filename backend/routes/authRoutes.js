const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { authMiddleware } = require("../middleware/auth");

// Lightweight in-memory rate limiter for auth endpoints (30 attempts / 10 mins per IP)
const attempts = new Map();
function authRateLimit(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || "local";
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const rec = attempts.get(ip);
  if (!rec || now - rec.start > windowMs) {
    attempts.set(ip, { start: now, count: 1 });
    return next();
  }
  rec.count += 1;
  if (rec.count > 40) {
    return res.status(429).json({
      success: false,
      message: "Too many auth requests. Please wait a few minutes and try again.",
    });
  }
  return next();
}

// Register, Login & Account Deletion
router.post("/register", authRateLimit, authController.register);
router.post("/login", authRateLimit, authController.login);
router.delete("/account", authMiddleware, authController.deleteAccount);

// Google OAuth
router.get("/google/status", authController.googleStatus);
router.get("/google", authController.googleStart);
router.get("/google/callback", authController.googleCallback);

module.exports = router;

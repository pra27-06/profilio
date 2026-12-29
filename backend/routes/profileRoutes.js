const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { authMiddleware, optionalAuthMiddleware } = require("../middleware/auth");
const {
  saveProfile,
  getProfile,
  getDiscover,
  syncStats,
  regenerateShareKey,
  checkLinksHealth,
  getMyAnalytics,
  exportMyData,
  updatePrivacy,
  recordProfileView,
  recordLinkClick,
  recordLinkCopy,
} = require("../controllers/profileController");

function optionalUpload(req, res, next) {
  if (req.is("multipart/form-data")) {
    return upload.single("profileImage")(req, res, next);
  }
  return next();
}

// Protected owner actions
router.post("/save", authMiddleware, optionalUpload, saveProfile);
router.patch("/privacy", authMiddleware, updatePrivacy);
router.post("/sync-stats", authMiddleware, syncStats);
router.post("/regenerate-share-key", authMiddleware, regenerateShareKey);
router.post("/check-links", authMiddleware, checkLinksHealth);
router.get("/analytics/me", authMiddleware, getMyAnalytics);
router.get("/export/me", authMiddleware, exportMyData);

// Public opt-in creators list
router.get("/discover", getDiscover);

// Analytics events
router.post("/link/:id/click", recordLinkClick);
router.post("/link/:id/copy", recordLinkCopy);
router.post("/:username/view", recordProfileView);

// Profile (supports owner JWT, friend ?key=, or approved friend JWT)
router.get("/:username", optionalAuthMiddleware, getProfile);

module.exports = router;

const express = require("express");
const multer = require("multer");
const { authMiddleware } = require("../middleware/auth");
const {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  listVaultFiles,
  uploadVaultFile,
  updateVaultFile,
  getVaultFileContent,
  deleteVaultFile,
} = require("../controllers/vaultController");

const router = express.Router();

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error("Unsupported file type. Allowed: PNG, JPG, WebP, GIF, PDF, TXT, DOC, DOCX."));
  },
});

router.use(authMiddleware, (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, private");
  next();
});

router.get("/files", listVaultFiles);

router.post("/files", (req, res, next) => {
  uploadMemory.single("file")(req, res, (err) => {
    if (err) {
      const msg =
        err.code === "LIMIT_FILE_SIZE"
          ? "File exceeds the 5 MB limit."
          : err.message || "Invalid file upload.";
      return res.status(400).json({ success: false, message: msg });
    }
    return next();
  });
}, uploadVaultFile);

router.patch("/files/:id", updateVaultFile);
router.get("/files/:id/content", getVaultFileContent);
router.delete("/files/:id", deleteVaultFile);

module.exports = router;

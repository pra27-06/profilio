const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

// Database
const db = require("./config/database");

// Routes
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const vaultRoutes = require("./routes/vaultRoutes");

// Ensure uploads directory exists
const uploadsDir = process.env.VERCEL
  ? "/tmp/uploads"
  : path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Security Headers
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Middlewares
app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Upload Folder
app.use("/uploads", express.static(uploadsDir));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/vault", vaultRoutes);
app.get("/api/health", (_req, res) => {
  const dbEnvKeys = Object.keys(process.env).filter((k) =>
    /(DATABASE_URL|POSTGRES_URL|POSTGRESQL_URL|NEON_)/i.test(k)
  );
  res.json({
    status: "ok",
    db: db.mode || (db.isPostgres ? "postgres" : "sqlite"),
    dbEnvKeys,
  });
});

// Serve built React frontend locally (Vercel serves frontend/dist via CDN)
if (!process.env.VERCEL) {
  const frontendDist = path.join(__dirname, "../frontend/dist");
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  } else {
    app.get("/", (_req, res) => {
      res.send("🚀 Profilio Backend Running — build frontend with `npm run build`");
    });
  }
}

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`✅ Profilio running on http://localhost:${PORT}`);
  });
}

module.exports = app;

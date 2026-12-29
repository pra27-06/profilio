const path = require("path");
const db = require("../config/database");

const ALLOWED_CATEGORIES = new Set([
  "signature",
  "pan",
  "id_card",
  "document",
  "certificate",
  "other",
]);

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MAX_FILES_PER_USER = 30;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

async function resolveUser(req) {
  const username = req.user?.username;
  if (!username) return null;
  return db.queryOne("SELECT id, username FROM users WHERE username = ?", [username]);
}

function sanitizeCategory(raw) {
  const val = String(raw || "other").trim().toLowerCase();
  return ALLOWED_CATEGORIES.has(val) ? val : "other";
}

function sanitizeFileName(raw) {
  const base = path.basename(String(raw || "document")).replace(/[\r\n"\\/]/g, "_").trim();
  return base.slice(0, 140) || "document";
}

/** List all private vault files (metadata only, no file bytes) for the signed-in owner. */
const listVaultFiles = async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const rows = await db.queryAll(
      `SELECT id, label, category, fileName, mimeType, sizeBytes, notes, createdAt
       FROM vault_files
       WHERE userId = ?
       ORDER BY id DESC`,
      [user.id]
    );

    const files = (rows || []).map((r) => ({
      id: String(r.id),
      label: r.label,
      category: r.category || "other",
      fileName: r.fileName,
      mimeType: r.mimeType,
      sizeBytes: Number(r.sizeBytes || 0),
      notes: r.notes || "",
      createdAt: r.createdAt || "",
    }));

    return res.json({ success: true, files });
  } catch (err) {
    console.error("listVaultFiles error:", err);
    return res.status(500).json({ success: false, message: "Could not load Personal Vault" });
  }
};

/** Upload a private file (signature, PAN, ID card, PDF, etc.) into the owner's vault. */
const uploadVaultFile = async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const file = req.file;
    if (!file || !file.buffer) {
      return res.status(400).json({ success: false, message: "Please select a file to upload." });
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported file type. Allowed: PNG, JPG, WebP, GIF, PDF, TXT, DOC, DOCX.",
      });
    }

    if (file.size > MAX_FILE_BYTES) {
      return res.status(400).json({
        success: false,
        message: "File exceeds the 5 MB limit.",
      });
    }

    const existing = await db.queryAll("SELECT id FROM vault_files WHERE userId = ?", [user.id]);
    if (existing.length >= MAX_FILES_PER_USER) {
      return res.status(400).json({
        success: false,
        message: `Personal Vault limit reached (${MAX_FILES_PER_USER} files). Delete an older file first.`,
      });
    }

    const category = sanitizeCategory(req.body?.category);
    const fileName = sanitizeFileName(file.originalname);
    const rawLabel = String(req.body?.label || "").trim();
    const label = (rawLabel || fileName).slice(0, 120);
    const notes = String(req.body?.notes || "").trim().slice(0, 500);
    const dataBase64 = file.buffer.toString("base64");

    const info = await db.execute(
      `INSERT INTO vault_files (userId, label, category, fileName, mimeType, sizeBytes, notes, dataBase64)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, label, category, fileName, file.mimetype, file.size, notes, dataBase64]
    );

    const created = await db.queryOne(
      `SELECT id, label, category, fileName, mimeType, sizeBytes, notes, createdAt
       FROM vault_files
       WHERE id = ? AND userId = ?`,
      [info.lastID, user.id]
    );

    return res.status(201).json({
      success: true,
      file: created
        ? {
            id: String(created.id),
            label: created.label,
            category: created.category || "other",
            fileName: created.fileName,
            mimeType: created.mimeType,
            sizeBytes: Number(created.sizeBytes || 0),
            notes: created.notes || "",
            createdAt: created.createdAt || "",
          }
        : null,
    });
  } catch (err) {
    console.error("uploadVaultFile error:", err);
    return res.status(500).json({ success: false, message: "Upload failed" });
  }
};

/** Update label, category, or notes of a vault file owned by the current user. */
const updateVaultFile = async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, message: "Invalid file ID" });
    }

    const existing = await db.queryOne(
      "SELECT id, label, category, notes FROM vault_files WHERE id = ? AND userId = ?",
      [id, user.id]
    );
    if (!existing) {
      return res.status(404).json({ success: false, message: "Vault item not found" });
    }

    const label =
      req.body?.label !== undefined
        ? String(req.body.label).trim().slice(0, 120) || existing.label
        : existing.label;
    const category =
      req.body?.category !== undefined
        ? sanitizeCategory(req.body.category)
        : existing.category;
    const notes =
      req.body?.notes !== undefined
        ? String(req.body.notes).trim().slice(0, 500)
        : existing.notes || "";

    await db.execute(
      "UPDATE vault_files SET label = ?, category = ?, notes = ? WHERE id = ? AND userId = ?",
      [label, category, notes, id, user.id]
    );

    const updated = await db.queryOne(
      "SELECT id, label, category, fileName, mimeType, sizeBytes, notes, createdAt FROM vault_files WHERE id = ? AND userId = ?",
      [id, user.id]
    );

    return res.json({
      success: true,
      file: updated
        ? {
            id: String(updated.id),
            label: updated.label,
            category: updated.category,
            fileName: updated.fileName,
            mimeType: updated.mimeType,
            sizeBytes: Number(updated.sizeBytes || 0),
            notes: updated.notes || "",
            createdAt: updated.createdAt || "",
          }
        : null,
    });
  } catch (err) {
    console.error("updateVaultFile error:", err);
    return res.status(500).json({ success: false, message: "Update failed" });
  }
};

/** Stream decrypted/stored bytes for an authenticated owner only (never public). */
const getVaultFileContent = async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, message: "Invalid file ID" });
    }

    const row = await db.queryOne(
      "SELECT fileName, mimeType, dataBase64 FROM vault_files WHERE id = ? AND userId = ?",
      [id, user.id]
    );
    if (!row) {
      return res.status(404).json({ success: false, message: "Vault item not found" });
    }

    const buf = Buffer.from(row.dataBase64 || "", "base64");
    const safeName = sanitizeFileName(row.fileName);
    const asAttachment = req.query.download === "1" || (!row.mimeType.startsWith("image/") && row.mimeType !== "application/pdf");

    res.setHeader("Content-Type", row.mimeType || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `${asAttachment ? "attachment" : "inline"}; filename="${safeName}"`
    );
    res.setHeader("Cache-Control", "no-store, private");
    return res.send(buf);
  } catch (err) {
    console.error("getVaultFileContent error:", err);
    return res.status(500).json({ success: false, message: "Could not read file" });
  }
};

/** Permanently remove a vault file owned by the current user. */
const deleteVaultFile = async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, message: "Invalid file ID" });
    }

    const result = await db.execute("DELETE FROM vault_files WHERE id = ? AND userId = ?", [
      id,
      user.id,
    ]);
    if (!result.changes) {
      return res.status(404).json({ success: false, message: "Vault item not found" });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("deleteVaultFile error:", err);
    return res.status(500).json({ success: false, message: "Delete failed" });
  }
};

module.exports = {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  listVaultFiles,
  uploadVaultFile,
  updateVaultFile,
  getVaultFileContent,
  deleteVaultFile,
};

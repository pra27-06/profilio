const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const crypto = require("crypto");

const db = new sqlite3.Database(
  path.join(__dirname, "../database/profilio.db"),
  (err) => {
    if (err) {
      console.error("❌ SQLite Error:", err.message);
    } else {
      console.log("✅ SQLite Connected Successfully");
    }
  }
);

function ensureColumns(tableName, columnsToAdd) {
  db.all(`PRAGMA table_info(${tableName})`, (err, cols) => {
    if (err || !cols) return;
    const existing = new Set(cols.map((c) => c.name));
    for (const [colName, colDef] of columnsToAdd) {
      if (!existing.has(colName)) {
        db.run(`ALTER TABLE ${tableName} ADD COLUMN ${colName} ${colDef}`);
      }
    }
  });
}

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL DEFAULT '',
      googleId TEXT,
      email TEXT,
      name TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      profileImage TEXT DEFAULT '',
      theme TEXT DEFAULT 'light',
      pageTheme TEXT DEFAULT 'lavender',
      tagline TEXT DEFAULT '',
      profileViews INTEGER DEFAULT 0,
      isPrivate INTEGER DEFAULT 0,
      showInDiscover INTEGER DEFAULT 0,
      shareKey TEXT DEFAULT '',
      allowedViewers TEXT DEFAULT '',
      socialStats TEXT DEFAULT '{}',
      connectedApps TEXT DEFAULT '{}',
      showFollowersPublic INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER UNIQUE,
      instagram TEXT DEFAULT '',
      linkedin TEXT DEFAULT '',
      github TEXT DEFAULT '',
      youtube TEXT DEFAULT '',
      reddit TEXT DEFAULT '',
      website1 TEXT DEFAULT '',
      website2 TEXT DEFAULT '',
      FOREIGN KEY(userId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS profile_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      platform TEXT DEFAULT 'custom',
      badgeText TEXT DEFAULT '',
      clicks INTEGER DEFAULT 0,
      enabled INTEGER DEFAULT 1,
      position INTEGER DEFAULT 0,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS stats_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      profileViews INTEGER DEFAULT 0,
      totalClicks INTEGER DEFAULT 0,
      githubFollowers TEXT DEFAULT '',
      youtubeSubscribers TEXT DEFAULT '',
      instagramFollowers TEXT DEFAULT '',
      websiteVisitors TEXT DEFAULT '',
      recordedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  ensureColumns("users", [
    ["googleId", "TEXT"],
    ["email", "TEXT"],
    ["pageTheme", "TEXT DEFAULT 'lavender'"],
    ["tagline", "TEXT DEFAULT ''"],
    ["profileViews", "INTEGER DEFAULT 0"],
    ["isPrivate", "INTEGER DEFAULT 0"],
    ["showInDiscover", "INTEGER DEFAULT 0"],
    ["shareKey", "TEXT DEFAULT ''"],
    ["allowedViewers", "TEXT DEFAULT ''"],
    ["socialStats", "TEXT DEFAULT '{}'"],
    ["connectedApps", "TEXT DEFAULT '{}'"],
    ["showFollowersPublic", "INTEGER DEFAULT 1"],
  ]);

  ensureColumns("profile_items", [
    ["badgeText", "TEXT DEFAULT ''"],
    ["clicks", "INTEGER DEFAULT 0"],
  ]);

  // Backfill shareKey for any existing user missing one
  db.all("SELECT id, shareKey FROM users WHERE shareKey IS NULL OR shareKey = ''", (err, rows) => {
    if (err || !rows) return;
    for (const row of rows) {
      const key = crypto.randomBytes(10).toString("hex");
      db.run("UPDATE users SET shareKey = ? WHERE id = ?", [key, row.id]);
    }
  });
});

module.exports = db;

const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

function findPostgresConnectionString() {
  const explicit =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.STORAGE_DATABASE_URL ||
    process.env.STORAGE_POSTGRES_URL ||
    "";
  if (explicit) return explicit;
  const dynamicKey = Object.keys(process.env).find(
    (k) =>
      /(DATABASE_URL|POSTGRES_URL|POSTGRESQL_URL)$/i.test(k) &&
      /^postgres(ql)?:\/\//i.test(String(process.env[k] || ""))
  );
  return dynamicKey ? String(process.env[dynamicKey] || "") : "";
}

const pgConnectionString = findPostgresConnectionString();
const isPostgres = Boolean(pgConnectionString);

const PG_CAMEL_MAP = {
  userid: "userId",
  profileimage: "profileImage",
  pagetheme: "pageTheme",
  profileviews: "profileViews",
  isprivate: "isPrivate",
  showindiscover: "showInDiscover",
  sharekey: "shareKey",
  sharekeyexpiresat: "shareKeyExpiresAt",
  allowedviewers: "allowedViewers",
  socialstats: "socialStats",
  connectedapps: "connectedApps",
  showfollowerspublic: "showFollowersPublic",
  googleid: "googleId",
  createdat: "createdAt",
  badgetext: "badgeText",
  linkgroup: "linkGroup",
  faviconurl: "faviconUrl",
  startsat: "startsAt",
  expiresat: "expiresAt",
  totalclicks: "totalClicks",
  totalcopies: "totalCopies",
  githubfollowers: "githubFollowers",
  youtubesubscribers: "youtubeSubscribers",
  instagramfollowers: "instagramFollowers",
  websitevisitors: "websiteVisitors",
  recordedat: "recordedAt",
  sharewithfriends: "shareWithFriends",
  itemcount: "itemCount",
  filename: "fileName",
  mimetype: "mimeType",
  sizebytes: "sizeBytes",
  database64: "dataBase64",
};

function normalizeRow(row) {
  if (!row || typeof row !== "object") return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    const mapped = PG_CAMEL_MAP[k.toLowerCase()] || k;
    out[mapped] = v;
  }
  return out;
}

function toPgPlaceholders(sql) {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

let dbImpl;

if (isPostgres) {
  const { Pool } = require("pg");
  const useSsl =
    !/localhost|127\.0\.0\.1/i.test(pgConnectionString) &&
    process.env.PGSSLMODE !== "disable";

  const pool = new Pool({
    connectionString: pgConnectionString,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });

  console.log("✅ PostgreSQL Pool Configured");

  async function initPostgres() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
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
        shareKeyExpiresAt TEXT DEFAULT '',
        allowedViewers TEXT DEFAULT '',
        socialStats TEXT DEFAULT '{}',
        connectedApps TEXT DEFAULT '{}',
        showFollowersPublic INTEGER DEFAULT 1,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS links (
        id SERIAL PRIMARY KEY,
        userId INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
        instagram TEXT DEFAULT '',
        linkedin TEXT DEFAULT '',
        github TEXT DEFAULT '',
        youtube TEXT DEFAULT '',
        reddit TEXT DEFAULT '',
        website1 TEXT DEFAULT '',
        website2 TEXT DEFAULT ''
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS profile_items (
        id SERIAL PRIMARY KEY,
        userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        platform TEXT DEFAULT 'custom',
        badgeText TEXT DEFAULT '',
        linkGroup TEXT DEFAULT 'all',
        faviconUrl TEXT DEFAULT '',
        startsAt TEXT DEFAULT '',
        expiresAt TEXT DEFAULT '',
        clicks INTEGER DEFAULT 0,
        copies INTEGER DEFAULT 0,
        enabled INTEGER DEFAULT 1,
        position INTEGER DEFAULT 0
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS vault_snippets (
        id SERIAL PRIMARY KEY,
        userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT DEFAULT 'note',
        shareWithFriends INTEGER DEFAULT 0,
        position INTEGER DEFAULT 0
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS stats_history (
        id SERIAL PRIMARY KEY,
        userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        profileViews INTEGER DEFAULT 0,
        totalClicks INTEGER DEFAULT 0,
        totalCopies INTEGER DEFAULT 0,
        githubFollowers TEXT DEFAULT '',
        youtubeSubscribers TEXT DEFAULT '',
        instagramFollowers TEXT DEFAULT '',
        websiteVisitors TEXT DEFAULT '',
        recordedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS vault_files (
        id SERIAL PRIMARY KEY,
        userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        category TEXT DEFAULT 'other',
        fileName TEXT NOT NULL,
        mimeType TEXT NOT NULL,
        sizeBytes INTEGER NOT NULL DEFAULT 0,
        notes TEXT DEFAULT '',
        dataBase64 TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  const ready = initPostgres().catch((e) => console.error("❌ PostgreSQL Init Error:", e));

  dbImpl = {
    isPostgres: true,
    mode: "postgres",
    ready,
    async queryOne(sql, params = []) {
      await ready;
      const res = await pool.query(toPgPlaceholders(sql), params);
      return normalizeRow(res.rows[0] || null);
    },
    async queryAll(sql, params = []) {
      await ready;
      const res = await pool.query(toPgPlaceholders(sql), params);
      return res.rows.map(normalizeRow);
    },
    async execute(sql, params = []) {
      await ready;
      let pgSql = toPgPlaceholders(sql.trim());
      const isInsert = /^INSERT\s+INTO/i.test(pgSql) && !/RETURNING\s+/i.test(pgSql);
      if (isInsert) {
        pgSql += " RETURNING id";
      }
      const res = await pool.query(pgSql, params);
      return {
        lastID: isInsert ? res.rows[0]?.id : undefined,
        changes: res.rowCount || 0,
      };
    },
    get(sql, params, cb) {
      if (typeof params === "function") {
        cb = params;
        params = [];
      }
      this.queryOne(sql, params)
        .then((row) => cb && cb(null, row))
        .catch((err) => cb && cb(err));
    },
    all(sql, params, cb) {
      if (typeof params === "function") {
        cb = params;
        params = [];
      }
      this.queryAll(sql, params)
        .then((rows) => cb && cb(null, rows))
        .catch((err) => cb && cb(err));
    },
    run(sql, params, cb) {
      if (typeof params === "function") {
        cb = params;
        params = [];
      }
      this.execute(sql, params)
        .then((info) => cb && cb.call(info, null))
        .catch((err) => cb && cb(err));
    },
  };
} else {
  let sqlite3 = null;
  try {
    sqlite3 = require("sqlite3").verbose();
  } catch {
    sqlite3 = null;
  }

  if (!sqlite3) {
    const dbErr = new Error(
      "Database not configured: connect PostgreSQL (DATABASE_URL / POSTGRES_URL) in Vercel Storage."
    );
    console.warn("⚠️", dbErr.message);
    dbImpl = {
      isPostgres: false,
      mode: "unconfigured",
      ready: Promise.resolve(),
      async queryOne() {
        throw dbErr;
      },
      async queryAll() {
        throw dbErr;
      },
      async execute() {
        throw dbErr;
      },
      get(_sql, params, cb) {
        const fn = typeof params === "function" ? params : cb;
        if (fn) fn(dbErr);
      },
      all(_sql, params, cb) {
        const fn = typeof params === "function" ? params : cb;
        if (fn) fn(dbErr);
      },
      run(_sql, params, cb) {
        const fn = typeof params === "function" ? params : cb;
        if (fn) fn(dbErr);
      },
    };
  } else {
  const sqlitePath = process.env.VERCEL
    ? "/tmp/profilio.db"
    : path.join(__dirname, "../database/profilio.db");
  fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  if (process.env.VERCEL) {
    console.warn("⚠️ Using temporary /tmp SQLite on Vercel — connect Neon Postgres (DATABASE_URL) for permanent storage.");
  }
  const sqliteDb = new sqlite3.Database(
    sqlitePath,
    (err) => {
      if (err) {
        console.error("❌ SQLite Error:", err.message);
      } else {
        console.log("✅ SQLite Connected Successfully");
      }
    }
  );

  function ensureColumns(tableName, columnsToAdd) {
    sqliteDb.all(`PRAGMA table_info(${tableName})`, (err, cols) => {
      if (err || !cols) return;
      const existing = new Set(cols.map((c) => c.name));
      for (const [colName, colDef] of columnsToAdd) {
        if (!existing.has(colName)) {
          sqliteDb.run(`ALTER TABLE ${tableName} ADD COLUMN ${colName} ${colDef}`);
        }
      }
    });
  }

  const ready = new Promise((resolve) => {
    sqliteDb.serialize(() => {
      sqliteDb.run(`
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
          shareKeyExpiresAt TEXT DEFAULT '',
          allowedViewers TEXT DEFAULT '',
          socialStats TEXT DEFAULT '{}',
          connectedApps TEXT DEFAULT '{}',
          showFollowersPublic INTEGER DEFAULT 1,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      sqliteDb.run(`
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

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS profile_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          title TEXT NOT NULL,
          url TEXT NOT NULL,
          platform TEXT DEFAULT 'custom',
          badgeText TEXT DEFAULT '',
          linkGroup TEXT DEFAULT 'all',
          faviconUrl TEXT DEFAULT '',
          startsAt TEXT DEFAULT '',
          expiresAt TEXT DEFAULT '',
          clicks INTEGER DEFAULT 0,
          copies INTEGER DEFAULT 0,
          enabled INTEGER DEFAULT 1,
          position INTEGER DEFAULT 0,
          FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS vault_snippets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          label TEXT NOT NULL,
          content TEXT NOT NULL,
          category TEXT DEFAULT 'note',
          shareWithFriends INTEGER DEFAULT 0,
          position INTEGER DEFAULT 0,
          FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS stats_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          profileViews INTEGER DEFAULT 0,
          totalClicks INTEGER DEFAULT 0,
          totalCopies INTEGER DEFAULT 0,
          githubFollowers TEXT DEFAULT '',
          youtubeSubscribers TEXT DEFAULT '',
          instagramFollowers TEXT DEFAULT '',
          websiteVisitors TEXT DEFAULT '',
          recordedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS vault_files (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER NOT NULL,
          label TEXT NOT NULL,
          category TEXT DEFAULT 'other',
          fileName TEXT NOT NULL,
          mimeType TEXT NOT NULL,
          sizeBytes INTEGER NOT NULL DEFAULT 0,
          notes TEXT DEFAULT '',
          dataBase64 TEXT NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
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
        ["shareKeyExpiresAt", "TEXT DEFAULT ''"],
        ["allowedViewers", "TEXT DEFAULT ''"],
        ["socialStats", "TEXT DEFAULT '{}'"],
        ["connectedApps", "TEXT DEFAULT '{}'"],
        ["showFollowersPublic", "INTEGER DEFAULT 1"],
      ]);

      ensureColumns("profile_items", [
        ["badgeText", "TEXT DEFAULT ''"],
        ["linkGroup", "TEXT DEFAULT 'all'"],
        ["faviconUrl", "TEXT DEFAULT ''"],
        ["startsAt", "TEXT DEFAULT ''"],
        ["expiresAt", "TEXT DEFAULT ''"],
        ["clicks", "INTEGER DEFAULT 0"],
        ["copies", "INTEGER DEFAULT 0"],
      ]);

      ensureColumns("stats_history", [["totalCopies", "INTEGER DEFAULT 0"]]);

      sqliteDb.all(
        "SELECT id, shareKey FROM users WHERE shareKey IS NULL OR shareKey = ''",
        (err, rows) => {
          if (!err && rows) {
            for (const row of rows) {
              const key = crypto.randomBytes(10).toString("hex");
              sqliteDb.run("UPDATE users SET shareKey = ? WHERE id = ?", [key, row.id]);
            }
          }
          resolve();
        }
      );
    });
  });

  dbImpl = {
    isPostgres: false,
    mode: "sqlite",
    ready,
    queryOne(sql, params = []) {
      return ready.then(
        () =>
          new Promise((resolve, reject) => {
            sqliteDb.get(sql, params, (err, row) => (err ? reject(err) : resolve(row || null)));
          })
      );
    },
    queryAll(sql, params = []) {
      return ready.then(
        () =>
          new Promise((resolve, reject) => {
            sqliteDb.all(sql, params, (err, rows) =>
              err ? reject(err) : resolve(rows || [])
            );
          })
      );
    },
    execute(sql, params = []) {
      return ready.then(
        () =>
          new Promise((resolve, reject) => {
            sqliteDb.run(sql, params, function (err) {
              if (err) reject(err);
              else resolve({ lastID: this.lastID, changes: this.changes });
            });
          })
      );
    },
    get(sql, params, cb) {
      sqliteDb.get(sql, params, cb);
    },
    all(sql, params, cb) {
      sqliteDb.all(sql, params, cb);
    },
    run(sql, params, cb) {
      sqliteDb.run(sql, params, cb);
    },
  };
  }
}

module.exports = dbImpl;

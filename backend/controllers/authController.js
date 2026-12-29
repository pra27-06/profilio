const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../config/database");
const User = require("../models/usermodel");
const { JWT_SECRET } = require("../middleware/auth");

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

function getGoogleRedirectUri(req) {
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "http";
  const host = req.headers["x-forwarded-host"] || req.get("host");
  return process.env.GOOGLE_REDIRECT_URI || `${proto}://${host}/api/auth/google/callback`;
}

// ================= REGISTER =================
const register = async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";
    const isPrivate = req.body.isPrivate ? 1 : 0;
    const showInDiscover = !isPrivate && req.body.showInDiscover ? 1 : 0;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (username.length < 3 || username.length > 30 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return res.status(400).json({
        success: false,
        message: "Username must be 3-30 characters (letters, numbers, _, ., -)",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    User.findUserByUsername(username, async (err, user) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Database Error" });
      }

      if (user) {
        return res.status(409).json({
          success: false,
          message: "Username already exists",
        });
      }

      const hash = await bcrypt.hash(password, 10);
      const shareKey = crypto.randomBytes(10).toString("hex");

      db.run(
        `INSERT INTO users (username, password, isPrivate, showInDiscover, shareKey) VALUES (?, ?, ?, ?, ?)`,
        [username, hash, isPrivate, showInDiscover, shareKey],
        (createErr) => {
          if (createErr) {
            console.error(createErr);
            return res.status(500).json({
              success: false,
              message: "Unable to create account",
            });
          }

          User.findUserByUsername(username, (findErr, createdUser) => {
            if (findErr || !createdUser) {
              return res.json({ success: true, message: "Registration Successful" });
            }

            return res.json({
              success: true,
              message: "Registration Successful",
              token: signToken(createdUser),
              username: createdUser.username,
            });
          });
        }
      );
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ================= LOGIN =================
const login = (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";
    const isPrivate = req.body.isPrivate ? 1 : 0;
    const showInDiscover = !isPrivate && req.body.showInDiscover ? 1 : 0;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    User.findUserByUsername(username, async (err, user) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Database Error" });
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      if (!user.password) {
        return res.status(401).json({
          success: false,
          message: "This account signs in with Google. Click 'Continue with Google' below.",
        });
      }

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({
          success: false,
          message: "Wrong Password",
        });
      }

      return res.json({
        success: true,
        message: "Login Successful",
        token: signToken(user),
        username: user.username,
      });
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ================= GOOGLE OAUTH =================
const googleStatus = (req, res) => {
  const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  res.json({
    configured,
    callbackUrl: getGoogleRedirectUri(req),
  });
};

const googleStart = (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return res.redirect("/login?google_setup=1");
  }

  const isPrivate = req.query.isPrivate === "1" || req.query.isPrivate === "true";
  const redirectUri = getGoogleRedirectUri(req);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    state: isPrivate ? "private" : "public",
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

const googleCallback = async (req, res) => {
  const code = req.query.code;
  const isPrivateFromState = req.query.state === "private" ? 1 : 0;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return res.redirect("/login?google_error=missing_code");
  }

  try {
    const redirectUri = getGoogleRedirectUri(req);
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return res.redirect("/login?google_error=token_exchange");
    }

    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userInfoRes.json();

    if (!profile.sub) {
      return res.redirect("/login?google_error=userinfo");
    }

    const googleId = String(profile.sub);
    const email = String(profile.email || "");
    const displayName = String(profile.name || "");
    const picture = String(profile.picture || "");

    db.get(
      "SELECT * FROM users WHERE googleId = ? OR (email IS NOT NULL AND email != '' AND email = ?)",
      [googleId, email],
      (err, existingUser) => {
        if (err) {
          console.error(err);
          return res.redirect("/login?google_error=db");
        }

        if (existingUser) {
          db.run(
            "UPDATE users SET googleId = COALESCE(googleId, ?), email = COALESCE(NULLIF(email, ''), ?) WHERE id = ?",
            [googleId, email, existingUser.id],
            () => {
              const token = signToken(existingUser);
              return res.redirect(
                `/google-callback#token=${encodeURIComponent(token)}&username=${encodeURIComponent(
                  existingUser.username
                )}`
              );
            }
          );
          return;
        }

        const rawBase = (email.split("@")[0] || displayName || "user")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "");
        const base = rawBase.length >= 3 ? rawBase.slice(0, 20) : `user${rawBase}`;

        const tryCreate = (attempt) => {
          const candidate =
            attempt === 0 ? base : `${base.slice(0, 16)}_${Math.floor(1000 + Math.random() * 9000)}`;

          db.get("SELECT id FROM users WHERE username = ?", [candidate], (checkErr, taken) => {
            if (checkErr) {
              return res.redirect("/login?google_error=db");
            }
            if (taken && attempt < 6) {
              return tryCreate(attempt + 1);
            }

            const newShareKey = crypto.randomBytes(10).toString("hex");
            db.run(
              `INSERT INTO users (username, password, googleId, email, name, profileImage, isPrivate, showInDiscover, shareKey) VALUES (?, '', ?, ?, ?, ?, ?, 0, ?)`,
              [candidate, googleId, email, displayName, picture, isPrivateFromState, newShareKey],
              function (insertErr) {
                if (insertErr) {
                  console.error(insertErr);
                  return res.redirect("/login?google_error=create");
                }
                const newUser = { id: this.lastID, username: candidate };
                const token = signToken(newUser);
                return res.redirect(
                  `/google-callback#token=${encodeURIComponent(token)}&username=${encodeURIComponent(
                    candidate
                  )}`
                );
              }
            );
          });
        };

        tryCreate(0);
      }
    );
  } catch (error) {
    console.error("Google OAuth Error:", error);
    return res.redirect("/login?google_error=oauth");
  }
};

// ================= DELETE OWN ACCOUNT =================
const deleteAccount = async (req, res) => {
  try {
    const username = req.user?.username;
    if (!username) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const user = await new Promise((resolve, reject) => {
      db.get("SELECT id FROM users WHERE username = ?", [username], (err, row) =>
        err ? reject(err) : resolve(row)
      );
    });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await new Promise((resolve, reject) => {
      db.run("DELETE FROM profile_items WHERE userId = ?", [user.id], (e) =>
        e ? reject(e) : resolve()
      );
    });
    await new Promise((resolve, reject) => {
      db.run("DELETE FROM vault_snippets WHERE userId = ?", [user.id], (e) =>
        e ? reject(e) : resolve()
      );
    });
    await new Promise((resolve, reject) => {
      db.run("DELETE FROM vault_files WHERE userId = ?", [user.id], (e) =>
        e ? reject(e) : resolve()
      );
    });
    await new Promise((resolve, reject) => {
      db.run("DELETE FROM stats_history WHERE userId = ?", [user.id], (e) =>
        e ? reject(e) : resolve()
      );
    });
    await new Promise((resolve, reject) => {
      db.run("DELETE FROM links WHERE userId = ?", [user.id], (e) => (e ? reject(e) : resolve()));
    });
    await new Promise((resolve, reject) => {
      db.run("DELETE FROM users WHERE id = ?", [user.id], (e) => (e ? reject(e) : resolve()));
    });

    return res.json({ success: true, message: "Account permanently deleted" });
  } catch (err) {
    console.error("deleteAccount error:", err);
    return res.status(500).json({ success: false, message: "Could not delete account" });
  }
};

module.exports = {
  register,
  login,
  googleStatus,
  googleStart,
  googleCallback,
  deleteAccount,
};

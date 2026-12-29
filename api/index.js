let cachedApp = null;
let bootError = null;

function getApp() {
  if (cachedApp) return cachedApp;
  if (bootError) throw bootError;
  try {
    cachedApp = require("../backend/server");
    return cachedApp;
  } catch (err) {
    bootError = err;
    console.error("Vercel API boot error:", err);
    throw err;
  }
}

module.exports = (req, res) => {
  try {
    const app = getApp();
    return app(req, res);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        success: false,
        stage: "api_boot",
        message: err && err.message ? err.message : "Serverless boot failed",
        code: err && err.code ? err.code : null,
      })
    );
  }
};

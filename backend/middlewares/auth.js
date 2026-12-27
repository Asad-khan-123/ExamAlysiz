require("dotenv").config();
const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required. Please log in." });
  }

  const secret = process.env.SECRET;
  if (!secret) {
    console.error("FATAL: JWT SECRET environment variable is not configured.");
    return res.status(500).json({ message: "Server authentication is misconfigured." });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: "Authentication token is missing." });
  }

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Session expired or invalid token. Please log in again." });
  }
}

module.exports = auth;

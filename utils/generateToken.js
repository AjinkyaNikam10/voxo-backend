// utils/generateToken.js
// ─────────────────────────────────────────────────────────────
// Creates a signed JWT token for a user.
// The token encodes the user's ID and expires after JWT_EXPIRES_IN.
// ─────────────────────────────────────────────────────────────

const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },                  // payload  — what we encode inside the token
    process.env.JWT_SECRET,          // secret   — used to sign and verify
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } // expiry
  );
};

module.exports = generateToken;

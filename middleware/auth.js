// middleware/auth.js
// ─────────────────────────────────────────────────────────────
// Protects routes that require the user to be logged in.
// Attach this middleware to any route that needs authentication.
//
// How it works:
//   1. Client sends: Authorization: Bearer <token>
//   2. We verify the token using our JWT_SECRET
//   3. If valid, we attach the decoded user to req.user
//   4. If invalid/missing, we return a 401 Unauthorized error
// ─────────────────────────────────────────────────────────────

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  // 1. Check if Authorization header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1]; // extract the token part
  }

  // 2. No token found → reject the request
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please log in first.",
    });
  }

  try {
    // 3. Verify the token (throws an error if expired or tampered)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user in the DB (exclude the password field)
    //    This also handles the edge case where a user was deleted
    //    but their old token still exists somewhere
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    // 5. User is authenticated — continue to the route handler
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token is invalid or has expired. Please log in again.",
    });
  }
};

module.exports = { protect };

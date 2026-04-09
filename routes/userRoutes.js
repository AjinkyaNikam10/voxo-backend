// routes/userRoutes.js
// ─────────────────────────────────────────────────────────────
// User profile routes.
// ─────────────────────────────────────────────────────────────

const express = require("express");
const { getUserById, updateProfile } = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { upload }  = require("../config/cloudinary");

const router = express.Router();

// GET  /api/users/:id   — get any user's public profile
router.get("/:id", getUserById);

// PUT  /api/users/me    — update your own profile (auth required)
//   Accepts optional "avatar" image upload
router.put("/me", protect, upload.single("avatar"), updateProfile);

module.exports = router;

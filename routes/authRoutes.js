// routes/authRoutes.js
// ─────────────────────────────────────────────────────────────
// Authentication routes: signup, login, and "who am I?"
// ─────────────────────────────────────────────────────────────

const express = require("express");
const { body }  = require("express-validator");
const { signup, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// ── Validation rules ─────────────────────────────────────────
// express-validator checks req.body before the controller runs.

const signupRules = [
  body("username")
    .trim()
    .notEmpty().withMessage("Username is required.")
    .isLength({ min: 3, max: 30 }).withMessage("Username must be 3–30 characters.")
    .matches(/^[a-zA-Z0-9_]+$/).withMessage("Username can only contain letters, numbers, underscores."),

  body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Please enter a valid email address.")
    .normalizeEmail(),

  body("password")
    .notEmpty().withMessage("Password is required.")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
];

const loginRules = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Please enter a valid email."),

  body("password")
    .notEmpty().withMessage("Password is required."),
];

// ── Routes ────────────────────────────────────────────────────

// POST /api/signup  — register a new account
router.post("/signup", signupRules, signup);

// POST /api/login   — log in with email + password
router.post("/login", loginRules, login);

// GET  /api/me      — get the logged-in user (requires token)
router.get("/me", protect, getMe);

module.exports = router;

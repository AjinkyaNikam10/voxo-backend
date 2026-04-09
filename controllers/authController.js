// controllers/authController.js
// ─────────────────────────────────────────────────────────────
// Handles user registration (signup) and authentication (login).
// Controllers contain the actual business logic for each route.
// ─────────────────────────────────────────────────────────────

const { validationResult } = require("express-validator");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// ── POST /api/signup ─────────────────────────────────────────
// Creates a new user account.
// Body: { username, email, password }
const signup = async (req, res, next) => {
  // 1. Check if express-validator found any problems with the input
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg, // return the first error message
    });
  }

  const { username, email, password } = req.body;

  try {
    // 2. Check if email or username is already taken
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      const field = existingUser.email === email ? "email" : "username";
      return res.status(409).json({
        success: false,
        message: `An account with that ${field} already exists.`,
      });
    }

    // 3. Create the user — password is hashed automatically by the pre-save hook
    const user = await User.create({ username, email, password });

    // 4. Respond with the new user's public data + a JWT token
    res.status(201).json({
      success: true,
      message: "Account created successfully!",
      data: {
        token: generateToken(user._id),
        user: {
          _id:            user._id,
          username:       user.username,
          email:          user.email,
          profilePicture: user.profilePicture,
          bio:            user.bio,
          followersCount: user.followersCount,
          followingCount: user.followingCount,
          createdAt:      user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error); // passes to global error handler
  }
};

// ── POST /api/login ──────────────────────────────────────────
// Authenticates an existing user.
// Body: { email, password }
const login = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
    });
  }

  const { email, password } = req.body;

  try {
    // 1. Find user by email — we need to explicitly select the password
    //    field because we set "select: false" in the User model
    const user = await User.findOne({ email }).select("+password");

    // 2. Check if user exists and password is correct
    //    We use the comparePassword method defined on the User model
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        // Intentionally vague for security — don't reveal which field was wrong
        message: "Invalid email or password.",
      });
    }

    // 3. Return public user data + fresh JWT
    res.status(200).json({
      success: true,
      message: "Logged in successfully!",
      data: {
        token: generateToken(user._id),
        user: {
          _id:            user._id,
          username:       user.username,
          email:          user.email,
          profilePicture: user.profilePicture,
          bio:            user.bio,
          followersCount: user.followersCount,
          followingCount: user.followingCount,
          createdAt:      user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/me ───────────────────────────────────────────────
// Returns the currently logged-in user's profile.
// Requires: Authorization: Bearer <token>
const getMe = async (req, res) => {
  // req.user is set by the "protect" middleware
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
};

module.exports = { signup, login, getMe };

// models/User.js
// ─────────────────────────────────────────────────────────────
// Defines what a "User" document looks like in MongoDB.
// Passwords are hashed automatically before saving (pre-save hook).
// ─────────────────────────────────────────────────────────────

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // ── Core fields ─────────────────────────────────────────
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
      match: [/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers and underscores"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      // Never send this field back to the client
      select: false,
    },

    // ── Profile ─────────────────────────────────────────────
    bio: {
      type: String,
      default: "",
      maxlength: [160, "Bio cannot exceed 160 characters"],
    },

    profilePicture: {
      type: String,
      default: "",   // empty = use a placeholder on the frontend
    },

    // ── Social counts ────────────────────────────────────────
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
  },
  {
    // Automatically adds "createdAt" and "updatedAt" fields
    timestamps: true,
  }
);

// ── Pre-save Hook: Hash password before storing ──────────────
// This runs every time we call user.save().
// We only hash if the password field was actually changed
// (so we don't re-hash an already-hashed password on profile updates).
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  // bcrypt salt rounds: 12 is a good balance of security vs speed
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance Method: Compare password at login ───────────────
// Usage: const isMatch = await user.comparePassword(plainTextPassword)
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);

// models/Post.js
// ─────────────────────────────────────────────────────────────
// Defines what a "Post" document looks like in MongoDB.
// Each post belongs to one user (referenced by userId).
// ─────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    // ── Author info ─────────────────────────────────────────
    // "ref: 'User'" links this field to the User model.
    // This lets us "populate" full user data when fetching posts.
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Storing username directly avoids an extra DB lookup for feeds
    username: {
      type: String,
      required: true,
    },

    // ── Content ─────────────────────────────────────────────
    content: {
      type: String,
      required: [true, "Post content cannot be empty"],
      maxlength: [500, "Post cannot exceed 500 characters"],
      trim: true,
    },

    // Image is optional — stored as a Cloudinary URL
    imageUrl: {
      type: String,
      default: "",
    },

    // Cloudinary public ID — needed if we ever want to delete the image
    imagePublicId: {
      type: String,
      default: "",
    },

    // ── Engagement ──────────────────────────────────────────
    likesCount: {
      type: Number,
      default: 0,
    },

    // Array of user IDs who liked this post (prevents double-liking)
    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// ── Index for faster feed queries ────────────────────────────
// Fetching "all posts sorted by newest" will be very common
postSchema.index({ createdAt: -1 });

// Index for "posts by user" queries
postSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);

// routes/postRoutes.js
// ─────────────────────────────────────────────────────────────
// Post routes: create, read, like, delete.
// ─────────────────────────────────────────────────────────────

const express = require("express");
const { body } = require("express-validator");
const {
  createPost,
  getAllPosts,
  getPostsByUser,
  getPostById,
  toggleLike,
  deletePost,
} = require("../controllers/postController");
const { protect } = require("../middleware/auth");
const { upload }  = require("../config/cloudinary");

const router = express.Router();

// ── Validation rules for creating a post ─────────────────────
const createPostRules = [
  body("content")
    .trim()
    .notEmpty().withMessage("Post content cannot be empty.")
    .isLength({ max: 500 }).withMessage("Post cannot exceed 500 characters."),
];

// ── Routes ────────────────────────────────────────────────────

// GET  /api/posts                — fetch all posts (feed), paginated
router.get("/", getAllPosts);

// GET  /api/posts/:id            — fetch a single post
router.get("/:id", getPostById);

// GET  /api/posts/user/:userId   — fetch all posts by a user
router.get("/user/:userId", getPostsByUser);

// POST /api/posts                — create a post (auth required)
//   upload.single("image") processes an optional image upload
//   The field name in your form-data must be "image"
router.post(
  "/",
  protect,
  upload.single("image"),
  createPostRules,
  createPost
);

// PUT  /api/posts/:id/like       — like or unlike a post (auth required)
router.put("/:id/like", protect, toggleLike);

// DELETE /api/posts/:id          — delete your own post (auth required)
router.delete("/:id", protect, deletePost);

module.exports = router;

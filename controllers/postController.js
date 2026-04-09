// controllers/postController.js
// ─────────────────────────────────────────────────────────────
// Handles creating posts, fetching the feed, fetching posts by
// user, liking/unliking, and deleting posts.
// ─────────────────────────────────────────────────────────────

const { validationResult } = require("express-validator");
const Post = require("../models/Post");
const { cloudinary } = require("../config/cloudinary");

// ── POST /api/posts ───────────────────────────────────────────
// Creates a new post. Image upload is optional.
// Requires auth. Body: { content } — image via multipart form-data
const createPost = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  try {
    const { content } = req.body;

    // req.file is populated by Multer + Cloudinary if an image was uploaded
    const imageUrl      = req.file ? req.file.path       : "";
    const imagePublicId = req.file ? req.file.filename    : "";

    const post = await Post.create({
      userId:         req.user._id,
      username:       req.user.username,
      content,
      imageUrl,
      imagePublicId,
    });

    res.status(201).json({
      success: true,
      message: "Post created!",
      data: { post },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/posts ────────────────────────────────────────────
// Returns all posts sorted by newest first (the public feed).
// Supports pagination via ?page=1&limit=20
// Public route — no auth required.
const getAllPosts = async (req, res, next) => {
  try {
    // Parse pagination query params (default: page 1, 20 posts)
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20); // cap at 50
    const skip  = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 }) // newest first
        .skip(skip)
        .limit(limit)
        // Populate author's profile picture from the User collection
        .populate("userId", "profilePicture bio"),
      Post.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        posts,
        pagination: {
          currentPage:  page,
          totalPages:   Math.ceil(total / limit),
          totalPosts:   total,
          hasNextPage:  page * limit < total,
          hasPrevPage:  page > 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/posts/user/:userId ───────────────────────────────
// Returns all posts by a specific user (for a profile page).
// Public route.
const getPostsByUser = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 12);
    const skip  = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find({ userId: req.params.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments({ userId: req.params.userId }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        posts,
        pagination: {
          currentPage: page,
          totalPages:  Math.ceil(total / limit),
          totalPosts:  total,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/posts/:id ────────────────────────────────────────
// Returns a single post by its ID.
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("userId", "username profilePicture bio");

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    res.status(200).json({ success: true, data: { post } });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/posts/:id/like ───────────────────────────────────
// Toggles like/unlike on a post for the current user.
// Requires auth.
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    const userId    = req.user._id;
    const alreadyLiked = post.likedBy.includes(userId);

    if (alreadyLiked) {
      // Unlike — remove user from likedBy array and decrement count
      post.likedBy    = post.likedBy.filter((id) => !id.equals(userId));
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      // Like — add user to likedBy array and increment count
      post.likedBy.push(userId);
      post.likesCount += 1;
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: alreadyLiked ? "Post unliked." : "Post liked!",
      data: {
        liked:      !alreadyLiked,
        likesCount: post.likesCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/posts/:id ─────────────────────────────────────
// Deletes a post. Only the post's author can do this.
// Requires auth.
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    // Verify the requester is the author
    if (!post.userId.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete someone else's post.",
      });
    }

    // If the post had an image, delete it from Cloudinary too
    if (post.imagePublicId) {
      await cloudinary.uploader.destroy(post.imagePublicId);
    }

    await post.deleteOne();

    res.status(200).json({ success: true, message: "Post deleted." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPost,
  getAllPosts,
  getPostsByUser,
  getPostById,
  toggleLike,
  deletePost,
};

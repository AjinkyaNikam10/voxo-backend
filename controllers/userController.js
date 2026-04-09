// controllers/userController.js
// ─────────────────────────────────────────────────────────────
// Handles fetching user profiles and updating profile data.
// ─────────────────────────────────────────────────────────────

const User = require("../models/User");
const Post = require("../models/Post");
const { cloudinary } = require("../config/cloudinary");

// ── GET /api/users/:id ────────────────────────────────────────
// Returns public profile info for any user.
// Public route.
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-password -email" // never expose password; hide email from public profiles
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Count their posts on the fly
    const postCount = await Post.countDocuments({ userId: user._id });

    res.status(200).json({
      success: true,
      data: {
        user: { ...user.toObject(), postCount },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/users/me ─────────────────────────────────────────
// Update the logged-in user's own profile (bio, profilePicture).
// Requires auth. Sends multipart/form-data if uploading a picture.
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Update bio if provided
    if (req.body.bio !== undefined) {
      user.bio = req.body.bio;
    }

    // If a new profile picture was uploaded, swap it in Cloudinary
    if (req.file) {
      // Delete old picture from Cloudinary (if it exists)
      if (user.profilePicture) {
        // Extract public ID from the stored URL
        const segments   = user.profilePicture.split("/");
        const publicId   = segments.slice(-2).join("/").replace(/\.[^/.]+$/, "");
        await cloudinary.uploader.destroy(publicId).catch(() => {}); // ignore errors
      }

      user.profilePicture = req.file.path;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated!",
      data: {
        user: {
          _id:            user._id,
          username:       user.username,
          email:          user.email,
          profilePicture: user.profilePicture,
          bio:            user.bio,
          followersCount: user.followersCount,
          followingCount: user.followingCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserById, updateProfile };

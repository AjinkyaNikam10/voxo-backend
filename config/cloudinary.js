// config/cloudinary.js
// ─────────────────────────────────────────────────────────────
// Configures Cloudinary (image hosting) and Multer (file upload
// handling). Exports an "upload" middleware used in post routes.
// ─────────────────────────────────────────────────────────────

const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

// 1. Tell Cloudinary which account to use (reads from .env)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 2. Configure where/how Multer stores files in Cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "socially/posts",   // folder name in your Cloudinary account
    allowed_formats: ["jpg", "jpeg", "png", "gif", "webp"],
    transformation: [
      { width: 1080, crop: "limit" }, // cap image width to 1080px
      { quality: "auto" },            // auto-compress
    ],
  },
});

// 3. Multer middleware — limits upload to 5 MB per file
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    // Only allow image MIME types
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."), false);
    }
  },
});

module.exports = { cloudinary, upload };

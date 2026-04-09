// server.js
// ─────────────────────────────────────────────────────────────
// Entry point for the Socially backend.
// Wires together Express, MongoDB, middleware and all routes.
// ─────────────────────────────────────────────────────────────

// 1. Load environment variables from .env BEFORE anything else
require("dotenv").config();

const express     = require("express");
const cors        = require("cors");
const connectDB   = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

// ── Import route files ───────────────────────────────────────
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const userRoutes = require("./routes/userRoutes");

// ── Connect to MongoDB ───────────────────────────────────────
connectDB();

// ── Create Express app ───────────────────────────────────────
const app = express();

// ── Global Middleware ────────────────────────────────────────

// CORS — allow requests from your frontend
// In production, replace "*" with your actual frontend URL
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse incoming JSON bodies (req.body)
app.use(express.json({ limit: "10mb" }));

// Parse URL-encoded form data (e.g. from HTML forms)
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Health check ─────────────────────────────────────────────
// A quick endpoint to confirm the server is running.
// Useful for deployment platforms (Render, Railway, etc.)
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "OK",
    service: "Socially API",
    timestamp: new Date().toISOString(),
  });
});

// ── Mount Routes ─────────────────────────────────────────────
// All routes are prefixed with /api

app.use("/api", authRoutes);         // /api/signup  /api/login  /api/me
app.use("/api/posts", postRoutes);   // /api/posts   /api/posts/:id  etc.
app.use("/api/users", userRoutes);   // /api/users/:id

// ── 404 handler ──────────────────────────────────────────────
// Catches any request that didn't match a route above
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found. Check the URL and try again.",
  });
});

// ── Global Error Handler ─────────────────────────────────────
// Must be LAST — Express identifies error handlers by their 4 arguments
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║      Socially API — Running           ║
  ║      http://localhost:${PORT}            ║
  ╚═══════════════════════════════════════╝
  `);
});

// config/db.js
// ─────────────────────────────────────────────────────────────
// Connects to MongoDB Atlas using Mongoose.
// Called once when the server starts.
// ─────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // These options silence deprecation warnings
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    // Exit the process — the app can't work without a database
    process.exit(1);
  }
};

module.exports = connectDB;

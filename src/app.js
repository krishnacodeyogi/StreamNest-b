const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const errorHandler = require("./middleware/errorHandler");
const ApiError = require("./utils/ApiError");

const app = express();

// Security middlewares
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(mongoSanitize());

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: "Too many requests, please try again later" },
});

// Routes
app.use("/api/auth", authLimiter, require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/videos", require("./routes/video.routes"));
app.use("/api/comments", require("./routes/comment.routes"));
app.use("/api/likes", require("./routes/like.routes"));
app.use("/api/subscriptions", require("./routes/subscription.routes"));
app.use("/api/search", require("./routes/search.routes"));
app.use("/api/history", require("./routes/history.routes"));
app.use("/api/saved", require("./routes/saved.routes"));
app.use("/api/admin", require("./routes/admin.routes"));

// Health check
app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date() }));

// 404 handler
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});

// Global error handler
app.use(errorHandler);

module.exports = app;

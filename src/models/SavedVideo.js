const mongoose = require("mongoose");

const savedVideoSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    type: { type: String, enum: ["watch_later", "saved"], default: "watch_later" },
  },
  { timestamps: true }
);

savedVideoSchema.index({ userId: 1, videoId: 1 }, { unique: true });

module.exports = mongoose.model("SavedVideo", savedVideoSchema);

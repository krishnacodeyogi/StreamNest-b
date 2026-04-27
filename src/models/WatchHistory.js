const mongoose = require("mongoose");

const watchHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    watchedSeconds: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    lastWatchedAt: { type: Date, default: Date.now },
  }
);

watchHistorySchema.index({ userId: 1 });
watchHistorySchema.index({ videoId: 1 });
watchHistorySchema.index({ userId: 1, videoId: 1 });

module.exports = mongoose.model("WatchHistory", watchHistorySchema);

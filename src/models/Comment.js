const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    parentCommentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null },
    text: { type: String, required: true, trim: true },
    likesCount: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "hidden", "deleted"], default: "active" },
    isReported: { type: Boolean, default: false },
  },
  { timestamps: true }
);

commentSchema.index({ videoId: 1 });
commentSchema.index({ userId: 1 });
commentSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Comment", commentSchema);

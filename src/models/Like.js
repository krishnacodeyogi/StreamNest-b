const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    type: { type: String, enum: ["like"], default: "like" },
  },
  { timestamps: true }
);

likeSchema.index({ userId: 1, videoId: 1 }, { unique: true });

module.exports = mongoose.model("Like", likeSchema);

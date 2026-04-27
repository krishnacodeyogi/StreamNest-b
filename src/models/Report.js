const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    targetType: { type: String, enum: ["video", "comment", "user"], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    reason: {
      type: String,
      enum: ["spam", "abusive", "copyright", "adult_content", "violence", "misleading"],
      required: true,
    },
    status: { type: String, enum: ["pending", "dismissed", "actioned"], default: "pending" },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);

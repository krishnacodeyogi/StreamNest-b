const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    subscriberId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

subscriptionSchema.index({ subscriberId: 1, channelId: 1 }, { unique: true });

module.exports = mongoose.model("Subscription", subscriptionSchema);

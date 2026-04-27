const Subscription = require("../models/Subscription");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const subscribeChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (channelId === req.user._id.toString()) throw new ApiError(400, "Cannot subscribe to yourself");

  const existing = await Subscription.findOne({ subscriberId: req.user._id, channelId });
  if (existing) throw new ApiError(409, "Already subscribed");

  await Subscription.create({ subscriberId: req.user._id, channelId });
  await User.findByIdAndUpdate(channelId, { $inc: { subscribersCount: 1 } });
  await User.findByIdAndUpdate(req.user._id, { $inc: { subscriptionsCount: 1 } });

  res.json(new ApiResponse(200, { subscribed: true }, "Subscribed successfully"));
});

const unsubscribeChannel = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  const sub = await Subscription.findOneAndDelete({ subscriberId: req.user._id, channelId });
  if (!sub) throw new ApiError(404, "Not subscribed");

  await User.findByIdAndUpdate(channelId, { $inc: { subscribersCount: -1 } });
  await User.findByIdAndUpdate(req.user._id, { $inc: { subscriptionsCount: -1 } });

  res.json(new ApiResponse(200, { subscribed: false }, "Unsubscribed successfully"));
});

const getMySubscriptions = asyncHandler(async (req, res) => {
  const subscriptions = await Subscription.find({ subscriberId: req.user._id })
    .populate("channelId", "name username avatarUrl subscribersCount totalVideos")
    .sort({ createdAt: -1 });

  res.json(new ApiResponse(200, { subscriptions }));
});

const checkIfSubscribed = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const sub = await Subscription.findOne({ subscriberId: req.user._id, channelId });
  res.json(new ApiResponse(200, { subscribed: !!sub }));
});

module.exports = { subscribeChannel, unsubscribeChannel, getMySubscriptions, checkIfSubscribed };

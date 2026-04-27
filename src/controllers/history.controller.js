const WatchHistory = require("../models/WatchHistory");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const addToHistory = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { watchedSeconds, completed } = req.body;

  await WatchHistory.findOneAndUpdate(
    { userId: req.user._id, videoId },
    {
      watchedSeconds: watchedSeconds || 0,
      completed: completed || false,
      lastWatchedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  res.json(new ApiResponse(200, {}, "History updated"));
});

const getMyHistory = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [history, total] = await Promise.all([
    WatchHistory.find({ userId: req.user._id })
      .sort({ lastWatchedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "videoId",
        populate: { path: "creatorId", select: "name username avatarUrl" },
      }),
    WatchHistory.countDocuments({ userId: req.user._id }),
  ]);

  res.json(
    new ApiResponse(200, {
      history,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  );
});

const clearHistory = asyncHandler(async (req, res) => {
  await WatchHistory.deleteMany({ userId: req.user._id });
  res.json(new ApiResponse(200, {}, "Watch history cleared"));
});

module.exports = { addToHistory, getMyHistory, clearHistory };

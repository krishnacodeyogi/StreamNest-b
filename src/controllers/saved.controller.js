const SavedVideo = require("../models/SavedVideo");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const saveVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const existing = await SavedVideo.findOne({ userId: req.user._id, videoId });
  if (existing) throw new ApiError(409, "Video already saved");

  await SavedVideo.create({ userId: req.user._id, videoId });
  res.json(new ApiResponse(200, { saved: true }, "Video saved to watch later"));
});

const unsaveVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const saved = await SavedVideo.findOneAndDelete({ userId: req.user._id, videoId });
  if (!saved) throw new ApiError(404, "Video not in saved list");
  res.json(new ApiResponse(200, { saved: false }, "Video removed from saved"));
});

const getMySaved = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [saved, total] = await Promise.all([
    SavedVideo.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "videoId",
        populate: { path: "creatorId", select: "name username avatarUrl" },
      }),
    SavedVideo.countDocuments({ userId: req.user._id }),
  ]);

  res.json(
    new ApiResponse(200, {
      saved,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  );
});

module.exports = { saveVideo, unsaveVideo, getMySaved };

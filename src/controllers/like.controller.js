const Like = require("../models/Like");
const Video = require("../models/Video");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const likeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const existing = await Like.findOne({ userId: req.user._id, videoId });
  if (existing) throw new ApiError(409, "You already liked this video");

  await Like.create({ userId: req.user._id, videoId });
  await Video.findByIdAndUpdate(videoId, { $inc: { likesCount: 1 } });

  res.json(new ApiResponse(200, { liked: true }, "Video liked"));
});

const unlikeVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const like = await Like.findOneAndDelete({ userId: req.user._id, videoId });
  if (!like) throw new ApiError(404, "You have not liked this video");

  await Video.findByIdAndUpdate(videoId, { $inc: { likesCount: -1 } });

  res.json(new ApiResponse(200, { liked: false }, "Like removed"));
});

const checkIfLiked = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const like = await Like.findOne({ userId: req.user._id, videoId });
  res.json(new ApiResponse(200, { liked: !!like }));
});

module.exports = { likeVideo, unlikeVideo, checkIfLiked };

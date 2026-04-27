const Comment = require("../models/Comment");
const Video = require("../models/Video");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const addComment = asyncHandler(async (req, res) => {
  const { videoId, text, parentCommentId } = req.body;
  if (!videoId || !text) throw new ApiError(400, "videoId and text are required");

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");
  if (!video.allowComments) throw new ApiError(403, "Comments are disabled for this video");

  const comment = await Comment.create({
    videoId,
    userId: req.user._id,
    parentCommentId: parentCommentId || null,
    text: text.trim(),
  });

  await Video.findByIdAndUpdate(videoId, { $inc: { commentsCount: 1 } });

  await comment.populate("userId", "name username avatarUrl");

  res.status(201).json(new ApiResponse(201, { comment }, "Comment added"));
});

const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const query = { videoId, parentCommentId: null, status: "active" };

  const [comments, total] = await Promise.all([
    Comment.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", "name username avatarUrl"),
    Comment.countDocuments(query),
  ]);

  res.json(
    new ApiResponse(200, {
      comments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  );
});

const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (comment.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not authorized to edit this comment");
  }

  comment.text = req.body.text?.trim() || comment.text;
  await comment.save();

  res.json(new ApiResponse(200, { comment }, "Comment updated"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, "Comment not found");

  const isOwner = comment.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";
  if (!isOwner && !isAdmin) throw new ApiError(403, "Not authorized to delete this comment");

  comment.status = "deleted";
  await comment.save();
  await Video.findByIdAndUpdate(comment.videoId, { $inc: { commentsCount: -1 } });

  res.json(new ApiResponse(200, {}, "Comment deleted"));
});

module.exports = { addComment, getVideoComments, updateComment, deleteComment };

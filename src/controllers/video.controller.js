const Video = require("../models/Video");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { uploadToCloudinary, cloudinary } = require("../config/cloudinary");

const uploadVideo = asyncHandler(async (req, res) => {
  if (!req.files || !req.files.video) throw new ApiError(400, "Video file is required");

  const { title, description, categoryId, tags, visibility, language, allowComments } = req.body;
  if (!title) throw new ApiError(400, "Title is required");

  // Upload video to Cloudinary
  const videoResult = await uploadToCloudinary(req.files.video[0].buffer, {
    folder: "streamnest/videos",
    resource_type: "video",
    eager: [{ quality: "auto" }],
  });

  let thumbnailUrl = videoResult.secure_url.replace(/\.[^/.]+$/, ".jpg");

  // Upload custom thumbnail if provided
  if (req.files.thumbnail) {
    const thumbResult = await uploadToCloudinary(req.files.thumbnail[0].buffer, {
      folder: "streamnest/thumbnails",
      resource_type: "image",
      transformation: [{ width: 1280, height: 720, crop: "fill" }],
    });
    thumbnailUrl = thumbResult.secure_url;
  }

  const parsedTags = tags
    ? (typeof tags === "string" ? tags.split(",").map((t) => t.trim()) : tags)
    : [];

  const video = await Video.create({
    title,
    description: description || "",
    creatorId: req.user._id,
    categoryId: categoryId || null,
    tags: parsedTags,
    thumbnailUrl,
    videoUrl: videoResult.secure_url,
    cloudinaryPublicId: videoResult.public_id,
    duration: Math.round(videoResult.duration || 0),
    visibility: visibility || "public",
    status: "published",
    language: language || "en",
    allowComments: allowComments !== "false",
    publishedAt: new Date(),
  });

  await User.findByIdAndUpdate(req.user._id, { $inc: { totalVideos: 1 } });

  await video.populate("creatorId", "name username avatarUrl");

  res.status(201).json(new ApiResponse(201, { video }, "Video uploaded successfully"));
});

const getVideos = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;
  const { category, sort } = req.query;

  const query = { status: "published", visibility: "public" };
  if (category) query.categoryId = category;

  let sortObj = { publishedAt: -1 };
  if (sort === "views") sortObj = { viewsCount: -1 };
  if (sort === "likes") sortObj = { likesCount: -1 };

  const [videos, total] = await Promise.all([
    Video.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .populate("creatorId", "name username avatarUrl")
      .populate("categoryId", "name slug"),
    Video.countDocuments(query),
  ]);

  res.json(
    new ApiResponse(200, {
      videos,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  );
});

const getVideoById = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id)
    .populate("creatorId", "name username avatarUrl subscribersCount bio")
    .populate("categoryId", "name slug");

  if (!video) throw new ApiError(404, "Video not found");
  if (video.status === "blocked") throw new ApiError(403, "This video has been removed");

  res.json(new ApiResponse(200, { video }));
});

const updateVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new ApiError(404, "Video not found");
  if (video.creatorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "Not authorized to update this video");
  }

  const { title, description, categoryId, tags, visibility, allowComments } = req.body;
  const updates = {};
  if (title) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (categoryId !== undefined) updates.categoryId = categoryId;
  if (tags !== undefined) updates.tags = typeof tags === "string" ? tags.split(",").map((t) => t.trim()) : tags;
  if (visibility) updates.visibility = visibility;
  if (allowComments !== undefined) updates.allowComments = allowComments !== "false";

  if (req.file) {
    const thumbResult = await uploadToCloudinary(req.file.buffer, {
      folder: "streamnest/thumbnails",
      resource_type: "image",
      transformation: [{ width: 1280, height: 720, crop: "fill" }],
    });
    updates.thumbnailUrl = thumbResult.secure_url;
  }

  const updated = await Video.findByIdAndUpdate(req.params.id, updates, { new: true })
    .populate("creatorId", "name username avatarUrl")
    .populate("categoryId", "name slug");

  res.json(new ApiResponse(200, { video: updated }, "Video updated successfully"));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new ApiError(404, "Video not found");
  if (video.creatorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "Not authorized to delete this video");
  }

  try {
    await cloudinary.uploader.destroy(video.cloudinaryPublicId, { resource_type: "video" });
  } catch (err) {
    console.error("Cloudinary delete error:", err.message);
  }

  await video.deleteOne();
  await User.findByIdAndUpdate(video.creatorId, { $inc: { totalVideos: -1 } });

  res.json(new ApiResponse(200, {}, "Video deleted successfully"));
});

const recordView = asyncHandler(async (req, res) => {
  const { watchedSeconds } = req.body;
  if (watchedSeconds >= 10) {
    await Video.findByIdAndUpdate(req.params.id, { $inc: { viewsCount: 1 } });
  }
  res.json(new ApiResponse(200, {}, "View recorded"));
});

const getTrending = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const videos = await Video.find({
    status: "published",
    visibility: "public",
    publishedAt: { $gte: sevenDaysAgo },
  })
    .sort({ viewsCount: -1 })
    .limit(20)
    .populate("creatorId", "name username avatarUrl")
    .populate("categoryId", "name slug");

  res.json(new ApiResponse(200, { videos }));
});

const getRecommended = asyncHandler(async (req, res) => {
  const videos = await Video.find({ status: "published", visibility: "public" })
    .sort({ viewsCount: -1, publishedAt: -1 })
    .limit(20)
    .populate("creatorId", "name username avatarUrl")
    .populate("categoryId", "name slug");

  res.json(new ApiResponse(200, { videos }));
});

const getRelated = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new ApiError(404, "Video not found");

  const related = await Video.find({
    _id: { $ne: video._id },
    status: "published",
    visibility: "public",
    $or: [
      { categoryId: video.categoryId },
      { tags: { $in: video.tags } },
    ],
  })
    .sort({ viewsCount: -1 })
    .limit(15)
    .populate("creatorId", "name username avatarUrl")
    .populate("categoryId", "name slug");

  res.json(new ApiResponse(200, { videos: related }));
});

module.exports = {
  uploadVideo,
  getVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  recordView,
  getTrending,
  getRecommended,
  getRelated,
};

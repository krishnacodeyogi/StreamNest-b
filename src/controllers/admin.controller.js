const User = require("../models/User");
const Video = require("../models/Video");
const Report = require("../models/Report");
const Category = require("../models/Category");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { cloudinary } = require("../config/cloudinary");

const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find().select("-passwordHash").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(),
  ]);

  res.json(new ApiResponse(200, { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }));
});

const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  user.isActive = !user.isActive;
  await user.save();
  res.json(new ApiResponse(200, { user }, `User ${user.isActive ? "activated" : "deactivated"}`));
});

const getAllVideos = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    Video.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("creatorId", "name username")
      .populate("categoryId", "name"),
    Video.countDocuments(),
  ]);

  res.json(new ApiResponse(200, { videos, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }));
});

const updateVideoStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["published", "blocked", "processing"].includes(status)) {
    throw new ApiError(400, "Invalid status");
  }

  const video = await Video.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!video) throw new ApiError(404, "Video not found");

  res.json(new ApiResponse(200, { video }, "Video status updated"));
});

const adminDeleteVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new ApiError(404, "Video not found");

  try {
    await cloudinary.uploader.destroy(video.cloudinaryPublicId, { resource_type: "video" });
  } catch (err) {
    console.error("Cloudinary delete error:", err.message);
  }

  await video.deleteOne();
  res.json(new ApiResponse(200, {}, "Video deleted"));
});

const getReports = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { status } = req.query;

  const query = {};
  if (status) query.status = status;

  const [reports, total] = await Promise.all([
    Report.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("reportedBy", "name username"),
    Report.countDocuments(query),
  ]);

  res.json(new ApiResponse(200, { reports, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }));
});

const updateReport = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const report = await Report.findByIdAndUpdate(
    req.params.id,
    { status, adminNotes },
    { new: true }
  );
  if (!report) throw new ApiError(404, "Report not found");
  res.json(new ApiResponse(200, { report }, "Report updated"));
});

// Category management
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(new ApiResponse(200, { categories }));
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon } = req.body;
  if (!name) throw new ApiError(400, "Category name is required");
  const slug = name.toLowerCase().replace(/\s+/g, "-");
  const category = await Category.create({ name, slug, description, icon });
  res.status(201).json(new ApiResponse(201, { category }, "Category created"));
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) throw new ApiError(404, "Category not found");
  res.json(new ApiResponse(200, { category }, "Category updated"));
});

const deleteCategory = asyncHandler(async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json(new ApiResponse(200, {}, "Category deleted"));
});

module.exports = {
  getAllUsers,
  toggleUserActive,
  getAllVideos,
  updateVideoStatus,
  adminDeleteVideo,
  getReports,
  updateReport,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

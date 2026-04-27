const User = require("../models/User");
const Video = require("../models/Video");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { uploadToCloudinary } = require("../config/cloudinary");
const { cloudinary } = require("../config/cloudinary");

const getUserByUsername = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).select("-passwordHash");
  if (!user) throw new ApiError(404, "User not found");
  res.json(new ApiResponse(200, { user }, "User fetched successfully"));
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, socialLinks } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (bio !== undefined) updates.bio = bio;
  if (socialLinks) updates.socialLinks = socialLinks;

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-passwordHash");
  res.json(new ApiResponse(200, { user }, "Profile updated successfully"));
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No file uploaded");

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: "streamnest/avatars",
    resource_type: "image",
    transformation: [{ width: 400, height: 400, crop: "fill" }],
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatarUrl: result.secure_url },
    { new: true }
  ).select("-passwordHash");

  res.json(new ApiResponse(200, { user }, "Avatar updated successfully"));
});

const updateBanner = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No file uploaded");

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: "streamnest/banners",
    resource_type: "image",
    transformation: [{ width: 1280, height: 350, crop: "fill" }],
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { bannerUrl: result.secure_url },
    { new: true }
  ).select("-passwordHash");

  res.json(new ApiResponse(200, { user }, "Banner updated successfully"));
});

const getUserVideos = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;
  const sort = req.query.sort;

  const query = { creatorId: id, status: "published", visibility: "public" };

  let sortQuery = { publishedAt: -1 };
  if (sort === "views") sortQuery = { viewsCount: -1 };
  else if (sort === "oldest") sortQuery = { publishedAt: 1 };
  else if (sort === "likes") sortQuery = { likesCount: -1 };

  const [videos, total] = await Promise.all([
    Video.find(query)
      .sort(sortQuery)
      .skip(skip)
      .limit(limit)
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

module.exports = { getUserByUsername, updateProfile, updateAvatar, updateBanner, getUserVideos };

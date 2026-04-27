const Video = require("../models/Video");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const searchAll = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) throw new ApiError(400, "Search query is required");

  const [videos, channels] = await Promise.all([
    Video.find(
      { $text: { $search: q }, status: "published", visibility: "public" },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(10)
      .populate("creatorId", "name username avatarUrl")
      .populate("categoryId", "name slug"),

    User.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { username: { $regex: q, $options: "i" } },
      ],
      role: { $in: ["creator"] },
      isActive: true,
    })
      .select("-passwordHash")
      .limit(5),
  ]);

  res.json(new ApiResponse(200, { videos, channels }));
});

const searchVideos = asyncHandler(async (req, res) => {
  const { q, category, sort } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  if (!q) throw new ApiError(400, "Search query is required");

  const query = {
    $text: { $search: q },
    status: "published",
    visibility: "public",
  };
  if (category) query.categoryId = category;

  let sortObj = { score: { $meta: "textScore" } };
  if (sort === "latest") sortObj = { publishedAt: -1 };
  if (sort === "views") sortObj = { viewsCount: -1 };

  const [videos, total] = await Promise.all([
    Video.find(query, { score: { $meta: "textScore" } })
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

const searchChannels = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) throw new ApiError(400, "Search query is required");

  const channels = await User.find({
    $or: [
      { name: { $regex: q, $options: "i" } },
      { username: { $regex: q, $options: "i" } },
    ],
    role: { $in: ["creator", "admin"] },
    isActive: true,
  })
    .select("-passwordHash")
    .limit(20);

  res.json(new ApiResponse(200, { channels }));
});

module.exports = { searchAll, searchVideos, searchChannels };

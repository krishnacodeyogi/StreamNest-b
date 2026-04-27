const ApiError = require("../utils/ApiError");

const isCreator = (req, res, next) => {
  if (req.user.role !== "creator" && req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden: Creator access required");
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden: Admin access required");
  }
  next();
};

module.exports = { isCreator, isAdmin };

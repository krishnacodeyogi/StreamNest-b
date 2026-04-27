const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const generateToken = require("../utils/generateToken");

const signup = asyncHandler(async (req, res) => {
  const { name, username, email, password, role } = req.body;

  if (!name || !username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    throw new ApiError(409, "Email or username already in use");
  }

  const allowedRoles = ["viewer", "creator"];
  const userRole = allowedRoles.includes(role) ? role : "viewer";

  const user = await User.create({
    name,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    passwordHash: password,
    role: userRole,
  });

  const token = generateToken(user._id, user.role);

  const userObj = user.toObject();
  delete userObj.passwordHash;

  res.status(201).json(new ApiResponse(201, { token, user: userObj }, "Account created successfully"));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = generateToken(user._id, user.role);

  const userObj = user.toObject();
  delete userObj.passwordHash;

  res.json(new ApiResponse(200, { token, user: userObj }, "Login successful"));
});

const logout = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, {}, "Logged out successfully"));
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });
  // Always return success to prevent email enumeration
  console.log(`Password reset requested for: ${email}`);
  res.json(new ApiResponse(200, {}, "If that email is registered, a reset link has been sent"));
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    throw new ApiError(400, "Token and new password are required");
  }
  res.json(new ApiResponse(200, {}, "Password reset successfully (stub)"));
});

const getMe = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, { user: req.user }, "User fetched successfully"));
});

module.exports = { signup, login, logout, forgotPassword, resetPassword, getMe };

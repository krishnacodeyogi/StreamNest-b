const express = require("express");
const router = express.Router();
const { signup, login, logout, forgotPassword, resetPassword, getMe } = require("../controllers/auth.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", verifyToken, logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", verifyToken, getMe);

module.exports = router;

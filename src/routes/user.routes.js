const express = require("express");
const router = express.Router();
const { getUserByUsername, updateProfile, updateAvatar, updateBanner, getUserVideos } = require("../controllers/user.controller");
const { verifyToken } = require("../middleware/auth");
const { uploadImage } = require("../middleware/upload");

router.get("/:username", getUserByUsername);
router.patch("/profile", verifyToken, updateProfile);
router.patch("/avatar", verifyToken, uploadImage.single("avatar"), updateAvatar);
router.patch("/banner", verifyToken, uploadImage.single("banner"), updateBanner);
router.get("/:id/videos", getUserVideos);

module.exports = router;

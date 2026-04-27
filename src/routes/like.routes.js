const express = require("express");
const router = express.Router();
const { likeVideo, unlikeVideo, checkIfLiked } = require("../controllers/like.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/:videoId", verifyToken, likeVideo);
router.delete("/:videoId", verifyToken, unlikeVideo);
router.get("/:videoId/status", verifyToken, checkIfLiked);

module.exports = router;

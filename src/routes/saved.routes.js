const express = require("express");
const router = express.Router();
const { saveVideo, unsaveVideo, getMySaved } = require("../controllers/saved.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/:videoId", verifyToken, saveVideo);
router.delete("/:videoId", verifyToken, unsaveVideo);
router.get("/my", verifyToken, getMySaved);

module.exports = router;

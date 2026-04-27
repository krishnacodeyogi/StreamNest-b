const express = require("express");
const router = express.Router();
const {
  uploadVideo, getVideos, getVideoById, updateVideo, deleteVideo,
  recordView, getTrending, getRecommended, getRelated,
} = require("../controllers/video.controller");
const { verifyToken } = require("../middleware/auth");
const { isCreator } = require("../middleware/roleCheck");
const { uploadFields, uploadImage } = require("../middleware/upload");

router.post(
  "/upload",
  verifyToken,
  isCreator,
  uploadFields.fields([{ name: "video", maxCount: 1 }, { name: "thumbnail", maxCount: 1 }]),
  uploadVideo
);
router.get("/", getVideos);
router.get("/trending", getTrending);
router.get("/recommended", getRecommended);
router.get("/related/:id", getRelated);
router.get("/:id", getVideoById);
router.patch("/:id", verifyToken, isCreator, uploadImage.single("thumbnail"), updateVideo);
router.delete("/:id", verifyToken, isCreator, deleteVideo);
router.post("/:id/view", recordView);

module.exports = router;

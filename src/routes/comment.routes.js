const express = require("express");
const router = express.Router();
const { addComment, getVideoComments, updateComment, deleteComment } = require("../controllers/comment.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, addComment);
router.get("/video/:videoId", getVideoComments);
router.patch("/:id", verifyToken, updateComment);
router.delete("/:id", verifyToken, deleteComment);

module.exports = router;

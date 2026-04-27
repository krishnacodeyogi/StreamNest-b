const express = require("express");
const router = express.Router();
const { addToHistory, getMyHistory, clearHistory } = require("../controllers/history.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/:videoId", verifyToken, addToHistory);
router.get("/my", verifyToken, getMyHistory);
router.delete("/clear", verifyToken, clearHistory);

module.exports = router;

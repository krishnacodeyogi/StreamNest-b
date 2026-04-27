const express = require("express");
const router = express.Router();
const { subscribeChannel, unsubscribeChannel, getMySubscriptions, checkIfSubscribed } = require("../controllers/subscription.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/:channelId", verifyToken, subscribeChannel);
router.delete("/:channelId", verifyToken, unsubscribeChannel);
router.get("/my", verifyToken, getMySubscriptions);
router.get("/:channelId/status", verifyToken, checkIfSubscribed);

module.exports = router;

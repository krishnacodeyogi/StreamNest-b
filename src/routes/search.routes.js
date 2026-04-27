const express = require("express");
const router = express.Router();
const { searchAll, searchVideos, searchChannels } = require("../controllers/search.controller");

router.get("/", searchAll);
router.get("/videos", searchVideos);
router.get("/channels", searchChannels);

module.exports = router;

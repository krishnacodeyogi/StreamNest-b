const express = require("express");
const router = express.Router();
const {
  getAllUsers, toggleUserActive, getAllVideos, updateVideoStatus, adminDeleteVideo,
  getReports, updateReport, getCategories, createCategory, updateCategory, deleteCategory,
} = require("../controllers/admin.controller");
const { verifyToken } = require("../middleware/auth");
const { isAdmin } = require("../middleware/roleCheck");

router.use(verifyToken, isAdmin);

router.get("/users", getAllUsers);
router.patch("/users/:id/toggle", toggleUserActive);

router.get("/videos", getAllVideos);
router.patch("/videos/:id/status", updateVideoStatus);
router.delete("/videos/:id", adminDeleteVideo);

router.get("/reports", getReports);
router.patch("/reports/:id", updateReport);

router.get("/categories", getCategories);
router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

module.exports = router;

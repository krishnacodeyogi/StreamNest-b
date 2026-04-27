const multer = require("multer");
const ApiError = require("../utils/ApiError");

const storage = multer.memoryStorage();

const videoFileFilter = (req, file, cb) => {
  const allowedMimes = ["video/mp4", "video/webm", "video/ogg", "video/mpeg", "video/quicktime"];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, "Only video files are allowed (mp4, webm, ogg, mpeg, mov)"), false);
  }
};

const imageFileFilter = (req, file, cb) => {
  const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, "Only image files are allowed (jpg, png, webp, gif)"), false);
  }
};

const uploadVideo = multer({
  storage,
  fileFilter: videoFileFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
});

const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const uploadFields = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
});

module.exports = { uploadVideo, uploadImage, uploadFields };

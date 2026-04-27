const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true },
    description: { type: String, default: "" },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    tags: [{ type: String, trim: true, lowercase: true }],
    thumbnailUrl: { type: String, default: "" },
    videoUrl: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    duration: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    visibility: { type: String, enum: ["public", "private", "unlisted"], default: "public" },
    status: { type: String, enum: ["processing", "published", "blocked"], default: "processing" },
    language: { type: String, default: "en" },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    allowComments: { type: Boolean, default: true },
    reportCount: { type: Number, default: 0 },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

videoSchema.index({ creatorId: 1 });
videoSchema.index({ categoryId: 1 });
videoSchema.index({ publishedAt: -1 });
videoSchema.index({ status: 1, visibility: 1 });
videoSchema.index({ tags: 1 });
videoSchema.index({ title: "text", description: "text", tags: "text" });

videoSchema.pre("save", function (next) {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .substring(0, 100);
  }
  next();
});

module.exports = mongoose.model("Video", videoSchema);

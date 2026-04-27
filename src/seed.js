require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("./models/Category");
const User = require("./models/User");

const categories = [
  { name: "Technology", slug: "technology", description: "Tech tutorials, reviews, and discussions" },
  { name: "Gaming", slug: "gaming", description: "Game reviews, walkthroughs, and gaming content" },
  { name: "Music", slug: "music", description: "Music videos, covers, and original songs" },
  { name: "Education", slug: "education", description: "Educational content and tutorials" },
  { name: "Entertainment", slug: "entertainment", description: "Movies, TV shows, and entertainment" },
  { name: "Sports", slug: "sports", description: "Sports highlights, analysis, and fitness" },
  { name: "News", slug: "news", description: "News, current events, and discussions" },
  { name: "Podcasts", slug: "podcasts", description: "Podcast episodes and audio content" },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  // Insert categories
  for (const cat of categories) {
    await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true });
  }
  console.log("Categories seeded");

  // Create admin user
  const existingAdmin = await User.findOne({ email: "admin@streamnest.com" });
  if (!existingAdmin) {
    await User.create({
      name: "Admin",
      username: "admin",
      email: "admin@streamnest.com",
      passwordHash: "Admin@1234",
      role: "admin",
    });
    console.log("Admin user created: admin@streamnest.com / Admin@1234");
  }

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });

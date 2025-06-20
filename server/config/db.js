// /server/config/db.js
const mongoose = require("mongoose");
require("dotenv").config({ path: __dirname + "/.env" });

const uri = process.env.MONGO_URI;
console.log(`"Connecting to MongoDB at ${uri}"`);

if (!uri) {
  console.error("❌ Error: MONGO_URI not found in .env");
  process.exit(1);
}

mongoose
  .connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

module.exports = mongoose;

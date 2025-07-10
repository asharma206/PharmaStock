const User = require("../models/User");

module.exports = async function authorizeAdmin(req, res, next) {
  try {
    const firebaseUid = req.user?.uid;
    if (!firebaseUid) {
      return res.status(401).json({ error: "Missing Firebase UID" });
    }

    const user = await User.findOne({ firebaseUid });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access only" });
    }

    req.userProfile = user;

    next();
  } catch (err) {
    console.error("authorizeAdmin error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const User = require("../models/User");

class AuthController {
  // deprecated
  static async register(req, res) {
    try {
      const user = new User(req.body);
      await user.save();
      res.status(201).send("User registered");
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  // deprecated
  static async login(req, res) {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).send("Invalid credentials");
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token });
  }
  // Called after Firebase auth to ensure user exists in MongoDB
  static async syncFirebaseUser(req, res) {
    try {
      const { uid, email, name } = req.user;

      let user = await User.findOne({ firebaseUid: uid });

      if (!user) {
        user = await User.create({
          firebaseUid: uid,
          email,
          name,
          role: "pending",
        });
      }

      res.status(200).json({ message: "User synced", user });
    } catch (error) {
      console.error("Error syncing Firebase user:", error);
      res.status(500).json({ error: "Failed to sync user" });
    }
  }
  static async getMe(req, res) {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  }
}

module.exports = AuthController;

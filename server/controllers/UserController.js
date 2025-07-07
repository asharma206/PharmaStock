const User = require("../models/User");
const admin = require("firebase-admin");


class UserController {
  static async getAllUsers(req, res) {
    const users = await User.find({}, "-password");
    res.json(users);
  }

  static async updateUser(req, res) {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;

    await user.save();

    try {
      await admin.auth().updateUser(user.firebaseUid, {
        displayName: name,
        email: email,
      });
    } catch (firebaseErr) {
      console.error("Failed to update Firebase user:", firebaseErr.message);
    }

    res.json(user);
  }
}

module.exports = UserController;

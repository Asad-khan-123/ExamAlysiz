const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const User = require("../model/User");

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json({ id: user._id, username: user.username, email: user.email });
  } catch (err) {
    console.error("Get user error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Test = require("../model/Test");
const authMiddleware = require("../middlewares/auth");

router.delete("/delete/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid test ID." });
    }

    const test = await Test.findOneAndDelete({ _id: id, userId });
    if (!test) {
      return res.status(404).json({ message: "Test not found." });
    }

    return res.json({ success: true, message: "Test deleted successfully." });
  } catch (err) {
    console.error("Delete test error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

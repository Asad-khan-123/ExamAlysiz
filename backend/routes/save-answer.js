const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Test = require("../model/Test");
const authMiddleware = require("../middlewares/auth");

router.post("/save-answer", authMiddleware, async (req, res) => {
  try {
    const { testId, questionIndex, selectedOption, review } = req.body;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(testId)) {
      return res.status(400).json({ message: "Invalid test ID." });
    }

    const qIdx = Number(questionIndex);
    if (!Number.isInteger(qIdx) || qIdx < 0) {
      return res.status(400).json({ message: "Invalid question index." });
    }

    const test = await Test.findOne({ _id: testId, userId });
    if (!test) {
      return res.status(404).json({ message: "Test not found." });
    }

    if (qIdx >= test.questions.length) {
      return res.status(400).json({ message: "Question index out of range." });
    }

    if (!test.answers) test.answers = new Map();
    if (!test.reviewFlags) test.reviewFlags = new Map();

    // Update or clear selected option
    if (selectedOption === null) {
      test.answers.delete(String(qIdx));
      test.markModified("answers");
    } else if (typeof selectedOption === "number" && Number.isInteger(selectedOption) && selectedOption >= 0) {
      test.answers.set(String(qIdx), selectedOption);
      test.markModified("answers");
    }

    // Optional review flag update
    if (typeof review === "boolean") {
      if (review) {
        test.reviewFlags.set(String(qIdx), true);
      } else {
        test.reviewFlags.delete(String(qIdx));
      }
      test.markModified("reviewFlags");
    }

    await test.save();

    return res.json({
      success: true,
      answers: Object.fromEntries(test.answers),
      reviewFlags: Object.fromEntries(test.reviewFlags),
    });
  } catch (err) {
    console.error("Save answer error:", err.message);
    return res.status(500).json({ message: "Failed to save answer." });
  }
});

module.exports = router;

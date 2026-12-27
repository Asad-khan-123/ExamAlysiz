const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Test = require("../model/Test");
const authMiddleware = require("../middlewares/auth");

function sanitizeForReattempt(test) {
  return {
    _id: test._id,
    testId: test._id,
    title: test.title || "Untitled Assessment",
    subject: test.subject || "General",
    source: test.source || "pdf",
    duration: test.duration,
    negativeMarking: test.negativeMarking || 0,
    submitted: false,
    questions: test.questions.map((q) => ({
      question: q.question,
      topic: q.topic || "General",
      difficulty: q.difficulty || "medium",
      options: q.options.map((o) => ({ text: o.text })),
    })),
    answers: {},
  };
}

router.post("/reattempt/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid test ID." });
    }

    const test = await Test.findOne({ _id: id, userId });
    if (!test) {
      return res.status(404).json({ message: "Test not found." });
    }

    // Preserve attemptHistory while resetting active attempt state
    test.answers = new Map();
    test.reviewFlags = new Map();
    test.submitted = false;
    test.markModified("answers");
    test.markModified("reviewFlags");
    await test.save();

    return res.json({
      success: true,
      test: sanitizeForReattempt(test),
    });
  } catch (err) {
    console.error("Reattempt route error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Test = require("../model/Test");
const auth = require("../middlewares/auth");

function sanitizeTestForTaking(test) {
  const answersObj = test.answers ? Object.fromEntries(test.answers) : {};
  const reviewObj = test.reviewFlags ? Object.fromEntries(test.reviewFlags) : {};

  // Combine saved answers + review flags into frontend state format
  const mergedAnswers = {};
  for (const [key, value] of Object.entries(answersObj)) {
    mergedAnswers[key] = { selected: value, review: Boolean(reviewObj[key]) };
  }
  for (const [key, isReviewed] of Object.entries(reviewObj)) {
    if (!mergedAnswers[key]) {
      mergedAnswers[key] = { review: Boolean(isReviewed) };
    }
  }

  return {
    testId: test._id,
    title: test.title || "Untitled Assessment",
    subject: test.subject || "General",
    source: test.source || "pdf",
    duration: test.duration,
    negativeMarking: test.negativeMarking || 0,
    submitted: Boolean(test.submitted),
    questions: test.questions.map((q) => ({
      question: q.question,
      topic: q.topic || "General",
      difficulty: q.difficulty || "medium",
      // Strip `correct` and `explanation` so answers cannot be inspected during an active exam
      options: q.options.map((o) => ({ text: o.text })),
    })),
    answers: mergedAnswers,
  };
}

// Get latest test for logged-in user
router.get("/get-test", auth, async (req, res) => {
  try {
    const test = await Test.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    if (!test) return res.status(404).json({ message: "No test found." });
    return res.json(sanitizeTestForTaking(test));
  } catch (err) {
    console.error("Get test error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

// Get specific test by ID for taking/resuming
router.get("/get-test/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid test ID." });
    }

    const test = await Test.findOne({ _id: id, userId: req.user.id });
    if (!test) return res.status(404).json({ message: "Test not found." });
    return res.json(sanitizeTestForTaking(test));
  } catch (err) {
    console.error("Get test by ID error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

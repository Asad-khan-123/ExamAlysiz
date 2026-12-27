const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Test = require("../model/Test");
const authMiddleware = require("../middlewares/auth");

router.get("/result/:id", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const testId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(testId)) {
      return res.status(400).json({ message: "Invalid test ID." });
    }

    const test = await Test.findOne({ _id: testId, userId });
    if (!test) return res.status(404).json({ message: "Test not found." });

    const latestScore =
      test.score && test.score.length > 0
        ? test.score[0]
        : test.attemptHistory && test.attemptHistory.length > 0
          ? test.attemptHistory[test.attemptHistory.length - 1]
          : null;

    if (!latestScore) {
      return res.status(400).json({ message: "No score found. Submit the test first." });
    }

    // Build topic-wise performance breakdown
    const topicMap = new Map();
    test.questions.forEach((q, idx) => {
      const topic = q.topic || "General";
      if (!topicMap.has(topic)) {
        topicMap.set(topic, { topic, total: 0, correct: 0, wrong: 0, notAttempted: 0 });
      }
      const stats = topicMap.get(topic);
      stats.total += 1;

      const selected = test.answers?.get(String(idx));
      if (selected === undefined || selected === null) {
        stats.notAttempted += 1;
      } else if (q.options?.[selected]?.correct) {
        stats.correct += 1;
      } else {
        stats.wrong += 1;
      }
    });

    const topicBreakdown = Array.from(topicMap.values()).map((t) => ({
      ...t,
      accuracy:
        t.correct + t.wrong > 0 ? Math.round((t.correct / (t.correct + t.wrong)) * 100) : 0,
    }));

    return res.json({
      score: latestScore,
      title: test.title || "Untitled Assessment",
      subject: test.subject || "General",
      source: test.source || "pdf",
      duration: test.duration,
      negativeMarking: test.negativeMarking || 0,
      attemptHistory: test.attemptHistory || [],
      topicBreakdown,
    });
  } catch (err) {
    console.error("Result route error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

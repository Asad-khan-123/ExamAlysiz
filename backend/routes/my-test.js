const express = require("express");
const router = express.Router();
const Test = require("../model/Test");
const auth = require("../middlewares/auth");

// Previous tests route (protected)
router.get("/previous-tests", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const tests = await Test.find({ userId })
      .sort({ createdAt: -1 })
      .select("-questions.options.correct -questions.explanation");

    const formatted = tests.map((t) => ({
      _id: t._id,
      title: t.title || "Untitled Assessment",
      subject: t.subject || "General",
      source: t.source || "pdf",
      duration: t.duration,
      negativeMarking: t.negativeMarking || 0,
      questionCount: t.questions.length,
      submitted: Boolean(t.submitted),
      score: t.score?.[0] || null,
      attemptCount: t.attemptHistory?.length || (t.submitted ? 1 : 0),
      createdAt: t.createdAt,
    }));

    return res.json(formatted);
  } catch (err) {
    console.error("Previous tests error:", err.message);
    return res.status(500).json({ message: "Something went wrong." });
  }
});

module.exports = router;

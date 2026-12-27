const express = require("express");
const auth = require("../middlewares/auth");
const Test = require("../model/Test");
const { normalizeQuestion } = require("../utils/convertTextToJson");

const router = express.Router();

const ALLOWED_NEGATIVE_MARKS = new Set([0, 0.25, 0.33, 0.5, 1]);

router.post("/start-test", auth, async (req, res) => {
  try {
    let {
      duration,
      questions,
      title,
      subject,
      source,
      negativeMarking,
    } = req.body;

    const parsedDuration = Number(duration);
    if (!parsedDuration || parsedDuration < 1 || parsedDuration > 300) {
      return res.status(400).json({ message: "Duration must be between 1 and 300 minutes." });
    }

    if (!questions) {
      return res.status(400).json({ message: "Questions are required." });
    }

    if (!Array.isArray(questions)) {
      try {
        questions = JSON.parse(questions);
      } catch {
        return res.status(400).json({ message: "Questions must be a valid array." });
      }
    }

    const normalizedQuestions = questions.map(normalizeQuestion).filter(Boolean);

    if (normalizedQuestions.length === 0) {
      return res.status(400).json({ message: "No valid questions provided." });
    }

    const negMark = Number(negativeMarking) || 0;
    const safeNegMark = ALLOWED_NEGATIVE_MARKS.has(negMark) ? negMark : 0;

    const test = new Test({
      userId: req.user.id,
      title: String(title || "Untitled Assessment").trim().slice(0, 120) || "Untitled Assessment",
      subject: String(subject || "General").trim().slice(0, 60) || "General",
      source: source === "ai-topic" ? "ai-topic" : "pdf",
      duration: parsedDuration,
      negativeMarking: safeNegMark,
      questions: normalizedQuestions,
      answers: new Map(),
      reviewFlags: new Map(),
    });

    await test.save();

    return res.status(201).json({
      message: "Test created successfully.",
      testId: test._id,
      test: {
        _id: test._id,
        title: test.title,
        subject: test.subject,
        source: test.source,
        duration: test.duration,
        negativeMarking: test.negativeMarking,
        questionCount: test.questions.length,
        createdAt: test.createdAt,
      },
    });
  } catch (err) {
    console.error("Start test error:", err.message);
    return res.status(500).json({ message: "Server error while creating test." });
  }
});

module.exports = router;

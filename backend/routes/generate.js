const express = require("express");
const auth = require("../middlewares/auth");
const { generateQuestionsFromTopic } = require("../utils/convertTextToJson");

const router = express.Router();

router.post("/generate-ai", auth, async (req, res) => {
  try {
    const topic = String(req.body.topic || "").trim();
    const count = Number(req.body.count) || 10;
    const difficulty = String(req.body.difficulty || "medium").trim().toLowerCase();
    const context = String(req.body.context || "").trim();

    if (!topic || topic.length < 3) {
      return res.status(400).json({
        message: "Please enter a topic (at least 3 characters) to generate questions.",
      });
    }

    if (count < 3 || count > 25) {
      return res.status(400).json({
        message: "Question count must be between 3 and 25.",
      });
    }

    const questions = await generateQuestionsFromTopic({
      topic,
      count,
      difficulty,
      context,
    });

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(502).json({
        message: "AI could not generate valid questions for this topic. Please try again.",
      });
    }

    return res.json({
      questions,
      meta: {
        topic,
        difficulty,
        questionCount: questions.length,
        source: "ai-topic",
      },
    });
  } catch (error) {
    console.error("Error in /test/generate-ai route:", error.message);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Failed to generate questions with AI.",
    });
  }
});

module.exports = router;

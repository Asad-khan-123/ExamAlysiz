const express = require("express");
const auth = require("../middlewares/auth");
const Test = require("../model/Test");
const mongoose = require("mongoose");
const { explainQuestionWithAI } = require("../utils/convertTextToJson");

const router = express.Router();

router.post("/explain", auth, async (req, res) => {
  try {
    const { testId, questionIndex } = req.body;
    const qIdx = Number(questionIndex);

    if (!mongoose.Types.ObjectId.isValid(testId) || !Number.isInteger(qIdx) || qIdx < 0) {
      return res.status(400).json({ message: "Invalid test or question reference." });
    }

    const test = await Test.findOne({ _id: testId, userId: req.user.id });
    if (!test || !test.questions[qIdx]) {
      return res.status(404).json({ message: "Question not found." });
    }

    const question = test.questions[qIdx];
    const userAnswerIndex = test.answers?.get(String(qIdx));

    const explanation = await explainQuestionWithAI({
      question: question.question,
      options: question.options,
      userAnswerIndex: typeof userAnswerIndex === "number" ? userAnswerIndex : undefined,
    });

    // Cache the AI explanation on the question so future views are instant
    question.explanation = explanation;
    test.markModified("questions");
    await test.save();

    return res.json({ explanation });
  } catch (error) {
    console.error("Error in /test/explain route:", error.message);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Failed to generate explanation.",
    });
  }
});

module.exports = router;

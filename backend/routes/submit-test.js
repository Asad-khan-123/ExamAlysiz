const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Test = require("../model/Test");
const authMiddleware = require("../middlewares/auth");

router.post("/submit-test/:id", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const testId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(testId)) {
      return res.status(400).json({ message: "Invalid test ID." });
    }

    const test = await Test.findOne({ _id: testId, userId });
    if (!test) return res.status(404).json({ message: "Test not found." });

    let correct = 0;
    let attempted = 0;

    test.questions.forEach((q, index) => {
      const selectedOption = test.answers?.get(String(index));
      if (selectedOption !== undefined && selectedOption !== null) {
        attempted += 1;
        if (q.options && q.options[selectedOption] && q.options[selectedOption].correct) {
          correct += 1;
        }
      }
    });

    const total = test.questions.length;
    const wrong = attempted - correct;
    const notAttempted = total - attempted;
    const negMark = Number(test.negativeMarking) || 0;
    const marksObtained = Number((correct - wrong * negMark).toFixed(2));
    const maxMarks = total;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const percentage = maxMarks > 0 ? Math.max(0, Math.round((marksObtained / maxMarks) * 100)) : 0;

    const scoreEntry = {
      attempted,
      correct,
      wrong,
      notAttempted,
      total,
      marksObtained,
      maxMarks,
      accuracy,
      percentage,
      submittedAt: new Date(),
    };

    // Keep latest score in `score` and full history in `attemptHistory`
    test.score = [scoreEntry];
    if (!Array.isArray(test.attemptHistory)) {
      test.attemptHistory = [];
    }
    test.attemptHistory.push(scoreEntry);
    test.submitted = true;

    test.markModified("score");
    test.markModified("attemptHistory");
    await test.save();

    return res.json({
      message: "Test submitted successfully.",
      score: scoreEntry,
      attemptCount: test.attemptHistory.length,
    });
  } catch (err) {
    console.error("Submit test error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

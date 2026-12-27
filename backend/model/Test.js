const mongoose = require("mongoose");

const scoreEntrySchema = new mongoose.Schema(
  {
    attempted: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    wrong: { type: Number, default: 0 },
    notAttempted: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    marksObtained: { type: Number, default: 0 },
    maxMarks: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const testSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  title: {
    type: String,
    trim: true,
    default: "Untitled Assessment",
    maxlength: 120,
  },
  subject: {
    type: String,
    trim: true,
    default: "General",
    maxlength: 60,
  },
  source: {
    type: String,
    enum: ["pdf", "ai-topic"],
    default: "pdf",
  },
  duration: {
    type: Number,
    required: true,
    min: 1,
    max: 300,
  },
  negativeMarking: {
    type: Number,
    default: 0,
    min: 0,
    max: 2,
  },
  questions: [
    {
      question: { type: String, required: true },
      options: [
        {
          text: String,
          correct: Boolean,
        },
      ],
      topic: { type: String, default: "General" },
      difficulty: {
        type: String,
        enum: ["easy", "medium", "hard"],
        default: "medium",
      },
      explanation: { type: String, default: "" },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  score: [scoreEntrySchema],
  attemptHistory: [scoreEntrySchema],
  submitted: {
    type: Boolean,
    default: false,
  },
  answers: { type: Map, of: Number, default: {} },
  reviewFlags: { type: Map, of: Boolean, default: {} },
});

module.exports = mongoose.model("Test", testSchema);

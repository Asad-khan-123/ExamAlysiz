const { ChatPromptTemplate } = require("@langchain/core/prompts");
const { StringOutputParser } = require("@langchain/core/output_parsers");
const { z } = require("zod");
const { createChatGroq, handleGroqError } = require("./groqClient");

const MAX_CHUNK_CHARS = 10000;
const ALLOWED_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

// Zod schema for LangChain structured output
const OptionSchema = z.object({
  text: z.string().describe("Option text without prefixes like A) or 1)"),
  correct: z.boolean().describe("True if this option is the single correct answer"),
});

const QuestionSchema = z.object({
  question: z.string().describe("Clear question text without leading question number"),
  options: z
    .array(OptionSchema)
    .min(2)
    .describe("Multiple-choice answer options with exactly one correct option"),
  topic: z.string().describe("Short 1-3 word topic/subject label"),
  difficulty: z.enum(["easy", "medium", "hard"]).describe("Estimated question difficulty"),
  explanation: z
    .string()
    .describe("Concise 1-2 sentence explanation of why the correct answer is right"),
});

const QuestionsResponseSchema = z.object({
  questions: z.array(QuestionSchema).describe("List of structured MCQ questions"),
});

function normalizeDifficulty(value) {
  const normalized = String(value || "medium").trim().toLowerCase();
  return ALLOWED_DIFFICULTIES.has(normalized) ? normalized : "medium";
}

function normalizeQuestion(raw) {
  if (!raw || typeof raw !== "object") return null;

  const questionText = String(raw.question || raw.Question || "").trim();
  if (!questionText) return null;

  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const options = rawOptions
    .map((opt) => ({
      text: String(opt?.text || opt?.Text || "").trim(),
      correct: Boolean(opt?.correct),
    }))
    .filter((opt) => opt.text.length > 0);

  if (options.length < 2) return null;

  // Enforce exactly one correct option for single-choice MCQ consistency
  const correctCount = options.filter((o) => o.correct).length;
  if (correctCount === 0) {
    options[0].correct = true;
  } else if (correctCount > 1) {
    let foundFirst = false;
    for (const opt of options) {
      if (opt.correct && !foundFirst) {
        foundFirst = true;
      } else if (opt.correct) {
        opt.correct = false;
      }
    }
  }

  return {
    question: questionText.slice(0, 1500),
    options: options.slice(0, 6).map((opt) => ({
      text: opt.text.slice(0, 500),
      correct: opt.correct,
    })),
    topic: String(raw.topic || "General").trim().slice(0, 80) || "General",
    difficulty: normalizeDifficulty(raw.difficulty),
    explanation: String(raw.explanation || "").trim().slice(0, 1000),
  };
}

function chunkText(text, maxChars = MAX_CHUNK_CHARS) {
  const normalized = String(text || "").trim();
  if (normalized.length <= maxChars) return [normalized];

  const chunks = [];
  let cursor = 0;

  while (cursor < normalized.length && chunks.length < 3) {
    let end = Math.min(cursor + maxChars, normalized.length);
    if (end < normalized.length) {
      const lastBreak = normalized.lastIndexOf("\n", end);
      if (lastBreak > cursor + maxChars * 0.6) {
        end = lastBreak;
      }
    }
    const piece = normalized.slice(cursor, end).trim();
    if (piece) chunks.push(piece);
    cursor = end;
  }

  return chunks;
}

/**
 * Extract structured MCQ questions from PDF text using LangChain + ChatGroq.
 */
async function convertTextToJson(text) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return [];

  try {
    const model = createChatGroq({ temperature: 0.2, maxTokens: 4096 });
    const structuredModel = model.withStructuredOutput(QuestionsResponseSchema);

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        `You are an expert exam parser. Convert raw exam/PDF text into structured multiple-choice questions.
Rules:
- Extract all real questions present in the text.
- If a question is slightly distorted by PDF extraction, clean up its phrasing while preserving meaning.
- If options are missing or fewer than 4, complete them to 4 realistic options with EXACTLY ONE marked correct: true.
- If the answer key is not explicitly in the text, use your subject knowledge to mark the factually correct option.
- Remove question numbers like "Q1." or option prefixes like "A)" from the text fields.
- Include a short topic label, difficulty (easy/medium/hard), and a concise 1-2 sentence explanation.`,
      ],
      ["human", "Parse the following PDF text into structured MCQs:\n\n{chunk}"],
    ]);

    const chain = prompt.pipe(structuredModel);
    const chunks = chunkText(cleanText);
    const allQuestions = [];
    const seenQuestions = new Set();

    for (const chunk of chunks) {
      const result = await chain.invoke({ chunk });
      const list = Array.isArray(result?.questions) ? result.questions : [];

      for (const rawQ of list) {
        const normalized = normalizeQuestion(rawQ);
        if (!normalized) continue;
        const key = normalized.question.toLowerCase().replace(/\s+/g, " ");
        if (!seenQuestions.has(key)) {
          seenQuestions.add(key);
          allQuestions.push(normalized);
        }
      }
    }

    return allQuestions;
  } catch (err) {
    throw handleGroqError(err);
  }
}

/**
 * Generate brand-new MCQs from any topic or syllabus notes using LangChain + ChatGroq.
 */
async function generateQuestionsFromTopic({
  topic,
  count = 10,
  difficulty = "medium",
  context = "",
}) {
  const safeTopic = String(topic || "").trim().slice(0, 200);
  const safeCount = Math.min(Math.max(Number(count) || 10, 3), 25);
  const safeDifficulty = normalizeDifficulty(difficulty);
  const safeContext = String(context || "").trim().slice(0, 6000);

  try {
    const model = createChatGroq({ temperature: 0.4, maxTokens: 4096 });
    const structuredModel = model.withStructuredOutput(QuestionsResponseSchema);

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        `You are an expert university exam creator. Generate accurate, unambiguous multiple-choice questions.
Rules:
- Generate EXACTLY {count} high-quality unique questions.
- Each question must have exactly 4 distinct options with EXACTLY ONE marked correct: true.
- Target overall difficulty: "{difficulty}".
- Vary the position of the correct option across A, B, C, and D.
- Include a specific subtopic label and a concise 1-2 sentence explanation for every question.
- Avoid trivial "all of the above" options unless genuinely educational.`,
      ],
      [
        "human",
        "Topic: {topic}\nDifficulty: {difficulty}\nAdditional syllabus/notes context:\n{context}",
      ],
    ]);

    const chain = prompt.pipe(structuredModel);
    const result = await chain.invoke({
      topic: safeTopic,
      count: safeCount,
      difficulty: safeDifficulty,
      context: safeContext || "None provided. Cover core concepts thoroughly.",
    });

    const list = Array.isArray(result?.questions) ? result.questions : [];
    return list.map(normalizeQuestion).filter(Boolean);
  } catch (err) {
    throw handleGroqError(err);
  }
}

/**
 * Generate a step-by-step tutor explanation for a specific question using LangChain + ChatGroq.
 */
async function explainQuestionWithAI({ question, options, userAnswerIndex }) {
  const formattedOptions = (options || [])
    .map((opt, idx) => {
      const label = String.fromCharCode(65 + idx);
      const flags = [];
      if (opt.correct) flags.push("CORRECT ANSWER");
      if (idx === userAnswerIndex) flags.push("STUDENT SELECTED");
      return `${label}. ${opt.text}${flags.length ? ` [${flags.join(", ")}]` : ""}`;
    })
    .join("\n");

  try {
    const model = createChatGroq({ temperature: 0.3, maxTokens: 700 });
    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        "You are a concise, encouraging academic tutor. Explain why the correct option is right, briefly point out why the student's wrong choice (if any) is incorrect, and give one quick memory tip or takeaway. Keep it under 150 words using plain readable text (no raw HTML).",
      ],
      ["human", "Question: {question}\n\nOptions:\n{formattedOptions}"],
    ]);

    const chain = prompt.pipe(model).pipe(new StringOutputParser());
    const explanation = await chain.invoke({
      question,
      formattedOptions,
    });

    return String(explanation || "").trim();
  } catch (err) {
    throw handleGroqError(err);
  }
}

module.exports = convertTextToJson;
module.exports.convertTextToJson = convertTextToJson;
module.exports.generateQuestionsFromTopic = generateQuestionsFromTopic;
module.exports.explainQuestionWithAI = explainQuestionWithAI;
module.exports.normalizeQuestion = normalizeQuestion;

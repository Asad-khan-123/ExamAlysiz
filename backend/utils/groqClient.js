const { ChatGroq } = require("@langchain/groq");

const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

function getGroqConfig() {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

  if (!apiKey) {
    const err = new Error(
      "GROQ_API_KEY is not configured. Please add GROQ_API_KEY to backend/.env and restart the server."
    );
    err.statusCode = 503;
    throw err;
  }

  return { apiKey, model };
}

/**
 * Create a configured LangChain ChatGroq instance.
 */
function createChatGroq({
  temperature = 0.2,
  maxTokens = 4096,
  maxRetries = 2,
} = {}) {
  const { apiKey, model } = getGroqConfig();

  return new ChatGroq({
    apiKey,
    model,
    temperature,
    maxTokens,
    maxRetries,
  });
}

/**
 * Normalize LangChain/Groq API errors into user-friendly HTTP errors.
 */
function handleGroqError(err) {
  const status = err?.status || err?.response?.status;
  const msg = String(err?.message || "");

  console.error("LangChain Groq error:", msg.slice(0, 400));

  if (status === 401 || /invalid api key|unauthorized/i.test(msg)) {
    const e = new Error("Invalid GROQ_API_KEY. Please verify your key in backend/.env.");
    e.statusCode = 502;
    return e;
  }

  if (status === 429 || /rate limit/i.test(msg)) {
    const e = new Error("Groq API rate limit reached. Please wait a moment and try again.");
    e.statusCode = 429;
    return e;
  }

  if (err?.statusCode) {
    return err;
  }

  const fallback = new Error("AI service failed to process the request. Please try again.");
  fallback.statusCode = 502;
  return fallback;
}

module.exports = {
  createChatGroq,
  handleGroqError,
  DEFAULT_GROQ_MODEL,
};

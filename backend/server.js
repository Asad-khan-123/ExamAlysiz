const express = require("express");
const cors = require("cors");
require("dotenv").config();

const mongoConnect = require("./utils/db");
const upload = require("./routes/upload");
const auth = require("./routes/auth");
const submitTest = require("./routes/submit-test");
const test = require("./routes/test");
const saveAnswer = require("./routes/save-answer");
const myTest = require("./routes/my-test");
const getTest = require("./routes/get-test");
const getUser = require("./routes/getUser");
const reattempt = require("./routes/reattempt");
const result = require("./routes/result");
const deleteTest = require("./routes/deleteTest");
const analyze = require("./routes/analyze");
const generate = require("./routes/generate");
const explain = require("./routes/explain");

const app = express();

// Basic security headers
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

// Strict CORS configuration
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server requests with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));

// Lightweight in-memory rate limiter (per IP, 120 req/min general; 20 req/min for AI routes)
const rateBuckets = new Map();
function createRateLimiter({ windowMs, max }) {
  return (req, res, next) => {
    const key = `${req.ip}:${max}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);

    if (!bucket || now - bucket.start > windowMs) {
      rateBuckets.set(key, { start: now, count: 1 });
      return next();
    }

    bucket.count += 1;
    if (bucket.count > max) {
      return res.status(429).json({ message: "Too many requests. Please slow down and try again." });
    }
    return next();
  };
}

// Periodically prune stale buckets to prevent memory growth
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets.entries()) {
    if (now - bucket.start > 120000) {
      rateBuckets.delete(key);
    }
  }
}, 60000).unref();

app.use(createRateLimiter({ windowMs: 60 * 1000, max: 120 }));
const aiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 20 });

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    aiConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
    aiProvider: "groq",
  });
});

// Routes
app.use("/auth", auth);
app.use("/user", getUser);
app.use("/upload", aiLimiter);
app.use("/", upload);
app.use("/test/generate-ai", aiLimiter);
app.use("/test/explain", aiLimiter);
app.use("/test", getTest);
app.use("/test", test);
app.use("/test", submitTest);
app.use("/test", saveAnswer);
app.use("/test", myTest);
app.use("/test", reattempt);
app.use("/test", result);
app.use("/test", deleteTest);
app.use("/test", analyze);
app.use("/test", generate);
app.use("/test", explain);

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err.message);
  if (err.message === "Origin not allowed by CORS") {
    return res.status(403).json({ message: "Forbidden origin" });
  }
  res.status(err.statusCode || 500).json({ message: "Something went wrong on the server." });
});

const PORT = Number(process.env.PORT) || 8000;

mongoConnect()
  .then(() => {
    app.listen(PORT, "127.0.0.1", () => {
      console.log(`Server is running at http://127.0.0.1:${PORT}`);
      if (!process.env.GROQ_API_KEY?.trim()) {
        console.warn("WARNING: GROQ_API_KEY is not set in backend/.env. AI features will be disabled until configured.");
      }
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
  });

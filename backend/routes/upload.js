const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const convertTextToJson = require("../utils/convertTextToJson");
const auth = require("../middlewares/auth");

const router = express.Router();

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE_BYTES },
  fileFilter(req, file, cb) {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = file.originalname.toLowerCase().endsWith(".pdf");
    if (!isPdfMime && !isPdfExt) {
      return cb(new Error("Only PDF files are allowed."));
    }
    cb(null, true);
  },
});

function hasPdfMagicBytes(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= 5 &&
    buffer.subarray(0, 5).toString("ascii") === "%PDF-"
  );
}

router.post("/upload", auth, (req, res, next) => {
  upload.single("pdf")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({ message: "PDF file exceeds the 10 MB limit." });
      }
      return res.status(400).json({ message: err.message || "Invalid file upload." });
    }
    return next();
  });
}, async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "Please select a PDF file to upload." });
    }

    if (!hasPdfMagicBytes(req.file.buffer)) {
      return res.status(400).json({ message: "The uploaded file is not a valid PDF document." });
    }

    const data = await pdfParse(req.file.buffer);
    if (!data || typeof data.text !== "string" || data.text.trim().length < 20) {
      return res.status(400).json({
        message: "Could not extract readable text from this PDF. Make sure it is not a scanned image.",
      });
    }

    const questions = await convertTextToJson(data.text);

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(422).json({
        message: "No valid questions could be extracted from this PDF. Try a clearer question paper.",
      });
    }

    return res.json({
      questions,
      meta: {
        pageCount: data.numpages || 1,
        questionCount: questions.length,
        source: "pdf",
      },
    });
  } catch (error) {
    console.error("Error in /upload route:", error.message);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Failed to process PDF with AI.",
    });
  }
});

module.exports = router;

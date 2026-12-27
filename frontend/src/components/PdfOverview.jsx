import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileUp,
  Sparkles,
  Loader2,
  Trash2,
  CheckCircle2,
  ArrowRight,
  FileText,
  BrainCircuit,
  X,
} from "lucide-react";
import { apiRequest, getToken } from "../utils/api";
import { useToast } from "./Toast";

const DIFFICULTY_STYLES = {
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard: "bg-rose-50 text-rose-700 border-rose-200",
};

const TOPIC_SUGGESTIONS = [
  "DBMS Normalization & SQL",
  "Operating Systems Deadlocks",
  "DSA Trees & Graphs",
  "Computer Networks TCP/IP",
  "React Hooks & State",
  "OOP Principles in Java",
];

function CreateTest() {
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState("pdf"); // "pdf" | "ai"
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // AI generator fields
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(10);
  const [context, setContext] = useState("");

  // Shared state
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [meta, setMeta] = useState(null);

  const ensureAuth = () => {
    if (!getToken()) {
      toast.error("Please log in first to create a test.");
      navigate("/login");
      return false;
    }
    return true;
  };

  const handleFileSelect = (selected) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a valid .pdf file.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      toast.error("PDF file size must be under 10 MB.");
      return;
    }
    setFile(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    handleFileSelect(dropped);
  };

  const handlePdfUpload = async () => {
    if (!ensureAuth()) return;
    if (!file) {
      toast.error("Please select a PDF file first.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const data = await apiRequest("/upload", {
        method: "POST",
        body: formData,
      });

      setQuestions(data.questions || []);
      setMeta({
        title: file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim(),
        subject: data.questions?.[0]?.topic || "General",
        source: "pdf",
      });
      toast.success(`Extracted ${data.questions.length} questions using Groq AI!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    if (!ensureAuth()) return;
    if (topic.trim().length < 3) {
      toast.error("Please enter a topic (at least 3 characters).");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/test/generate-ai", {
        method: "POST",
        body: JSON.stringify({
          topic: topic.trim(),
          difficulty,
          count,
          context: context.trim(),
        }),
      });

      setQuestions(data.questions || []);
      setMeta({
        title: `${topic.trim()} (${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)})`,
        subject: topic.trim().slice(0, 50),
        source: "ai-topic",
      });
      toast.success(`Generated ${data.questions.length} custom MCQs!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeQuestion = (idx) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const proceedToConfig = () => {
    if (questions.length === 0) {
      toast.error("At least one question is required.");
      return;
    }
    navigate("/time-select", { state: { questions, meta } });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Groq AI Powered
          </span>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Create Test Studio</h1>
          <p className="text-slate-600 text-sm mt-1">
            Upload a question paper PDF or generate fresh MCQs from any topic.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-center sm:self-auto">
          <button
            type="button"
            onClick={() => setMode("pdf")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              mode === "pdf"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileUp className="w-4 h-4" />
            Upload PDF
          </button>
          <button
            type="button"
            onClick={() => setMode("ai")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              mode === "ai"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            AI Generator
          </button>
        </div>
      </div>

      {/* Input Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {mode === "pdf" ? (
            <motion.div
              key="pdf"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-50/70"
                    : file
                      ? "border-emerald-300 bg-emerald-50/40"
                      : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50/70"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  className="hidden"
                />

                {file ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{file.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to parse
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                    >
                      <X className="w-3.5 h-3.5" /> Remove file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <FileUp className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">
                        Drop your PDF question paper here
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        or <span className="text-indigo-600 font-medium">browse files</span> • Max 10 MB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePdfUpload}
                  disabled={!file || loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm shadow-indigo-600/20 transition"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Parsing PDF with Groq AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Extract Questions
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="ai"
              onSubmit={handleGenerateAI}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Topic or Subject *
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., DBMS Normalization, OS Process Scheduling, Computer Networks"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                  required
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {TOPIC_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setTopic(s)}
                      className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 font-medium transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Difficulty
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["easy", "medium", "hard"].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`py-2 rounded-xl text-sm font-semibold capitalize border transition ${
                          difficulty === lvl
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Number of Questions
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCount(num)}
                        className={`py-2 rounded-xl text-sm font-semibold border transition ${
                          count === num
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Optional Notes / Syllabus Focus
                </label>
                <textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  rows={3}
                  placeholder="Paste short syllabus bullets or specific concepts you want covered..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm shadow-indigo-600/20 transition"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating Quiz with Groq AI...
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="w-4 h-4" />
                      Generate {count} MCQs
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive Question Preview */}
      <AnimatePresence>
        {questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <h2 className="font-bold text-slate-900">
                    {questions.length} Questions Ready
                  </h2>
                  <p className="text-xs text-slate-600">
                    Review or remove any question before configuring your exam timer.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={proceedToConfig}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition"
              >
                Configure & Start Test
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-indigo-200 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          Q{idx + 1}
                        </span>
                        {q.topic && (
                          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                            {q.topic}
                          </span>
                        )}
                        <span
                          className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                            DIFFICULTY_STYLES[q.difficulty] || DIFFICULTY_STYLES.medium
                          }`}
                        >
                          {q.difficulty || "medium"}
                        </span>
                      </div>
                      <h3 className="font-semibold text-slate-900 leading-snug">{q.question}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeQuestion(idx)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Remove question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                    {q.options?.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`text-xs sm:text-sm px-3 py-2 rounded-lg border flex items-center gap-2 ${
                          opt.correct
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-medium"
                            : "bg-slate-50 border-slate-200/70 text-slate-600"
                        }`}
                      >
                        <span className="font-bold opacity-70">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        <span>{opt.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CreateTest;

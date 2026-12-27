import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Timer, BookOpen, MinusCircle, ArrowRight, Loader2, ArrowLeft } from "lucide-react";
import { apiRequest, getToken } from "../utils/api";
import { useToast } from "./Toast";

const DURATION_PRESETS = [5, 10, 15, 30, 45, 60];
const NEGATIVE_OPTIONS = [
  { value: 0, label: "No Negative" },
  { value: 0.25, label: "-0.25" },
  { value: 0.33, label: "-0.33" },
  { value: 0.5, label: "-0.50" },
  { value: 1, label: "-1.00" },
];

const TimeLimit = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const { questions = [], meta = {} } = location.state || {};

  const [title, setTitle] = useState(meta?.title || "Practice Mock Test");
  const [subject, setSubject] = useState(meta?.subject || questions[0]?.topic || "General");
  const [duration, setDuration] = useState(Math.max(5, Math.min(60, questions.length * 2 || 10)));
  const [negativeMarking, setNegativeMarking] = useState(0);
  const [loading, setLoading] = useState(false);

  if (!questions.length) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900 mb-2">No questions loaded</h2>
        <p className="text-sm text-slate-500 mb-6">
          Please upload a PDF or generate questions with AI first.
        </p>
        <Link
          to="/createTest"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Go to Create Studio
        </Link>
      </div>
    );
  }

  const handleStartTest = async (e) => {
    e.preventDefault();
    if (!getToken()) {
      toast.error("Please log in first.");
      navigate("/login");
      return;
    }

    const parsedDuration = Number(duration);
    if (!parsedDuration || parsedDuration < 1 || parsedDuration > 300) {
      toast.error("Duration must be between 1 and 300 minutes.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/test/start-test", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim() || "Practice Mock Test",
          subject: subject.trim() || "General",
          source: meta?.source || "pdf",
          duration: parsedDuration,
          negativeMarking,
          questions,
        }),
      });

      toast.success("Test created! Good luck.");
      navigate(`/take-test/${data.testId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8"
      >
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-slate-900">Configure Your Exam</h1>
          <p className="text-sm text-slate-500 mt-1">
            Customize title, timer, and marking scheme for {questions.length} questions.
          </p>
        </div>

        <form onSubmit={handleStartTest} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Test Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-slate-400" />
                Subject Tag
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={60}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-indigo-600" />
              Duration (minutes)
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDuration(preset)}
                  className={`py-2 rounded-xl text-sm font-semibold border transition ${
                    Number(duration) === preset
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
            <input
              type="number"
              min={1}
              max={300}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
              <MinusCircle className="w-4 h-4 text-rose-500" />
              Negative Marking (per wrong answer)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {NEGATIVE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setNegativeMarking(opt.value)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                    negativeMarking === opt.value
                      ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
            <div>
              <span className="text-slate-500">Total Questions:</span>{" "}
              <span className="font-bold text-slate-900">{questions.length}</span>
            </div>
            <div>
              <span className="text-slate-500">Max Marks:</span>{" "}
              <span className="font-bold text-slate-900">{questions.length}</span>
            </div>
            <div>
              <span className="text-slate-500">Marking:</span>{" "}
              <span className="font-bold text-slate-900">
                +1 / {negativeMarking > 0 ? `-${negativeMarking}` : "0"}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 transition"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Starting Exam...
              </>
            ) : (
              <>
                Begin Exam Now
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default TimeLimit;

import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  PlusCircle,
  RotateCcw,
  BarChart3,
  BookOpenCheck,
  Trash2,
  PlayCircle,
  Clock,
  FileText,
  Sparkles,
  Loader2,
  HelpCircle,
} from "lucide-react";
import { apiRequest, getToken } from "../utils/api";
import { useToast } from "../components/Toast";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "submitted", label: "Completed" },
  { id: "in-progress", label: "In Progress" },
  { id: "pdf", label: "PDF" },
  { id: "ai-topic", label: "AI Quiz" },
];

const PreviousTests = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const fetchTests = async () => {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest("/test/previous-tests");
        setTests(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, [toast]);

  const stats = useMemo(() => {
    const submitted = tests.filter((t) => t.submitted && t.score);
    const totalQuestions = tests.reduce((sum, t) => sum + (t.questionCount || 0), 0);
    const avgAccuracy =
      submitted.length > 0
        ? Math.round(
            submitted.reduce((sum, t) => {
              const s = t.score;
              const acc =
                s.accuracy !== undefined
                  ? s.accuracy
                  : s.attempted > 0
                    ? (s.correct / s.attempted) * 100
                    : 0;
              return sum + acc;
            }, 0) / submitted.length
          )
        : 0;
    return { totalTests: tests.length, completed: submitted.length, totalQuestions, avgAccuracy };
  }, [tests]);

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (t.title || "").toLowerCase().includes(q) ||
        (t.subject || "").toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (filter === "submitted") return t.submitted;
      if (filter === "in-progress") return !t.submitted;
      if (filter === "pdf") return (t.source || "pdf") === "pdf";
      if (filter === "ai-topic") return t.source === "ai-topic";
      return true;
    });
  }, [tests, search, filter]);

  const handleReattempt = async (testId) => {
    setBusyId(testId);
    try {
      const data = await apiRequest(`/test/reattempt/${testId}`, { method: "POST" });
      navigate(`/reattempt/${testId}`, { state: { test: data.test } });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete);
    try {
      await apiRequest(`/test/delete/${confirmDelete}`, { method: "DELETE" });
      setTests((prev) => prev.filter((t) => t._id !== confirmDelete));
      toast.success("Test deleted successfully.");
      setConfirmDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading your test library...</p>
      </div>
    );
  }

  if (!getToken()) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Sign in to view your tests</h2>
        <p className="text-sm text-slate-500 mb-6">
          Your mock exams, scores, and AI solutions are saved to your account.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm"
        >
          Log In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            My Test Library
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your mock exams, review detailed analytics, or reattempt to improve.
          </p>
        </div>
        <Link
          to="/createTest"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition"
        >
          <PlusCircle className="w-4 h-4" />
          New Test
        </Link>
      </div>

      {/* Overall Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Tests", value: stats.totalTests },
          { label: "Completed", value: stats.completed },
          { label: "Questions Practiced", value: stats.totalQuestions },
          { label: "Avg. Accuracy", value: `${stats.avgAccuracy}%` },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {item.label}
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or subject..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/70">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === f.id
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Test List */}
      {filteredTests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 mb-1">No matching tests found</h3>
          <p className="text-sm text-slate-500 mb-5">
            {tests.length === 0
              ? "Upload a PDF or generate your first AI quiz to get started."
              : "Try clearing your search or switching filters."}
          </p>
          <Link
            to="/createTest"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
          >
            <PlusCircle className="w-4 h-4" /> Create a Test
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredTests.map((test) => {
            const score = test.score;
            const accuracy = score
              ? score.accuracy !== undefined
                ? score.accuracy
                : score.attempted > 0
                  ? Math.round((score.correct / score.attempted) * 100)
                  : 0
              : null;

            return (
              <motion.div
                key={test._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-200 hover:shadow-md transition p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        test.source === "ai-topic"
                          ? "bg-violet-50 text-violet-700 border-violet-200"
                          : "bg-sky-50 text-sky-700 border-sky-200"
                      }`}
                    >
                      {test.source === "ai-topic" ? (
                        <Sparkles className="w-3 h-3" />
                      ) : (
                        <FileText className="w-3 h-3" />
                      )}
                      {test.source === "ai-topic" ? "AI Quiz" : "PDF Exam"}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {test.subject || "General"}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        test.submitted
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {test.submitted ? "Completed" : "In Progress"}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 truncate">
                    {test.title || "Untitled Assessment"}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {test.duration} min
                    </span>
                    <span>{test.questionCount} questions</span>
                    <span>{new Date(test.createdAt).toLocaleDateString()}</span>
                    {test.attemptCount > 0 && <span>{test.attemptCount} attempt(s)</span>}
                  </div>
                </div>

                {/* Score + Actions */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {score && (
                    <div className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-center mr-1">
                      <div className="text-sm font-extrabold text-slate-900">
                        {score.marksObtained ?? score.correct}/{score.maxMarks ?? score.total}
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-600">
                        {accuracy}% Acc
                      </div>
                    </div>
                  )}

                  {!test.submitted && (
                    <Link
                      to={`/take-test/${test._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold transition"
                    >
                      <PlayCircle className="w-4 h-4" /> Resume
                    </Link>
                  )}

                  {test.submitted && (
                    <>
                      <Link
                        to={`/dashboard/${test._id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition"
                      >
                        <BarChart3 className="w-4 h-4" /> Report
                      </Link>
                      <Link
                        to={`/analyze/${test._id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                      >
                        <BookOpenCheck className="w-4 h-4" /> Analyze
                      </Link>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={busyId === test._id}
                    onClick={() => handleReattempt(test._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reattempt
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDelete(test._id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete test"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                <Trash2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Delete this test?</h2>
              <p className="text-sm text-slate-500 mb-6">
                This action cannot be undone. All attempts and analytics for this test will be removed.
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={busyId === confirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-xl transition"
                >
                  {busyId === confirmDelete && <Loader2 className="w-4 h-4 animate-spin" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PreviousTests;

import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  RotateCcw,
  Loader2,
  CheckCircle2,
  Keyboard,
} from "lucide-react";
import TimeBar from "./TimeBar";
import NavigationPanel from "./NavigationPanel";
import { apiRequest } from "../utils/api";
import { useToast } from "./Toast";

const DIFFICULTY_STYLES = {
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard: "bg-rose-50 text-rose-700 border-rose-200",
};

const TakeTest = ({ initialTest = null, testIdOverride = null }) => {
  const { id: routeId } = useParams();
  const targetId = testIdOverride || routeId;
  const navigate = useNavigate();
  const toast = useToast();

  const [test, setTest] = useState(initialTest);
  const [answers, setAnswers] = useState(initialTest?.answers || {});
  const [loading, setLoading] = useState(!initialTest);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);

  useEffect(() => {
    if (initialTest) {
      setTest(initialTest);
      setAnswers(initialTest.answers || {});
      setLoading(false);
      return;
    }

    const fetchTest = async () => {
      try {
        const endpoint = targetId ? `/test/get-test/${targetId}` : "/test/get-test";
        const data = await apiRequest(endpoint);
        setTest(data);
        setAnswers(data.answers || {});
      } catch (err) {
        toast.error(err.message);
        navigate("/previous-tests");
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [initialTest, targetId, navigate, toast]);

  const activeTestId = test?.testId || test?._id || targetId;

  const saveToBackend = useCallback(
    async (qIdx, payload) => {
      if (!activeTestId) return;
      try {
        await apiRequest("/test/save-answer", {
          method: "POST",
          body: JSON.stringify({
            testId: activeTestId,
            questionIndex: qIdx,
            ...payload,
          }),
        });
      } catch {
        toast.error("Could not sync answer to server. Please check your connection.");
      }
    },
    [activeTestId, toast]
  );

  const handleAnswer = useCallback(
    (qIdx, oIdx) => {
      setAnswers((prev) => ({
        ...prev,
        [qIdx]: { ...prev[qIdx], selected: oIdx },
      }));
      saveToBackend(qIdx, { selectedOption: oIdx });
    },
    [saveToBackend]
  );

  const handleClearResponse = () => {
    setAnswers((prev) => {
      const updated = { ...prev };
      if (updated[currentQ]) {
        const copy = { ...updated[currentQ] };
        delete copy.selected;
        updated[currentQ] = copy;
      }
      return updated;
    });
    saveToBackend(currentQ, { selectedOption: null });
  };

  const markForReview = useCallback(
    (qIdx) => {
      const nextReview = !answers[qIdx]?.review;
      setAnswers((prev) => ({
        ...prev,
        [qIdx]: { ...prev[qIdx], review: nextReview },
      }));
      saveToBackend(qIdx, { review: nextReview });
    },
    [answers, saveToBackend]
  );

  const handleSubmit = useCallback(async () => {
    if (!activeTestId || submitting) return;
    setSubmitting(true);
    try {
      const data = await apiRequest(`/test/submit-test/${activeTestId}`, {
        method: "POST",
      });
      toast.success("Exam submitted successfully!");
      navigate(`/dashboard/${activeTestId}`, { state: { score: data.score } });
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  }, [activeTestId, submitting, navigate, toast]);

  const handleTimeUp = useCallback(() => {
    toast.info("Time is up! Submitting your exam automatically.");
    handleSubmit();
  }, [handleSubmit, toast]);

  // Keyboard shortcuts: Arrow keys, A-D, M for review
  useEffect(() => {
    if (!test || showSubmitModal) return;

    const onKeyDown = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;

      const q = test.questions[currentQ];
      if (!q) return;

      if (e.key === "ArrowRight" && currentQ < test.questions.length - 1) {
        setCurrentQ((p) => p + 1);
      } else if (e.key === "ArrowLeft" && currentQ > 0) {
        setCurrentQ((p) => p - 1);
      } else if (e.key.toLowerCase() === "m") {
        markForReview(currentQ);
      } else {
        const keyMap = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && idx < q.options.length) {
          handleAnswer(currentQ, idx);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [test, currentQ, showSubmitModal, handleAnswer, markForReview]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading your exam...</p>
      </div>
    );
  }

  if (!test || !test.questions?.length) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center">
        <p className="text-slate-600 font-medium">No exam found.</p>
      </div>
    );
  }

  const total = test.questions.length;
  const q = test.questions[currentQ];
  const answeredCount = test.questions.filter(
    (_, idx) => answers[idx]?.selected !== undefined && answers[idx]?.selected !== null
  ).length;
  const reviewCount = test.questions.filter((_, idx) => answers[idx]?.review).length;
  const progressPct = Math.round((answeredCount / total) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Exam Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {test.title || "Practice Exam"}
            </h1>
            {test.negativeMarking > 0 && (
              <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                -{test.negativeMarking} Negative
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>{test.subject || "General"}</span>
            <span>•</span>
            <span>
              {answeredCount}/{total} answered ({progressPct}%)
            </span>
          </div>
          <div className="w-full max-w-xs h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          <TimeBar duration={test.duration} onTimeUp={handleTimeUp} />
          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Submit</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        {/* Question Card */}
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.18 }}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 flex flex-col justify-between min-h-[420px]"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                  Question {currentQ + 1} of {total}
                </span>
                {q.topic && (
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                    {q.topic}
                  </span>
                )}
                {q.difficulty && (
                  <span
                    className={`text-xs font-semibold capitalize px-2.5 py-1 rounded-full border ${
                      DIFFICULTY_STYLES[q.difficulty] || DIFFICULTY_STYLES.medium
                    }`}
                  >
                    {q.difficulty}
                  </span>
                )}
              </div>

              {answers[currentQ]?.selected !== undefined && (
                <button
                  type="button"
                  onClick={handleClearResponse}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear Response
                </button>
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed mb-6">
              {q.question}
            </h2>

            <div className="space-y-3">
              {q.options.map((opt, oIdx) => {
                const isSelected = answers[currentQ]?.selected === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => handleAnswer(currentQ, oIdx)}
                    className={`w-full p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all ${
                      isSelected
                        ? "bg-indigo-50 border-indigo-500 text-indigo-950 shadow-sm ring-1 ring-indigo-500"
                        : "bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center shrink-0 transition ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-8 border-t border-slate-100">
            <button
              type="button"
              disabled={currentQ === 0}
              onClick={() => setCurrentQ((p) => p - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 text-sm font-semibold transition"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => markForReview(currentQ)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                  answers[currentQ]?.review
                    ? "bg-amber-400 border-amber-500 text-slate-900"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-200"
                }`}
              >
                <Flag className="w-4 h-4" />
                {answers[currentQ]?.review ? "Marked" : "Mark Review"}
              </button>

              {currentQ === total - 1 ? (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition"
                >
                  <CheckCircle2 className="w-4 h-4" /> Finish Exam
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentQ((p) => p + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right Sidebar Palette */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
            <NavigationPanel
              total={total}
              answers={answers}
              currentQ={currentQ}
              setCurrentQ={setCurrentQ}
              mode="exam"
            />
          </div>

          <div className="hidden lg:flex items-start gap-2.5 bg-slate-100/80 border border-slate-200/70 rounded-xl p-3.5 text-xs text-slate-500">
            <Keyboard className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              Shortcuts: <kbd className="px-1.5 py-0.5 bg-white rounded border text-slate-700">A-D</kbd> select,{" "}
              <kbd className="px-1.5 py-0.5 bg-white rounded border text-slate-700">←/→</kbd> navigate,{" "}
              <kbd className="px-1.5 py-0.5 bg-white rounded border text-slate-700">M</kbd> mark review.
            </p>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !submitting && setShowSubmitModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-md"
            >
              <h2 className="text-xl font-bold text-slate-900 mb-1">Submit Exam?</h2>
              <p className="text-sm text-slate-500 mb-5">
                Please double-check your progress before submitting.
              </p>

              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xl font-bold text-emerald-700">{answeredCount}</div>
                  <div className="text-[11px] font-medium text-emerald-700">Answered</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xl font-bold text-amber-700">{reviewCount}</div>
                  <div className="text-[11px] font-medium text-amber-700">For Review</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xl font-bold text-slate-700">{total - answeredCount}</div>
                  <div className="text-[11px] font-medium text-slate-600">Unanswered</div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Continue Exam
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-xl transition"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? "Submitting..." : "Submit Now"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TakeTest;

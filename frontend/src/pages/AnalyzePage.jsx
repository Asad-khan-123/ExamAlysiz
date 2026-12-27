import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Lightbulb,
} from "lucide-react";
import NavigationPanel from "../components/NavigationPanel";
import { apiRequest } from "../utils/api";
import { useToast } from "../components/Toast";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "correct", label: "Correct" },
  { id: "wrong", label: "Wrong" },
  { id: "unattempted", label: "Unattempted" },
];

const AnalyzePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [filter, setFilter] = useState("all");
  const [explaining, setExplaining] = useState(false);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const data = await apiRequest(`/test/analyze/${id}`);
        setTest(data.test);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id, toast]);

  const handleAskAI = async () => {
    if (!test || explaining) return;
    setExplaining(true);
    try {
      const data = await apiRequest("/test/explain", {
        method: "POST",
        body: JSON.stringify({ testId: id, questionIndex: currentQ }),
      });

      setTest((prev) => {
        const updatedQuestions = [...prev.questions];
        updatedQuestions[currentQ] = {
          ...updatedQuestions[currentQ],
          explanation: data.explanation,
        };
        return { ...prev, questions: updatedQuestions };
      });
      toast.success("AI explanation generated!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExplaining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Loading solution review...</p>
      </div>
    );
  }

  if (!test || !test.questions?.length) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Test not found</h2>
        <Link
          to="/previous-tests"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
        >
          Back to My Tests
        </Link>
      </div>
    );
  }

  const q = test.questions[currentQ];
  const userSelectedIdx = test.answers?.[String(currentQ)];
  const isAttempted = userSelectedIdx !== undefined && userSelectedIdx !== null;
  const isCorrectAnswer = isAttempted && q.options?.[userSelectedIdx]?.correct === true;

  const matchingIndices = test.questions
    .map((item, idx) => {
      const sel = test.answers?.[String(idx)];
      const attempted = sel !== undefined && sel !== null;
      const right = attempted && item.options?.[sel]?.correct === true;
      if (filter === "correct" && !right) return null;
      if (filter === "wrong" && (!attempted || right)) return null;
      if (filter === "unattempted" && attempted) return null;
      return idx;
    })
    .filter((i) => i !== null);

  const navigateFiltered = (dir) => {
    const pos = matchingIndices.indexOf(currentQ);
    if (dir === "next") {
      if (pos !== -1 && pos < matchingIndices.length - 1) setCurrentQ(matchingIndices[pos + 1]);
      else if (currentQ < test.questions.length - 1) setCurrentQ(currentQ + 1);
    } else {
      if (pos > 0) setCurrentQ(matchingIndices[pos - 1]);
      else if (currentQ > 0) setCurrentQ(currentQ - 1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/previous-tests")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Tests
          </button>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {test.title || "Solution Review"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {test.subject || "General"} • {test.questions.length} questions • {test.duration} min
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilter(f.id);
                  const firstMatch = test.questions.findIndex((item, idx) => {
                    const sel = test.answers?.[String(idx)];
                    const attempted = sel !== undefined && sel !== null;
                    const right = attempted && item.options?.[sel]?.correct === true;
                    if (f.id === "correct") return right;
                    if (f.id === "wrong") return attempted && !right;
                    if (f.id === "unattempted") return !attempted;
                    return true;
                  });
                  if (firstMatch !== -1) setCurrentQ(firstMatch);
                }}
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

          <Link
            to={`/dashboard/${id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <BarChart3 className="w-4 h-4" /> Full Report
          </Link>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                Question {currentQ + 1} of {test.questions.length}
              </span>
              {q.topic && (
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                  {q.topic}
                </span>
              )}
            </div>

            {!isAttempted ? (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                Not Attempted
              </span>
            ) : isCorrectAnswer ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Correct
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                <XCircle className="w-3.5 h-3.5" /> Incorrect
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
            {q.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {q.options.map((opt, oIdx) => {
              const userSelected = userSelectedIdx === oIdx;
              const isCorrect = opt.correct === true;

              let style = "bg-slate-50 border-slate-200 text-slate-700";
              let badge = null;

              if (userSelected && isCorrect) {
                style = "bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500";
                badge = (
                  <span className="ml-auto text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                    Your Answer • Correct
                  </span>
                );
              } else if (userSelected && !isCorrect) {
                style = "bg-rose-50 border-rose-500 text-rose-900 ring-1 ring-rose-500";
                badge = (
                  <span className="ml-auto text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full shrink-0">
                    Your Answer
                  </span>
                );
              } else if (!userSelected && isCorrect) {
                style = "bg-emerald-50/70 border-emerald-300 text-emerald-900";
                badge = (
                  <span className="ml-auto text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                    Correct Answer
                  </span>
                );
              }

              return (
                <div
                  key={oIdx}
                  className={`p-4 rounded-xl border flex flex-wrap items-center gap-3 ${style}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-white/80 border border-current/20 text-xs font-bold flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span className="text-sm sm:text-base font-medium">{opt.text}</span>
                  {badge}
                </div>
              );
            })}
          </div>

          {/* Explanation / AI Tutor Box */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm">
                <Lightbulb className="w-4 h-4 text-indigo-600" />
                Explanation
              </div>
              <button
                type="button"
                onClick={handleAskAI}
                disabled={explaining}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition"
              >
                {explaining ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Asking Groq AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    {q.explanation ? "Deeper AI Explanation" : "Ask Groq AI Tutor"}
                  </>
                )}
              </button>
            </div>

            {q.explanation ? (
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {q.explanation}
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                Need help understanding why this answer is correct? Click{" "}
                <span className="font-semibold text-indigo-700">Ask Groq AI Tutor</span> for an
                instant explanation.
              </p>
            )}
          </div>

          {/* Nav Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentQ === 0}
              onClick={() => navigateFiltered("prev")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 text-sm font-semibold transition"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              type="button"
              disabled={currentQ === test.questions.length - 1}
              onClick={() => navigateFiltered("next")}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold transition"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Palette */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
          <NavigationPanel
            total={test.questions.length}
            answers={test.answers}
            currentQ={currentQ}
            setCurrentQ={setCurrentQ}
            mode="analyze"
            questions={test.questions}
          />
        </div>
      </div>
    </div>
  );
};

export default AnalyzePage;

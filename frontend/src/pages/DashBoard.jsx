import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  ArrowLeft,
  Trophy,
  Target,
  CheckCircle2,
  XCircle,
  MinusCircle,
  RotateCcw,
  BookOpenCheck,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { apiRequest } from "../utils/api";
import { useToast } from "../components/Toast";

const PIE_COLORS = ["#10B981", "#EF4444", "#CBD5E1"]; // Correct, Wrong, Unattempted

const ScoreDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const toast = useToast();

  const [result, setResult] = useState(
    location.state?.score ? { score: location.state.score } : null
  );
  const [loading, setLoading] = useState(true);
  const [reattempting, setReattempting] = useState(false);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const data = await apiRequest(`/test/result/${id}`);
        setResult(data);
      } catch (err) {
        if (!location.state?.score) {
          toast.error(err.message);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id, location.state?.score, toast]);

  const handleReattempt = async () => {
    setReattempting(true);
    try {
      const data = await apiRequest(`/test/reattempt/${id}`, { method: "POST" });
      navigate(`/reattempt/${id}`, { state: { test: data.test } });
    } catch (err) {
      toast.error(err.message);
      setReattempting(false);
    }
  };

  if (loading && !result) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium">Calculating your analytics...</p>
      </div>
    );
  }

  const score = result?.score;
  if (!score) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900 mb-2">No score found</h2>
        <p className="text-sm text-slate-500 mb-6">
          Submit this test first to view its performance summary.
        </p>
        <Link
          to="/previous-tests"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
        >
          Back to My Tests
        </Link>
      </div>
    );
  }

  const accuracy =
    score.accuracy !== undefined
      ? score.accuracy
      : score.attempted > 0
        ? Math.round((score.correct / score.attempted) * 100)
        : 0;
  const marksObtained =
    score.marksObtained !== undefined ? score.marksObtained : score.correct;
  const maxMarks = score.maxMarks || score.total;
  const percentage =
    score.percentage !== undefined
      ? score.percentage
      : maxMarks > 0
        ? Math.max(0, Math.round((marksObtained / maxMarks) * 100))
        : 0;

  const pieData = [
    { name: "Correct", value: score.correct },
    { name: "Wrong", value: score.wrong },
    { name: "Unattempted", value: score.notAttempted },
  ].filter((d) => d.value > 0);

  const topicBreakdown = result?.topicBreakdown || [];
  const attemptHistory = result?.attemptHistory || [];

  const attemptChartData = attemptHistory.map((a, idx) => ({
    attempt: `#${idx + 1}`,
    accuracy: a.accuracy ?? (a.attempted > 0 ? Math.round((a.correct / a.attempted) * 100) : 0),
    score: a.marksObtained ?? a.correct,
  }));

  const gradeBadge =
    percentage >= 80
      ? { label: "Excellent Performance", color: "bg-emerald-50 text-emerald-700 border-emerald-200" }
      : percentage >= 55
        ? { label: "Good Progress", color: "bg-indigo-50 text-indigo-700 border-indigo-200" }
        : { label: "Needs Revision", color: "bg-amber-50 text-amber-700 border-amber-200" };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/previous-tests")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Tests
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {result?.title || "Performance Summary"}
            </h1>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${gradeBadge.color}`}>
              {gradeBadge.label}
            </span>
          </div>
          {result?.subject && (
            <p className="text-sm text-slate-500 mt-1">
              {result.subject} • {result.duration} min exam
              {result.negativeMarking > 0 ? ` • -${result.negativeMarking} negative marking` : ""}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleReattempt}
            disabled={reattempting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-sm transition"
          >
            {reattempting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            Reattempt
          </button>
          <Link
            to={`/analyze/${id}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition"
          >
            <BookOpenCheck className="w-4 h-4" />
            Review Solutions
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Score</span>
            <Trophy className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {marksObtained}
            <span className="text-base font-medium text-slate-400"> / {maxMarks}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">{percentage}% overall</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Accuracy</span>
            <Target className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{accuracy}%</p>
          <p className="text-xs text-slate-500 mt-1">
            {score.attempted} of {score.total} attempted
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Correct</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{score.correct}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">Right answers</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Wrong / Skipped</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-600">
            {score.wrong}
            <span className="text-base font-semibold text-slate-400"> / {score.notAttempted}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <MinusCircle className="w-3 h-3" /> Wrong vs unattempted
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Response Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {pieData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === "Correct"
                          ? PIE_COLORS[0]
                          : entry.name === "Wrong"
                            ? PIE_COLORS[1]
                            : PIE_COLORS[2]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-5 mt-2 text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Correct ({score.correct})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Wrong ({score.wrong})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Skipped ({score.notAttempted})
            </span>
          </div>
        </div>

        {/* Topic Breakdown or Attempt History */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Topic-wise Accuracy</h2>
            <span className="text-xs font-medium text-slate-400">
              {topicBreakdown.length} topic{topicBreakdown.length === 1 ? "" : "s"}
            </span>
          </div>

          {topicBreakdown.length > 0 ? (
            <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
              {topicBreakdown.map((t) => (
                <div key={t.topic} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate">{t.topic}</span>
                    <span className="text-slate-500 font-medium">
                      {t.correct}/{t.total} •{" "}
                      <span
                        className={
                          t.accuracy >= 70
                            ? "text-emerald-600 font-bold"
                            : t.accuracy >= 40
                              ? "text-amber-600 font-bold"
                              : "text-rose-600 font-bold"
                        }
                      >
                        {t.accuracy}%
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        t.accuracy >= 70
                          ? "bg-emerald-500"
                          : t.accuracy >= 40
                            ? "bg-amber-500"
                            : "bg-rose-500"
                      }`}
                      style={{ width: `${t.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-12 text-center">
              Topic breakdown will appear after reloading the full report.
            </p>
          )}
        </div>
      </div>

      {/* Attempt History Chart */}
      {attemptChartData.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Progress Across Attempts</h2>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attemptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="attempt" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Accuracy (%)" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreDashboard;

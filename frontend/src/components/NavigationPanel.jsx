import React from "react";

const NavigationPanel = ({
  total,
  answers = {},
  currentQ,
  setCurrentQ,
  mode = "exam", // "exam" | "analyze"
  questions = [],
}) => {
  const getQuestionState = (idx) => {
    if (mode === "analyze" && questions[idx]) {
      const selected = answers?.[String(idx)];
      const q = questions[idx];
      if (selected === undefined || selected === null) return "unattempted";
      return q.options?.[selected]?.correct ? "correct" : "wrong";
    }

    const entry = answers?.[idx] ?? answers?.[String(idx)];
    if (entry?.review) return "review";
    if (entry?.selected !== undefined && entry?.selected !== null) return "answered";
    return "unvisited";
  };

  const stateCounts = Array.from({ length: total }).reduce((acc, _, idx) => {
    const st = getQuestionState(idx);
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  const getButtonStyle = (idx) => {
    const st = getQuestionState(idx);
    const isCurrent = currentQ === idx;

    const ring = isCurrent ? "ring-2 ring-indigo-500 ring-offset-2" : "";

    if (mode === "analyze") {
      if (st === "correct") return `bg-emerald-500 text-white border-emerald-600 ${ring}`;
      if (st === "wrong") return `bg-rose-500 text-white border-rose-600 ${ring}`;
      return `bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200 ${ring}`;
    }

    if (st === "review") return `bg-amber-400 text-slate-900 border-amber-500 ${ring}`;
    if (st === "answered") return `bg-emerald-500 text-white border-emerald-600 ${ring}`;
    return `bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 ${ring}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Question Palette
        </h3>
        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
          {total} Qs
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: total }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentQ(idx)}
            className={`h-10 rounded-lg text-sm font-semibold border transition-all ${getButtonStyle(
              idx
            )}`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs font-medium text-slate-600">
        {mode === "analyze" ? (
          <>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500" />
                Correct
              </span>
              <span className="font-bold text-slate-800">{stateCounts.correct || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-rose-500" />
                Wrong
              </span>
              <span className="font-bold text-slate-800">{stateCounts.wrong || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-200" />
                Unattempted
              </span>
              <span className="font-bold text-slate-800">{stateCounts.unattempted || 0}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500" />
                Answered
              </span>
              <span className="font-bold text-slate-800">{stateCounts.answered || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-400" />
                Marked for Review
              </span>
              <span className="font-bold text-slate-800">{stateCounts.review || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-200" />
                Not Answered
              </span>
              <span className="font-bold text-slate-800">{stateCounts.unvisited || 0}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NavigationPanel;

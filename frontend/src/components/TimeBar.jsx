import React, { useEffect, useRef, useState } from "react";
import { Clock, AlertTriangle } from "lucide-react";

const TimeBar = ({ duration, onTimeUp }) => {
  const totalSeconds = Math.max(60, Number(duration) * 60 || 60);
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const firedRef = useRef(false);
  const onTimeUpRef = useRef(onTimeUp);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!firedRef.current) {
            firedRef.current = true;
            onTimeUpRef.current?.();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const percent = Math.max(0, Math.min(100, (timeLeft / totalSeconds) * 100));

  const isCritical = timeLeft <= 60;
  const isWarning = timeLeft > 60 && percent <= 25;

  return (
    <div
      className={`flex items-center gap-3 px-4 py-2 rounded-xl border font-mono transition-colors ${
        isCritical
          ? "bg-rose-50 border-rose-200 text-rose-700 animate-pulse"
          : isWarning
            ? "bg-amber-50 border-amber-200 text-amber-700"
            : "bg-white border-slate-200 text-slate-800 shadow-sm"
      }`}
    >
      {isCritical ? (
        <AlertTriangle className="w-4 h-4 shrink-0" />
      ) : (
        <Clock className="w-4 h-4 shrink-0 text-indigo-600" />
      )}
      <div className="min-w-[64px]">
        <div className="text-base font-bold leading-none tabular-nums">
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
        <div className="w-full h-1 bg-slate-200/80 rounded-full mt-1.5 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 rounded-full ${
              isCritical ? "bg-rose-500" : isWarning ? "bg-amber-500" : "bg-indigo-600"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default TimeBar;

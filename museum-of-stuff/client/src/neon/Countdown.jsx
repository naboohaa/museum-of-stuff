import React, { useEffect, useState } from "react";
// Countdown from room.phaseEndsAt. Shows seconds and a shrinking gold bar.
export default function Countdown({ phaseEndsAt, total }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, []);
  if (!phaseEndsAt) return null;
  const left = Math.max(0, (phaseEndsAt - now) / 1000);
  const pct = Math.min(100, (left / total) * 100);
  const low = left <= 5;
  return (
    <div className="my-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="opacity-70">TIME LEFT</span>
        <span
          className={`title text-lg ${low ? "flicker" : ""}`}
          style={{ color: low ? "#ff7a70" : "#e8c867", textShadow: "none" }}
        >
          {Math.ceil(left)}s
        </span>
      </div>
      <div className="h-3 rounded-full bg-[#2a1d33] border border-[#6b5326] overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            transition: "width .1s linear",
            background: low
              ? "#d9534f"
              : "linear-gradient(90deg,#caa044,#f0d98a)",
          }}
        />
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
// Counts up from 0 to `to` for the "points animating in" effect.
function CountUp({ to, delay = 0 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    let raf, start;
    const t = setTimeout(() => {
      const step = (ts) => {
        start ??= ts;
        const p = Math.min(1, (ts - start) / 700);
        setN(Math.round(to * p));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [to, delay]);
  return <>{n}</>;
}
function Badge({ g }) {
  if (g.duplicate) return <span className="badge b-duplicate">duplicate</span>;
  // works with the contract's `interesting` flag, or falls back to points if the judge doesn't send it
  const interesting = g.interesting ?? g.points > 0;
  return (
    <span className={`badge ${interesting ? "b-interesting" : "b-generic"}`}>
      {interesting ? "interesting" : "generic"}
    </span>
  );
}
export default function Results({ room, myId }) {
  const r = room.results[room.results.length - 1];
  if (!r) return null;
  const photo = room.photos.find((p) => p.id === r.photoId);
  const owner = room.players.find((p) => p.id === photo?.ownerId);
  const name = (id) => room.players.find((p) => p.id === id)?.name || "???";
  const ranked = [...room.players].sort((a, b) => b.score - a.score);
  return (
    <section className="space-y-4">
      <h1 className="title text-3xl text-center">THE VERDICT</h1>
      <div className="flex gap-3 items-center panel p-3">
        {photo && (
          <img
            src={photo.imageDataUrl}
            className="w-24 h-24 object-cover rounded-lg"
          />
        )}
        <p className="italic text-sm">{r.placard}</p>
      </div>
      <ul className="space-y-3">
        {r.guesses.map((g, i) => {
          const w = g.playerId === r.weirdestPlayerId;
          return (
            <li
              key={g.playerId}
              className={`panel p-4 pop ${w ? "weirdest" : ""}`}
              style={{ animationDelay: `${i * 0.25}s` }}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <p className="text-lg font-semibold">
                    {w && "👑 "}“{g.text}”
                  </p>
                  <p className="text-sm opacity-70">
                    — {name(g.playerId)}
                    {w && <b className="text-[#e8c867]"> · WEIRDEST</b>}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className="title text-2xl text-[#e8c867]"
                    style={{ textShadow: "none" }}
                  >
                    +<CountUp to={g.points} delay={i * 250 + 300} />
                  </div>
                  <Badge g={g} />
                  {g.tier && !g.duplicate && g.points > 0 && (
                    <div
                      className="text-xs mt-1 font-semibold uppercase tracking-wide"
                      style={{ color: g.tier.color }}
                    >
                      {g.tier.name}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        {!r.guesses.length && (
          <li className="panel text-center opacity-70">
            No theories were submitted. The artifact remains a mystery.
          </li>
        )}
      </ul>
      <p className="text-center">
        📷 {owner?.name} (photographer):{" "}
        <b className="text-[#e8c867]">
          +<CountUp to={r.ownerPoints} delay={r.guesses.length * 250 + 300} />
        </b>
      </p>
      <div className="panel">
        <h2 className="title text-lg mb-2">LEADERBOARD</h2>
        {ranked.map((p, i) => (
          <div
            key={p.id}
            className={`flex justify-between py-1 ${
              p.id === myId ? "accent font-semibold" : ""
            }`}
          >
            <span>
              {i + 1}. {p.name}
            </span>
            <span>{p.score}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

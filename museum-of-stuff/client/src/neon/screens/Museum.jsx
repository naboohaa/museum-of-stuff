import React, { useMemo, useState } from "react";
import IsoRoom from "../museum/IsoRoom.jsx";

// Final screen: a museum with one isometric room per player. Tap an exhibit to read its placard.
// Preview with fake data: /neon.html?fake=museum
export default function Museum({ room, myId }) {
  const name = (id) =>
    room.players.find((p) => p.id === id)?.name || "Unknown historian";
  const board = [...room.players].sort((a, b) => b.score - a.score);
  const winner = board[0];

  // one room per player that donated at least one photo, best score first
  const rooms = useMemo(
    () =>
      board
        .map((p) => ({
          player: p,
          photos: room.photos.filter((x) => x.ownerId === p.id).slice(0, 3),
        }))
        .filter((r) => r.photos.length),
    [room.players, room.photos]
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const [ri, setRi] = useState(0);
  const [sel, setSel] = useState(0);
  const cur = rooms[Math.min(ri, rooms.length - 1)];

  const exhibits = (cur?.photos || []).map((photo) => {
    const result = room.results.find((x) => x.photoId === photo.id);
    const weird = result?.guesses?.find(
      (g) => g.playerId === result.weirdestPlayerId
    );
    const title = result?.title || weird?.text || "Unidentified Relic";
    return {
      photo,
      result,
      weird,
      title,
      number: room.photos.findIndex((x) => x.id === photo.id) + 1,
      label: `Exhibit ${sel + 1}: ${title}`,
    };
  });
  const goRoom = (i) => {
    setRi(Math.max(0, Math.min(rooms.length - 1, i)));
    setSel(0);
  };
  const ex = exhibits[sel] || exhibits[0];

  return (
    <section className="mz-wrap">
      <header className="text-center mb-3">
        <p className="mz-kicker">The Smithsonian of 2126 presents</p>
        <h1 className="text-2xl sm:text-3xl mt-2 font-bold">
          Relics of the Ancient 2020s
        </h1>
        <p className="italic text-sm opacity-70 mt-1">
          Every interpretation is entirely, confidently correct.
        </p>
      </header>

      {cur && (
        <>
          <div className="mz-nav">
            <button
              className="mz-arrow"
              onClick={() => goRoom(ri - 1)}
              disabled={ri === 0}
              aria-label="Previous room"
            >
              ‹
            </button>
            <div className="text-center">
              <p className="mz-kicker">
                Room {ri + 1} of {rooms.length}
              </p>
              <p className="text-lg font-bold">
                {cur.player.name}
                {cur.player.id === myId ? " (you)" : ""}’s collection
              </p>
            </div>
            <button
              className="mz-arrow"
              onClick={() => goRoom(ri + 1)}
              disabled={ri === rooms.length - 1}
              aria-label="Next room"
            >
              ›
            </button>
          </div>
          <div className="mz-tabs" role="tablist" aria-label="Rooms">
            {rooms.map((r, i) => (
              <button
                key={r.player.id}
                className="mz-tab"
                aria-current={i === ri}
                onClick={() => goRoom(i)}
              >
                {r.player.name}
              </button>
            ))}
          </div>

          <IsoRoom exhibits={exhibits} selected={sel} onSelect={setSel} />
          <p className="text-center text-xs opacity-70 -mt-1 mb-3">
            Tap a painting or the glass case to read its placard
          </p>

          {ex && (
            <article className="mz-plaque" aria-live="polite">
              <p className="text-[10px] uppercase tracking-widest opacity-60">
                Exhibit 2026-{String(ex.number).padStart(3, "0")}
              </p>
              <h2 className="font-bold text-lg leading-snug">{ex.title}</h2>
              <p className="text-sm italic mt-1 leading-relaxed">
                {ex.result?.placard ||
                  "The archives on this object were lost in the Great Server Fire of 2125."}
              </p>
              <div className="mt-3 pt-2 border-t border-[#c9b892] text-xs space-y-0.5">
                <p>
                  Donated by <b>{name(ex.photo.ownerId)}</b>
                </p>
                <p>
                  Interpreted by{" "}
                  <b>
                    {ex.result?.weirdestPlayerId
                      ? name(ex.result.weirdestPlayerId)
                      : "nobody brave enough"}
                  </b>
                  {ex.weird?.tier && (
                    <span style={{ color: "#7a5a12" }}>
                      {" "}
                      · {ex.weird.tier.name}
                    </span>
                  )}
                </p>
              </div>
              {!!ex.result?.guesses?.length && (
                <details className="mt-3 text-xs">
                  <summary className="cursor-pointer font-semibold">
                    All interpretations ({ex.result.guesses.length})
                  </summary>
                  <ul className="mt-2 space-y-1">
                    {ex.result.guesses.map((g) => (
                      <li
                        key={g.playerId}
                        className="flex justify-between gap-3"
                      >
                        <span>
                          {g.playerId === ex.result.weirdestPlayerId && "👑 "}
                          <b>{name(g.playerId)}:</b> “{g.text}”
                        </span>
                        <span className="shrink-0 opacity-70">
                          {g.duplicate ? "duplicate" : `+${g.points}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </article>
          )}
        </>
      )}
      {!cur && (
        <p className="text-center italic opacity-70 my-8">
          The museum is empty. Nobody donated a single relic.
        </p>
      )}

      <div className="mt-8 max-w-md mx-auto">
        {winner && (
          <div className="text-center mb-5">
            <div className="text-5xl">🏆</div>
            <p className="mz-kicker mt-2">Most Cooked Historian</p>
            <p className="text-3xl font-bold mt-1">{winner.name}</p>
            <p className="text-sm opacity-70">
              {winner.score} points of pure misinformation
            </p>
          </div>
        )}
        <ol className="rounded-sm border border-[#6b5326] bg-black/30 divide-y divide-[#3d301b]">
          {board.map((p, i) => (
            <li
              key={p.id}
              className={`flex justify-between px-4 py-2 ${
                i === 0 ? "text-[#f3d27a] font-bold" : ""
              }`}
            >
              <span>
                {i + 1}. {p.name}
                {p.id === myId ? " (you)" : ""}
              </span>
              <span>{p.score}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

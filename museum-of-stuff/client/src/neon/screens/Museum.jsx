import React, { useState } from "react";
import IsoRoom from "../museum/IsoRoom.jsx";

// Final screen: a museum with one isometric room per player. Tap an exhibit to read its placard.
// Preview with fake data: /neon.html?fake=museum
export default function Museum({ room, myId }) {
  const name = (id) =>
    room.players.find((p) => p.id === id)?.name || "Unknown historian";

  const rooms = room.players
    .map((player) => ({
      player,
      photos: room.photos.filter((photo) => photo.ownerId === player.id),
    }))
    .filter(({ photos }) => photos.length);
  const [ri, setRi] = useState(0);
  const [sel, setSel] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const cur = rooms[Math.min(ri, rooms.length - 1)];

  const exhibits = (cur?.photos || []).map((photo, index) => {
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
      label: weird?.text || title,
      displayNumber: index + 1,
    };
  });
  const goRoom = (i) => {
    setRi(Math.max(0, Math.min(rooms.length - 1, i)));
    setSel(0);
  };
  const ex = exhibits[sel] || exhibits[0];

  if (showLeaderboard) {
    return <Leaderboard room={room} myId={myId} onBack={() => setShowLeaderboard(false)} />;
  }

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
            Select an artifact or its label to read the curator’s placard.
          </p>

          <ul className="mb-3 grid gap-2 sm:grid-cols-3" aria-label="Exhibit labels">
            {exhibits.map((exhibit, index) => (
              <li key={exhibit.photo.id}>
                <button
                  type="button"
                  className="mz-tab h-full w-full break-words text-left"
                  aria-current={sel === index}
                  onClick={() => setSel(index)}
                >
                  <span className="block text-xs opacity-70">Artifact {exhibit.displayNumber}</span>
                  {exhibit.label}
                </button>
              </li>
            ))}
          </ul>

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

      <button type="button" className="btn mt-6" onClick={() => setShowLeaderboard(true)}>
        View final leaderboard
      </button>
    </section>
  );
}

function Leaderboard({ room, myId, onBack }) {
  const board = [...room.players].sort((a, b) => b.score - a.score);

  return (
    <section className="mz-wrap space-y-4">
      <h1 className="title text-3xl text-center">Final leaderboard</h1>
      <ol className="rounded-sm border border-[#6b5326] bg-black/30 divide-y divide-[#3d301b]">
        {board.map((player) => {
          const rank = board.findIndex((entry) => entry.score === player.score) + 1;
          return (
            <li key={player.id} className={`flex items-start justify-between gap-4 px-4 py-3 ${rank === 1 ? "text-[#f3d27a]" : ""}`}>
              <div>
                <p className="font-bold">
                  {rank}. {player.name}{player.id === myId ? " (you)" : ""}
                </p>
                <p className="text-xs opacity-80">
                  Guessing {player.historianPoints ?? 0} · Photography {player.curatorPoints ?? 0}
                </p>
              </div>
              <span className="shrink-0 font-bold">{player.score} pts</span>
            </li>
          );
        })}
      </ol>
      <button type="button" className="btn" onClick={onBack}>
        Back to the exhibition
      </button>
    </section>
  );
}

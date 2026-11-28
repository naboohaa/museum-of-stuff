import React from "react";

// Final museum exhibition. Renders from room: photos, results, players.
// Preview with fake data: /neon.html?fake=museum
export default function Museum({ room }) {
  const name = (id) =>
    room.players.find((p) => p.id === id)?.name || "Unknown historian";
  const board = [...room.players].sort((a, b) => b.score - a.score);
  const winner = board[0];

  return (
    <section
      className="-mx-4 px-4 py-8 rounded-2xl text-[#efe6d2]"
      style={{
        background:
          "radial-gradient(ellipse at 50% 0%,#3a2f25 0%,#1b1511 60%,#100c09 100%)",
        fontFamily: "Georgia,serif",
      }}
    >
      <header className="text-center mb-8">
        <p className="uppercase tracking-[.35em] text-xs text-[#c9a54b]">
          The Smithsonian of 2126 presents
        </p>
        <h1 className="text-3xl sm:text-4xl mt-2 font-bold">
          Relics of the Ancient 2020s
        </h1>
        <p className="italic text-sm opacity-70 mt-2">
          Every interpretation is entirely, confidently correct.
        </p>
      </header>

      <div className="grid gap-10 sm:grid-cols-2">
        {room.photos.map((photo, i) => {
          const r = room.results.find((x) => x.photoId === photo.id);
          const weird = r?.guesses?.find(
            (g) => g.playerId === r.weirdestPlayerId
          );
          const title = r?.title || weird?.text || "Unidentified Relic";
          return (
            <figure key={photo.id} className="flex flex-col items-center">
              {/* gold frame */}
              <div
                className="p-3 rounded-sm w-full"
                style={{
                  background:
                    "linear-gradient(135deg,#f6dc8a,#b8892d 30%,#f3d27a 50%,#8f6420 75%,#e8c467)",
                  boxShadow:
                    "0 12px 30px rgba(0,0,0,.7), inset 0 0 6px rgba(0,0,0,.5)",
                }}
              >
                <div
                  className="bg-[#0c0906] p-2"
                  style={{ boxShadow: "inset 0 0 12px rgba(0,0,0,.9)" }}
                >
                  <img
                    src={photo.imageDataUrl}
                    alt={title}
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
              </div>
              {/* placard */}
              <figcaption className="mt-5 w-11/12 bg-[#f1e8d3] text-[#2a2118] rounded-sm px-4 py-3 shadow-lg border border-[#c9b892]">
                <p className="text-[10px] uppercase tracking-widest opacity-60">
                  Exhibit 2026-{String(i + 1).padStart(3, "0")}
                </p>
                <h2 className="font-bold text-lg leading-snug">{title}</h2>
                <p className="text-sm italic mt-1 leading-relaxed">
                  {r?.placard ||
                    "The archives on this object were lost in the Great Server Fire of 2125."}
                </p>
                <div className="mt-3 pt-2 border-t border-[#c9b892] text-xs space-y-0.5">
                  <p>
                    Donated by <b>{name(photo.ownerId)}</b>
                  </p>
                  <p>
                    Interpreted by{" "}
                    <b>
                      {r?.weirdestPlayerId
                        ? name(r.weirdestPlayerId)
                        : "nobody brave enough"}
                    </b>
                  </p>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className="mt-12 max-w-md mx-auto">
        {winner && (
          <div className="text-center mb-5">
            <div className="text-5xl">🏆</div>
            <p className="uppercase tracking-[.3em] text-xs text-[#c9a54b] mt-2">
              Most Cooked Historian
            </p>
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
              </span>
              <span>{p.score}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

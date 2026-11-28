import React, { useState, useEffect } from "react";
import { socket } from "../socket.js";
import Exhibition from "../components/Exhibition.jsx";
import Timer from "../components/Timer.jsx";
export default function Guess({ room, myId }) {
  const p = room.photos[room.currentPhotoIndex];
  const [text, T] = useState(""),
    [sent, S] = useState(false);
  useEffect(() => {
    T("");
    S(false);
  }, [p?.id]);
  if (!p) return null;
  return (
    <section>
      <Timer phaseEndsAt={room.phaseEndsAt} />
      <Exhibition
        ownerName={room.players.find((x) => x.id === p.ownerId)?.name}
        photos={room.photos.filter((x) => x.ownerId === p.ownerId)}
        activePhotoId={p.id}
      />
      {p.ownerId === myId ? (
        <p>Historians are investigating your relic.</p>
      ) : (
        <>
          <textarea
            value={text}
            onChange={(e) => T(e.target.value)}
            placeholder="Invent its purpose"
          />
          <button
            disabled={sent || !text.trim()}
            onClick={() => {
              socket.emit("submitGuess", { photoId: p.id, text });
              S(true);
            }}
          >
            Submit
          </button>
        </>
      )}
    </section>
  );
}

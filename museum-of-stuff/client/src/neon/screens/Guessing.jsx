import React, { useEffect, useState } from "react";
import { socket } from "../../socket.js";
import Countdown from "../Countdown.jsx";
export default function Guessing({ room, myId }) {
  const photo = room.photos[room.currentPhotoIndex];
  const [text, setText] = useState("");
  const sent = (room.guessedPlayerIds || []).includes(myId);
  useEffect(() => {
    setText("");
  }, [photo?.id]);
  if (!photo) return null;
  const isOwner = photo.ownerId === myId;
  const owner = room.players.find((p) => p.id === photo.ownerId);
  const exhibits = room.photos.filter((p) => p.ownerId === photo.ownerId);
  const exhibitNumber = exhibits.findIndex((p) => p.id === photo.id) + 1;
  const submit = (event) => {
    event.preventDefault();
    const guess = text.trim();

    if (!guess || sent) return;

    socket.emit("submitGuess", { photoId: photo.id, text: guess });
  };
  return (
    <section className="space-y-4">
      <p className="text-center text-sm opacity-70">
        {owner?.name}’s exhibition · Artifact {exhibitNumber} of{" "}
        {exhibits.length}
      </p>
      <div className="panel p-2">
        <img
          alt="The artifact to interpret"
          src={photo.imageDataUrl}
          className="w-full max-h-[50vh] object-contain rounded-lg"
        />
      </div>
      <Countdown phaseEndsAt={room.phaseEndsAt} total={room.phaseSeconds || 20} />
      {isOwner ? (
        <div className="panel text-center">
          <div className="text-5xl mb-2 flicker">🔬</div>
          <p className="title text-xl">Your artifact is being studied…</p>
        </div>
      ) : sent ? (
        <div className="panel text-center pop">
          <p className="title text-xl accent">THEORY SUBMITTED</p>
          {text && <p className="mt-2 italic">“{text}”</p>}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <h2 className="title text-xl text-center">
            Year 2126. What was this ancient artifact used for?
          </h2>
          <input
            className="field"
            autoFocus
            maxLength={140}
            placeholder="e.g. a helmet for tiny kings"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="btn" disabled={!text.trim()}>
            SUBMIT THEORY
          </button>
        </form>
      )}
      <p className="text-center text-sm opacity-60">
        {(room.guessedPlayerIds || []).length} theories submitted
      </p>
    </section>
  );
}

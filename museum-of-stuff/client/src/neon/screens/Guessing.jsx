import React, { useEffect, useState } from "react";
import { Check, Pencil, Search } from "lucide-react";
import { socket } from "../../socket.js";
import Countdown from "../Countdown.jsx";
import { CONFIG } from "../../../../shared/constants.js";

export default function Guessing({ room, myId }) {
  const photo = room.photos[room.currentPhotoIndex];
  const [text, setText] = useState("");
  const guessed = room.guessedPlayerIds || [];
  const sent = guessed.includes(myId);
  useEffect(() => setText(""), [photo?.id]);
  if (!photo) return null;

  const owner = room.players.find(player => player.id === photo.ownerId);
  const exhibits = room.photos.filter(item => item.ownerId === photo.ownerId);
  const number = exhibits.findIndex(item => item.id === photo.id) + 1;
  const isOwner = photo.ownerId === myId;

  function submit(event) {
    event.preventDefault();
    const guess = text.trim();
    if (!guess || sent) return;
    socket.emit("submitGuess", { photoId: photo.id, text: guess });
  }

  return (
    <section className="gallery-screen space-y-4">
      <Countdown phaseEndsAt={room.phaseEndsAt} total={CONFIG.GUESS_TIME} />
      <figure className="gallery-display">
        <div className="gallery-frame"><img src={photo.imageDataUrl} alt="Artifact to interpret" /></div>
        <figcaption>{owner?.name}’s exhibition · Artifact {number} of {exhibits.length}</figcaption>
      </figure>
      {isOwner || sent ? (
        <div className="panel gallery-confirmation" role="status">
          {isOwner ? <Search aria-hidden="true" /> : <Check aria-hidden="true" />}
          <h2 className="title">{isOwner ? "Historians are studying your artifact" : "Theory submitted"}</h2>
          {sent && text.trim() && <p>“{text.trim()}”</p>}
        </div>
      ) : (
        <form className="panel gallery-form gallery-notebook" onSubmit={submit}>
          <h1 className="title"><Pencil aria-hidden="true" /> What was it used for?</h1>
          <label htmlFor="artifact-theory">Your theory</label>
          <textarea id="artifact-theory" className="field" rows={2} maxLength={140} placeholder="A ceremonial helmet for tiny kings…" value={text} onChange={event => setText(event.target.value)} />
          <p className="gallery-count">{text.length}/140</p>
          <button className="btn" type="submit" disabled={!text.trim()}>Submit theory</button>
        </form>
      )}
      <p className="gallery-status">{guessed.length} {guessed.length === 1 ? "theory" : "theories"} submitted</p>
    </section>
  );
}

import React, { useState } from "react";
import { socket } from "../../socket.js";
import Countdown from "../Countdown.jsx";

// Resize to max 800px wide and return a JPEG data URL.
async function compress(file) {
  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = URL.createObjectURL(file);
  });
  const scale = Math.min(1, 800 / img.width);
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  return c.toDataURL("image/jpeg", 0.7);
}

export default function Photos({ room, myId }) {
  const mine = room.photos.filter((p) => p.ownerId === myId);
  const [busy, setBusy] = useState(false);
  const done = mine.length >= 3;
  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try {
      socket.emit("submitPhoto", { imageDataUrl: await compress(f) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="space-y-4">
      <h1 className="title text-3xl text-center">COLLECT 3 RELICS</h1>
      <p className="text-center accent">
        Snap weird everyday objects. The harder to guess, the better.
      </p>
      <Countdown phaseEndsAt={room.phaseEndsAt} total={120} />
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`aspect-square rounded-xl border-2 overflow-hidden grid place-items-center ${
              mine[i]
                ? "border-[#caa044] bg-[#2a1d33] pop"
                : "border-dashed border-[#6b5326]"
            }`}
          >
            {mine[i] ? (
              <img
                src={mine[i].imageDataUrl}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl opacity-40">?</span>
            )}
          </div>
        ))}
      </div>
      <p className="title text-center text-2xl">{mine.length}/3</p>
      {done ? (
        <p className="panel text-center accent">
          All relics logged! Waiting for the other historians…
        </p>
      ) : (
        <label className={`btn text-center ${busy ? "opacity-50" : ""}`}>
          {busy ? "COMPRESSING…" : "📸 TAKE / UPLOAD PHOTO"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            disabled={busy}
            onChange={onFile}
          />
        </label>
      )}
    </section>
  );
}

import React, { useState } from "react";
import { socket } from "../../socket.js";
import Countdown from "../Countdown.jsx";

async function compress(file) {
  const url = URL.createObjectURL(file);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Image could not be opened"));
      image.src = url;
    });

    const scale = Math.min(1, 800 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));

    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", 0.7);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function Photos({ room, myId }) {
  const mine = room.photos.filter((p) => p.ownerId === myId);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const done = mine.length >= 3;

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPhotoError("");
    setBusy(true);

    try {
      const imageDataUrl = await compress(file);
      socket.emit("submitPhoto", { imageDataUrl });
    } catch {
      setPhotoError(
        "Couldn’t open that photo. Try taking another one or uploading a JPEG or PNG."
      );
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
      <Countdown phaseEndsAt={room.phaseEndsAt} total={room.phaseSeconds || 120} />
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
                alt={`Relic ${i + 1}`}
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
      {photoError && (
        <p role="alert" className="panel text-center">
          {photoError}
        </p>
      )}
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

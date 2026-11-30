import React, { useRef, useState } from "react";
import { Camera, ImagePlus, Check, PackageOpen } from "lucide-react";
import { socket } from "../../socket.js";
import Countdown from "../Countdown.jsx";
import { CONFIG } from "../../../../shared/constants.js";

async function compress(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 800 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.7);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function Photos({ room, myId }) {
  const mine = room.photos.filter(photo => photo.ownerId === myId);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const camera = useRef(null);
  const gallery = useRef(null);
  const total = CONFIG.PHOTOS_PER_PLAYER;
  const done = mine.length >= total;

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || busy || done) return;
    setBusy(true);
    setPhotoError("");
    try {
      const imageDataUrl = await compress(file);
      if (!socket.connected) {
        setPhotoError("You’re reconnecting. Once you’re back, try uploading the photo again.");
        return;
      }
      socket.emit("submitPhoto", { imageDataUrl });
    } catch {
      setPhotoError("Couldn’t open that photo. Try a different image, such as a JPEG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="gallery-screen space-y-5">
      <header className="gallery-heading">
        <PackageOpen aria-hidden="true" />
        <h1 className="title">Collect your artifacts</h1>
        <p>Find {total} everyday objects for your exhibition.</p>
      </header>
      <Countdown phaseEndsAt={room.phaseEndsAt} total={CONFIG.PHOTO_TIME} />
      <div className="gallery-shelf">
        {Array.from({ length: total }, (_, index) => (
          <figure className="gallery-slot" key={index}>
            <div className="gallery-frame">
              {mine[index]
                ? <img src={mine[index].imageDataUrl} alt={`Your artifact ${index + 1}`} />
                : <ImagePlus aria-hidden="true" />}
            </div>
            <figcaption>{mine[index] && <Check size={14} aria-hidden="true" />} Artifact {index + 1}</figcaption>
          </figure>
        ))}
      </div>
      <p className="gallery-status" aria-live="polite">
        {done ? "Exhibition ready! Waiting for the other historians…" : `${mine.length}/${total} artifacts collected`}
      </p>
      {photoError && <p className="gallery-error" role="alert">{photoError}</p>}
      {!done && <div className="gallery-actions">
        <button className="btn" type="button" disabled={busy} onClick={() => camera.current.click()}><Camera aria-hidden="true" /> Take photo</button>
        <button className="btn btn-alt" type="button" disabled={busy} onClick={() => gallery.current.click()}><ImagePlus aria-hidden="true" /> Upload photo</button>
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={upload} />
        <input ref={gallery} type="file" accept="image/*" hidden onChange={upload} />
        {busy && <p className="gallery-status" role="status">Preparing photo…</p>}
      </div>}
    </section>
  );
}

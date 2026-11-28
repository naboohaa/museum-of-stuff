import React from "react";
import { socket } from "../socket.js";
import { compressImage } from "../utils/compressImage.js";
import Exhibition from "../components/Exhibition.jsx";
import Timer from "../components/Timer.jsx";
export default function Collection({ room, myId }) {
  const photos = room.photos.filter((p) => p.ownerId === myId);
  return (
    <section>
      <Timer phaseEndsAt={room.phaseEndsAt} />
      <Exhibition ownerName="Your" photos={photos} />
      <p>Photograph ordinary objects only, no faces or private information.</p>
      <input
        type="file"
        accept="image/*"
        disabled={photos.length >= 3}
        onChange={async (e) => {
          const f = e.target.files[0];
          if (f)
            socket.emit("submitPhoto", {
              imageDataUrl: await compressImage(f),
            });
        }}
      />
    </section>
  );
}

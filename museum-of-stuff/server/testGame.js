// Plays a full 2-player game against a running server.
// Start the server first (node server/serverMain.js), then: node server/testGame.js
import { io } from "socket.io-client";
const URL = `http://localhost:${process.env.PORT || 3001}`;
const img = "data:image/jpeg;base64,/9j/AAAA";
const mk = (n) => {
  const s = io(URL);
  s.on("error", (e) => console.log(n, "error:", e.message));
  return s;
};
const a = mk("Ann"),
  b = mk("Bob");
const seen = {};
for (const [s, n] of [
  [a, "Ann"],
  [b, "Bob"],
])
  s.on("roomState", (r) => {
    const k = r.phase + r.currentPhotoIndex;
    if (seen[n] === k) return;
    seen[n] = k;
    if (n === "Ann")
      console.log(
        r.phase.padEnd(9),
        "photo",
        r.currentPhotoIndex,
        "|",
        r.players.map((p) => `${p.name}:${p.score}`).join(" ")
      );
    if (r.phase === "guessing") {
      const p = r.photos[r.currentPhotoIndex];
      if (p.ownerId !== s.id)
        s.emit("submitGuess", {
          photoId: p.id,
          text: `${n} thinks: ceremonial helmet for tiny kings`,
        });
    }
    if (r.phase === "museum" && n === "Ann") {
      console.log(
        "DONE:",
        r.results.length,
        "results for",
        r.photos.length,
        "photos"
      );
      process.exit(0);
    }
  });
a.emit("createRoom", { name: "Ann" });
a.once("roomState", (r) => {
  b.emit("joinRoom", { code: r.code, name: "Bob" });
  setTimeout(() => {
    a.emit("startGame", {});
    setTimeout(() => {
      for (let i = 0; i < 3; i++) {
        a.emit("submitPhoto", { imageDataUrl: img });
        b.emit("submitPhoto", { imageDataUrl: img });
      }
    }, 200);
  }, 300);
});
setTimeout(() => {
  console.log("TIMEOUT");
  process.exit(1);
}, 90000);

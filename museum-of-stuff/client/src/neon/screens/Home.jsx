import React, { useState } from "react";
import { socket } from "../../socket.js";
export default function Home() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const ok = name.trim().length > 0;
  return (
    <section className="space-y-6 mt-6">
      <div className="text-center">
        <div className="text-6xl mb-2">🏛️</div>
        <h1 className="title text-4xl leading-tight">
          FUTURE HISTORIANS
          <br />
          ARE COOKED
        </h1>
        <p className="accent mt-3">
          Year 2126. Explain the ancient relics of 2026. Confidently. Wrongly.
        </p>
      </div>
      <div className="panel space-y-4">
        <input
          className="field"
          placeholder="Your historian name"
          maxLength={30}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="btn"
          disabled={!ok}
          onClick={() => socket.emit("createRoom", { name })}
        >
          CREATE ROOM
        </button>
        <div className="text-center opacity-60 text-sm">or join a dig site</div>
        <input
          className="field text-center tracking-[.5em] uppercase title"
          placeholder="CODE"
          maxLength={4}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />
        <button
          className="btn btn-alt"
          disabled={!ok || code.length !== 4}
          onClick={() => socket.emit("joinRoom", { code, name })}
        >
          JOIN ROOM
        </button>
      </div>
    </section>
  );
}

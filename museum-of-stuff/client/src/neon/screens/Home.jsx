import React, { useState } from "react";
import { KeyRound, Landmark, Sparkles } from "lucide-react";
import { socket } from "../../socket.js";

export default function Home() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState("create");
  const joining = mode === "join";

  function enter(event) {
    event.preventDefault();
    if (!name.trim() || (joining && code.length !== 4)) return;
    if (joining) socket.emit("joinRoom", { code, name: name.trim() });
    else socket.emit("createRoom", { name: name.trim() });
  }

  return (
    <section className="gallery-screen space-y-5">
      <header className="gallery-entry">
        <div className="gallery-marquee">
          <Landmark size={22} aria-hidden="true" />
          <h1>Museum of Stuff</h1>
        </div>
        <div className="gallery-floor">
          <button type="button" className="gallery-door gallery-door-mint" aria-pressed={!joining} onClick={() => setMode("create")}>
            <Sparkles aria-hidden="true" />
            <span>Create a room</span>
          </button>
          <button type="button" className="gallery-door gallery-door-peach" aria-pressed={joining} onClick={() => setMode("join")}>
            <KeyRound aria-hidden="true" />
            <span>Join a room</span>
          </button>
        </div>
      </header>
      <p className="gallery-intro">
        It’s 2126. Give everyday objects a wildly wrong history.
      </p>
      <form className="panel gallery-form" onSubmit={enter}>
        <label htmlFor="historian-name">Your historian name</label>
        <input id="historian-name" className="field" placeholder="e.g. Professor Duck" maxLength={30} value={name} onChange={event => setName(event.target.value)} required />
        {joining && <>
          <label htmlFor="room-code">Room code</label>
          <input id="room-code" className="field gallery-code" placeholder="ABCD" maxLength={4} value={code} onChange={event => setCode(event.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} autoComplete="off" required />
        </>}
        <button className="btn" type="submit" disabled={!name.trim() || (joining && code.length !== 4)}>
          {joining ? "Join expedition" : "Create expedition"}
        </button>
      </form>
    </section>
  );
}

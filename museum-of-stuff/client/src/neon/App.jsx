import React, { useEffect, useState } from "react";
import { socket, resumeSession } from "../socket.js";
import { fakeRooms } from "./fakeRooms.js";
import Home from "./screens/Home.jsx";
import Lobby from "./screens/Lobby.jsx";
import Photos from "./screens/Photos.jsx";
import Guessing from "./screens/Guessing.jsx";
import Results from "./screens/Results.jsx";
import Museum from "./screens/Museum.jsx";

// ?fake=lobby (etc.) renders fake data and ignores the server.
const fake = new URLSearchParams(location.search).get("fake");

export default function App() {
  const [room, setRoom] = useState(fake ? fakeRooms[fake] ?? null : null);
  const [myId, setMyId] = useState(fake ? "p1" : socket.id);
  const [error, setError] = useState("");
  useEffect(() => {
    if (fake) return;

    let errorTimer;

    const onConnect = () => {
      setMyId(socket.id);
      resumeSession();
    };

    const onRoom = (room) => {
      clearTimeout(errorTimer);
      setRoom(room);
      setError("");
    };

    const onError = ({ message }) => {
      clearTimeout(errorTimer);
      setError(message);
      errorTimer = setTimeout(() => setError(""), 3000);
    };

    const onRejoinFailed = () => {
      clearTimeout(errorTimer);
      setRoom(null);
      setError(
        "Your previous game session ended. Create or join a room to play again."
      );
    };

    socket.on("connect", onConnect);
    socket.on("roomState", onRoom);
    socket.on("error", onError);
    socket.on("rejoinFailed", onRejoinFailed);

    if (socket.connected) onConnect();

    return () => {
      clearTimeout(errorTimer);
      socket.off("connect", onConnect);
      socket.off("roomState", onRoom);
      socket.off("error", onError);
      socket.off("rejoinFailed", onRejoinFailed);
    };
  }, []);

  let screen;
  switch (room?.phase) {
    case "lobby":
      screen = <Lobby room={room} myId={myId} />;
      break;
    case "photos":
      screen = <Photos room={room} myId={myId} />;
      break;
    case "guessing":
      screen = <Guessing room={room} myId={myId} />;
      break;
    case "judging":
      screen = (
        <div className="panel text-center mt-16">
          <div className="text-6xl mb-4 flicker">🔮</div>
          <h2 className="title text-2xl">
            The Council of Historians is deliberating…
          </h2>
        </div>
      );
      break;
    case "results":
      screen = <Results room={room} myId={myId} />;
      break;
    case "museum":
      screen = <Museum room={room} myId={myId} />;
      break;
    default:
      screen = <Home />;
  }
  return (
    <main className="max-w-xl mx-auto px-4 py-6 pb-24">
      {room && (
        <div className="flex justify-between text-xs opacity-70 mb-3">
          <span>
            ROOM <b className="accent">{room.code}</b>
          </span>
          <span>YEAR 2126</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="fixed top-3 left-3 right-3 z-50 bg-[#7a2e3a] border border-[#caa044] text-[#f1e8d3] font-semibold rounded-xl p-3 text-center pop"
        >
          {error}
        </div>
      )}
      {screen}
    </main>
  );
}

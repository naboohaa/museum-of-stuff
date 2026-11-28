import { io } from "socket.io-client";
export const socket = io();

// Session = {code, token}. The server issues it on create/join and we keep it in localStorage,
// so a phone that drops its connection (e.g. while the camera app is open) can rejoin its seat.
const KEY = "fhac-session";
socket.on("session", (s) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
});
socket.on("rejoinFailed", () => {
  try {
    localStorage.removeItem(KEY);
  } catch {}
});
export function resumeSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s?.code && s?.token) socket.emit("rejoinRoom", s);
  } catch {}
}

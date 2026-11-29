import { io } from "socket.io-client";
export const socket = io();

// Session = {code, token}. The server issues it on create/join and we keep it in sessionStorage
// (per tab, so several tabs of one browser can each be a different player),
// so a phone that drops its connection (e.g. while the camera app is open) can rejoin its seat.
const KEY = "fhac-session";
socket.on("session", (s) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
});
socket.on("rejoinFailed", () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
});
export function resumeSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (s?.code && s?.token) socket.emit("rejoinRoom", s);
  } catch {}
}

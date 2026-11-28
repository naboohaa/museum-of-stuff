// Entry point that uses server/gameServer.js (full phase machine).
// Run from the project folder: node server/serverMain.js
// Express + Socket.io entry, with a 5MB socket buffer for base64 photos.
import "dotenv/config";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import path from "node:path";
import { registerGame } from "./gameServer.js";
const PORT = Number(process.env.PORT) || 3001;
const app = express();
const server = createServer(app);
const io = new Server(server, { maxHttpBufferSize: 5e6 });
app.use(express.static(path.resolve("dist")));
app.get("/health", (_, res) => res.json({ ok: true }));
registerGame(io);
server.listen(PORT, "0.0.0.0", () =>
  console.log("Museum server ready on", PORT)
);

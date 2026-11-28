import React from 'react';
import {socket} from '../../socket.js';
<<<<<<< HEAD
export default function Lobby({room,myId}){
 const MIN_PLAYERS=room.minPlayers??3; // server sends this (env MIN_PLAYERS, default 3)
=======
const MIN_PLAYERS_FALLBACK=3;
export default function Lobby({room,myId}){
 const MIN_PLAYERS=room.minPlayers??MIN_PLAYERS_FALLBACK; // server sends this (env MIN_PLAYERS, default 3)
>>>>>>> 392571749df420ca7e6b377498da5d5ab8419b4b
 const isHost=room.hostId===myId;
 return <section className="space-y-6 text-center">
  <div className="panel">
   <p className="opacity-70 text-sm">ROOM CODE</p>
   <div className="title text-7xl tracking-[.2em] my-2">{room.code}</div>
   <p className="glow-cyan text-sm">Join on your phone with this code</p>
  </div>
  <div className="panel text-left">
   <h2 className="title text-xl mb-3">HISTORIANS ({room.players.length})</h2>
   <ul className="space-y-2">{room.players.map(p=><li key={p.id} className="pop flex items-center gap-3 text-lg"><span>🧑‍🚀</span><span className="font-semibold">{p.name}</span>{p.id===room.hostId&&<span className="badge b-interesting">host</span>}{p.id===myId&&<span className="opacity-60 text-sm">(you)</span>}</li>)}</ul>
  </div>
  {isHost
   ?<button className="btn" disabled={room.players.length<MIN_PLAYERS} onClick={()=>socket.emit('startGame',{})}>{room.players.length<MIN_PLAYERS?`NEED ${MIN_PLAYERS} PLAYERS`:'START EXPEDITION 🚀'}</button>
   :<p className="glow-cyan flicker text-lg">Waiting for the host to start…</p>}
 </section>;
}

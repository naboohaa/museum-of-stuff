import {CONFIG} from '../shared/constants.js';
import {judge} from './judge.js';
import {randomUUID} from 'node:crypto';
export function registerGame(io){
 const rooms=new Map();
 io.on('connection',socket=>{
  const error=message=>socket.emit('error',{message});
  const room=()=>rooms.get(socket.data.code);
  const broadcast=r=>io.to(r.code).emit('roomState',r);
  const enter=(r,name)=>{socket.data.code=r.code;socket.join(r.code);r.players.push({id:socket.id,name,score:0,historianPoints:0,curatorPoints:0});broadcast(r);};
  socket.on('createRoom',({name}={})=>{if(room()||typeof name!=='string'||!name.trim())return error('Enter a name');let code;do{code=Array.from({length:4},()=>String.fromCharCode(65+Math.floor(Math.random()*26))).join('');}while(rooms.has(code));const r={code,hostId:socket.id,phase:'lobby',players:[],photos:[],currentPhotoIndex:0,phaseEndsAt:null,results:[]};rooms.set(code,r);enter(r,name.trim().slice(0,30));});
  socket.on('joinRoom',({code,name}={})=>{const r=rooms.get(String(code).toUpperCase());if(room()||!r||r.phase!=='lobby'||r.players.length>=CONFIG.MAX_PLAYERS||typeof name!=='string'||!name.trim())return error('Cannot join room');enter(r,name.trim().slice(0,30));});
  // Person 2: implement phase timers, private guesses, validation and scoring.
  socket.on('startGame',()=>error('TODO: implement game phases in server/game.js'));
  socket.on('submitPhoto',()=>error('TODO: implement photo submission'));
  socket.on('submitGuess',()=>error('TODO: implement guess submission'));
  socket.on('disconnect',()=>{const r=room();if(r?.phase==='lobby'){r.players=r.players.filter(p=>p.id!==socket.id);if(!r.players.length)rooms.delete(r.code);else{if(r.hostId===socket.id)r.hostId=r.players[0].id;broadcast(r);}}});
 });
}

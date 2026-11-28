import {CONFIG as BASE} from '../shared/constants.js';
// Contract overrides: min 2 players, 6 s results (shared/constants.js left untouched)
const CONFIG={...BASE,MIN_PLAYERS:2,RESULTS_TIME:6};
import {judge} from './judge.js';
import {randomUUID} from 'node:crypto';

// Phases: lobby -> photos -> guessing -> judging -> results -> (guessing ... ) -> museum
export function registerGame(io){
 const rooms=new Map();   // code -> Room (broadcast to clients)
 const secret=new Map();  // code -> {timer, guesses: Map(playerId -> Guess), step} (never broadcast)

 const broadcast=r=>io.to(r.code).emit('roomState',r);
 const online=r=>r.players.filter(p=>p.connected!==false);
 const clear=r=>{const s=secret.get(r.code);if(s){clearTimeout(s.timer);s.timer=null;}};
 const schedule=(r,ms,fn)=>{clear(r);const s=secret.get(r.code);s.timer=setTimeout(fn,ms);};
 const setPhase=(r,phase,seconds)=>{r.phase=phase;r.phaseEndsAt=seconds?Date.now()+seconds*1000:null;};

 // ---- phase transitions ----
 function startPhotos(r){
  setPhase(r,'photos',CONFIG.PHOTO_TIME);
  schedule(r,CONFIG.PHOTO_TIME*1000,()=>endPhotos(r));
  broadcast(r);
 }
 function endPhotos(r){
  clear(r);
  if(!r.photos.length){setPhase(r,'museum');return broadcast(r);}
  r.photos.sort(()=>Math.random()-0.5); // mix owners up
  startGuessing(r,0);
 }
 function guessersFor(r,photo){return online(r).filter(p=>p.id!==photo.ownerId);}
 function startGuessing(r,index){
  const s=secret.get(r.code);
  r.currentPhotoIndex=index;r.guessedPlayerIds=[];s.guesses=new Map();
  setPhase(r,'guessing',CONFIG.GUESS_TIME);
  schedule(r,CONFIG.GUESS_TIME*1000,()=>endGuessing(r));
  broadcast(r);
  if(!guessersFor(r,r.photos[index]).length)endGuessing(r); // nobody can guess, skip ahead
 }
 async function endGuessing(r){
  if(r.phase!=='guessing')return;
  clear(r);
  const s=secret.get(r.code);const step=++s.step;
  const photo=r.photos[r.currentPhotoIndex];
  const guesses=[...s.guesses.values()];
  setPhase(r,'judging');broadcast(r);
  let result;
  try{
   result=await Promise.race([judge(photo,guesses),new Promise((_,rej)=>setTimeout(()=>rej(new Error('judge timeout')),CONFIG.AI_TIMEOUT+2000))]);
  }catch(e){
   console.error('judge failed:',e.message);
   result={photoId:photo.id,guesses:guesses.map(g=>({...g,interesting:false,duplicate:false,points:0})),weirdestPlayerId:null,ownerPoints:0,placard:'The archives were lost in the Great Server Fire of 2125.'};
  }
  if(!rooms.has(r.code)||s.step!==step)return; // room gone or moved on
  for(const g of result.guesses||[]){const p=r.players.find(x=>x.id===g.playerId);if(p){p.score+=g.points||0;p.historianPoints=(p.historianPoints||0)+(g.points||0);}}
  const owner=r.players.find(x=>x.id===photo.ownerId);
  if(owner){owner.score+=result.ownerPoints||0;owner.curatorPoints=(owner.curatorPoints||0)+(result.ownerPoints||0);}
  r.results.push({...result,photoId:photo.id});
  setPhase(r,'results',CONFIG.RESULTS_TIME);
  schedule(r,CONFIG.RESULTS_TIME*1000,()=>{
   if(r.currentPhotoIndex+1<r.photos.length)startGuessing(r,r.currentPhotoIndex+1);
   else{clear(r);setPhase(r,'museum');broadcast(r);}
  });
  broadcast(r);
 }
 // early-finish checks (also re-run when someone disconnects)
 function checkPhotosDone(r){
  if(r.phase!=='photos')return;
  const on=online(r);
  if(on.length&&on.every(p=>r.photos.filter(x=>x.ownerId===p.id).length>=CONFIG.PHOTOS_PER_PLAYER))endPhotos(r);
 }
 function checkGuessesDone(r){
  if(r.phase!=='guessing')return;
  const s=secret.get(r.code);
  if(guessersFor(r,r.photos[r.currentPhotoIndex]).every(p=>s.guesses.has(p.id)))endGuessing(r);
 }

 io.on('connection',socket=>{
  const error=message=>socket.emit('error',{message});
  const room=()=>rooms.get(socket.data.code);
  const enter=(r,name)=>{socket.data.code=r.code;socket.join(r.code);r.players.push({id:socket.id,name,score:0,historianPoints:0,curatorPoints:0,connected:true});broadcast(r);};

  socket.on('createRoom',({name}={})=>{
   if(room())return error('You are already in a room');
   if(typeof name!=='string'||!name.trim())return error('Enter a name');
   let code;do{code=Array.from({length:4},()=>String.fromCharCode(65+Math.floor(Math.random()*26))).join('');}while(rooms.has(code));
   const r={code,hostId:socket.id,phase:'lobby',players:[],photos:[],currentPhotoIndex:0,phaseEndsAt:null,results:[],guessedPlayerIds:[]};
   rooms.set(code,r);secret.set(code,{timer:null,guesses:new Map(),step:0});
   enter(r,name.trim().slice(0,30));
  });

  socket.on('joinRoom',({code,name}={})=>{
   const r=rooms.get(String(code||'').trim().toUpperCase());
   if(room())return error('You are already in a room');
   if(!r)return error('Room not found');
   if(r.phase!=='lobby')return error('That game already started');
   if(r.players.length>=CONFIG.MAX_PLAYERS)return error('Room is full');
   if(typeof name!=='string'||!name.trim())return error('Enter a name');
   enter(r,name.trim().slice(0,30));
  });

  socket.on('startGame',()=>{
   const r=room();
   if(!r)return error('Not in a room');
   if(r.hostId!==socket.id)return error('Only the host can start');
   if(r.phase!=='lobby')return error('Game already started');
   if(r.players.length<CONFIG.MIN_PLAYERS)return error(`Need at least ${CONFIG.MIN_PLAYERS} players`);
   startPhotos(r);
  });

  socket.on('submitPhoto',({imageDataUrl}={})=>{
   const r=room();
   if(!r||r.phase!=='photos')return error('Not accepting photos right now');
   if(typeof imageDataUrl!=='string'||!imageDataUrl.startsWith('data:image/'))return error('Invalid image');
   if(imageDataUrl.length>4.5e6)return error('Image too large');
   if(r.photos.filter(p=>p.ownerId===socket.id).length>=CONFIG.PHOTOS_PER_PLAYER)return error(`Max ${CONFIG.PHOTOS_PER_PLAYER} photos`);
   r.photos.push({id:randomUUID(),ownerId:socket.id,imageDataUrl});
   broadcast(r);
   checkPhotosDone(r);
  });

  socket.on('submitGuess',({photoId,text}={})=>{
   const r=room();
   if(!r||r.phase!=='guessing')return error('Not accepting guesses right now');
   const photo=r.photos[r.currentPhotoIndex];
   if(!photo||photo.id!==photoId)return error('That photo is not up right now');
   if(photo.ownerId===socket.id)return error("You can't guess your own photo");
   if(typeof text!=='string'||!text.trim())return error('Type a guess');
   const s=secret.get(r.code);
   if(s.guesses.has(socket.id))return error('You already guessed');
   s.guesses.set(socket.id,{photoId,playerId:socket.id,text:text.trim().slice(0,140)});
   r.guessedPlayerIds.push(socket.id);
   broadcast(r);
   checkGuessesDone(r);
  });

  socket.on('disconnect',()=>{
   const r=room();if(!r)return;
   if(r.phase==='lobby'){
    r.players=r.players.filter(p=>p.id!==socket.id);
   }else{
    const p=r.players.find(x=>x.id===socket.id);if(p)p.connected=false; // keep them (score, photos), just skip them
   }
   if(!online(r).length){clear(r);rooms.delete(r.code);secret.delete(r.code);return;}
   if(r.hostId===socket.id)r.hostId=online(r)[0].id;
   broadcast(r);
   checkPhotosDone(r);checkGuessesDone(r);
  });
 });
}

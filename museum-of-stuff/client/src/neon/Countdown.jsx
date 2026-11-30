import React,{useEffect,useState} from 'react';
// Countdown from room.phaseEndsAt. Shows seconds and a shrinking progress bar.
export default function Countdown({phaseEndsAt,total}){
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),100);return()=>clearInterval(t)},[]);
 if(!phaseEndsAt)return null;
 const left=Math.max(0,(phaseEndsAt-now)/1000);
 const pct=Math.min(100,(left/total)*100);
 const low=left<=5;
 return <div className="my-3">
  <div className="flex justify-between text-sm mb-1"><span className="opacity-70">TIME LEFT</span><span className={`title text-lg ${low?'flicker':''}`} style={{color:low?'#a02e53':'#5b3977',textShadow:'none'}}>{Math.ceil(left)}s</span></div>
  <div className="round-clock">
   <div style={{width:`${pct}%`,background:low?'#c45477':'linear-gradient(90deg,#9363bb,#629e8e)'}}/>
  </div>
 </div>;
}

import 'dotenv/config';
import {calculateResult} from './scoring.js';
// Person 3: replace mock evaluation with Gemini, validate JSON and enforce 8s timeout.
export async function judge(photo,guesses){
 const valid=guesses.filter(g=>g.text.trim());
 const norm=t=>t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,'').trim().replace(/\s+/g,' ');
 const rows=valid.map(g=>({playerId:g.playerId,score:Math.min(75,10+g.text.trim().split(/\s+/).length*7),duplicate:valid.filter(x=>norm(x.text)===norm(g.text)).length>1}));
 const winner=[...rows].sort((a,b)=>b.score-a.score)[0];
 const text=valid.find(g=>g.playerId===winner?.playerId)?.text;
 return {...calculateResult(photo,valid,{guesses:rows,title:text||'Unidentified relic',placard:text?`Our historians believe this was used as: ${text}.`:'Its purpose remains a mystery.'}),mock:true};
}

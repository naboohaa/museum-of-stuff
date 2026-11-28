import {getRarity} from '../shared/constants.js';
export function calculateResult(photo,guesses,evaluation){
 const rows=guesses.map(g=>{const e=evaluation.guesses.find(x=>x.playerId===g.playerId); const score=Math.round(e.score);const rarity=getRarity(score);return {...g,score,rarity:rarity.name,duplicate:e.duplicate,points:rarity.points};});
 const winner=[...rows].sort((a,b)=>b.score-a.score)[0];
 return {photoId:photo.id,guesses:rows,weirdestPlayerId:winner?.playerId??null,ownerPoints:rows.reduce((s,g)=>s+(g.duplicate?0:g.points),0),title:evaluation.title,placard:evaluation.placard};
}

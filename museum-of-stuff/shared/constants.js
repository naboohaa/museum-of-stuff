export const CONFIG={MIN_PLAYERS:3,MAX_PLAYERS:6,PHOTOS_PER_PLAYER:3,PHOTO_TIME:120,GUESS_TIME:20,RESULTS_TIME:5,AI_TIMEOUT:8000};
export const RARITIES=[['Plankton',0,10,'#8b969d'],['Shrimply Common',20,25,'#5eaa83'],['Unfishual',40,50,'#5e9dd5'],['Krilliant',60,100,'#a68bd5'],['Shell-shocking',80,200,'#db9b42'],['One in a Krillion',95,500,'#e5b958']].map(([name,min,points,color])=>({name,min,points,color}));
export const getRarity=score=>[...RARITIES].reverse().find(r=>score>=r.min);

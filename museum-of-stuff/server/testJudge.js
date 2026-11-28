import assert from 'node:assert/strict';
import {judge} from './judge.js';
const result=await judge({id:'p',ownerId:'o',imageDataUrl:''},[{photoId:'p',playerId:'a',text:'A sacred rain summoner'},{photoId:'p',playerId:'b',text:'A sacred rain summoner'}]);
assert.equal(result.ownerPoints,0);assert.ok(result.guesses.every(g=>g.duplicate&&g.points>0));console.log(result);

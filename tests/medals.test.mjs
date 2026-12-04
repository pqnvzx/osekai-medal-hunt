import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseProfile,selectMedal} from '../medals.js';
const raw=[1,2,3,4].map(id=>({Medal_ID:id,Name:'Medal '+id,Grouping:id===4?'Skill & Dedication':'Hush-Hush',Ordering:id,Gamemode:id===3?'osu':null,Supports_Stable:1,Supports_Lazer:0}));
const response={success:true,content:{User:{id:123,username:'Test',user_achievements:[{achievement_id:1}]},Medals:raw}};
const profile=parseProfile(response,123);
test('validates identity and rejects malformed achievements',()=>{
 assert.throws(()=>parseProfile(response,456));
 assert.throws(()=>parseProfile({...response,content:{...response.content,User:{id:123}}},123));
 assert.throws(()=>parseProfile({...response,content:{...response.content,Medals:[raw[0],raw[0]]}},123));
});
test('first target excludes earned medals and counts full list positions',()=>{
 const s=selectMedal(profile,'Hush-Hush','any');assert.equal(s.medal.id,2);assert.equal(s.position,2);assert.equal(s.remaining,2);assert.equal(s.earned,1);
});
test('both directions wrap and never select earned medals',()=>{
 assert.equal(selectMedal(profile,'Hush-Hush','any',2,-1).medal.id,3);
 assert.equal(selectMedal(profile,'Hush-Hush','any',3,1).medal.id,2);
});
test('all-mode differs from all subcategories',()=>{
 assert.equal(selectMedal(profile,'Hush-Hush','all').groupTotal,2);
 assert.equal(selectMedal(profile,'Hush-Hush','osu').medal.id,3);
 assert.equal(selectMedal(profile,'Hush-Hush','mania').medal,null);
});
test('newly earned target is excluded on refresh',()=>{
 const updated={...profile,owned:[1,2]};assert.equal(selectMedal(updated,'Hush-Hush','any',2).medal.id,3);
 assert.equal(selectMedal({...profile,owned:[1,2,3]},'Hush-Hush','any').medal,null);
});

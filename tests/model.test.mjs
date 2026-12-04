import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalize,select} from '../overlay/model.js';
const raw=[{Medal_ID:3,Name:'Third',Grouping:'Hush-Hush',Ordering:2},{Medal_ID:1,Name:'First',Grouping:'Hush-Hush',Ordering:0},{Medal_ID:2,Name:'Second',Grouping:'Hush-Hush',Ordering:1},{Medal_ID:4,Name:'Expert',Grouping:'Hush-Hush (Expert)',Ordering:0}];
const medals=normalize(raw);
test('first unearned and separate total/category counts',()=>{const s=select(medals,[1,4,999],'Hush-Hush');assert.equal(s.medal.id,2);assert.equal(s.earned,2);assert.equal(s.groupEarned,1);assert.equal(s.remaining,2);assert.equal(s.total,4);});
test('skip wraps only through unearned medals',()=>{assert.equal(select(medals,[1],'Hush-Hush',2,true).medal.id,3);assert.equal(select(medals,[1],'Hush-Hush',3,true).medal.id,2);});
test('newly earned target advances automatically',()=>assert.equal(select(medals,[1,2],'Hush-Hush',2).medal.id,3));
test('complete and empty groups',()=>{assert.equal(select(medals,[1,2,3],'Hush-Hush').medal,null);assert.equal(select(medals,[],'missing').groupTotal,0);});
test('one target remains stable on skip',()=>assert.equal(select(medals,[1,2],'Hush-Hush',3,true).medal.id,3));
test('category does not include expert by substring',()=>assert.equal(select(medals,[],'Hush-Hush').groupTotal,3));
test('invalid and duplicate catalogue rejected',()=>{assert.throws(()=>normalize([]));assert.throws(()=>normalize([...raw,raw[0]]));});
test('mode groups precede medal Ordering as on Osekai',()=>{const m=normalize([{...raw[0],Gamemode:'osu',Ordering:0},{...raw[1],Gamemode:null,Ordering:100}]);assert.equal(m[0].id,1);});
test('subcategories distinguish All Mode from all subcategories',()=>{
 const list=normalize([{...raw[0],Gamemode:'osu'},{...raw[1],Gamemode:null},{...raw[2],Gamemode:'fruits'}]);
 const all=select(list,[],'Hush-Hush',null,false,'all');
 assert.equal(all.groupTotal,1);assert.equal(all.medal.id,1);assert.equal(all.categoryTotal,3);
 const osu=select(list,[1],'Hush-Hush',null,false,'osu');
 assert.equal(osu.medal.id,3);assert.equal(osu.earned,1);assert.equal(osu.groupEarned,0);assert.equal(osu.categoryEarned,1);
 assert.equal(select(list,[],'Hush-Hush',null,false,'catch').medal.id,2);
 assert.equal(select(list,[],'Hush-Hush',null,false,'mania').medal,null);
});

test('previous wraps backward and ignores earned medals',()=>{
 assert.equal(select(medals,[1],'Hush-Hush',3,-1).medal.id,2);
 assert.equal(select(medals,[1],'Hush-Hush',2,-1).medal.id,3);
 assert.equal(select(medals,[1,2],'Hush-Hush',3,-1).medal.id,3);
 assert.equal(select(medals,[1,2,3],'Hush-Hush',null,-1).medal,null);
});

test('position includes earned medals and updates for each filter',()=>{
 assert.equal(select(medals,[1],'Hush-Hush').position,2);
 assert.equal(select(medals,[1],'Hush-Hush',2,true).position,3);
 assert.equal(select(medals,[1],'Hush-Hush',3,-1).position,2);
 assert.equal(select(medals,[],'Hush-Hush (Expert)').position,1);
 assert.equal(select(medals,[1,2,3],'Hush-Hush').position,null);
});
test('both full navigation cycles exclude every earned medal',()=>{
 for(const direction of [true,-1]){
  let current=null;
  for(let i=0;i<20;i++){
   const state=select(medals,[1,4],'All',current,direction);
   assert.ok(![1,4].includes(state.medal.id));
   current=state.medal.id;
  }
 }
});

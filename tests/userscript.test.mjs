import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../bridge/osekai-hunt.user.js',import.meta.url),'utf8');
async function run(html){
 let payload,requests=[];
 const badge={style:{}};
 const context={document:{createElement:()=>badge,body:{append(){}}},GM_getValue:()=> 'test-key',GM_setValue(){},GM_registerMenuCommand(){},GM_xmlhttpRequest:r=>{payload=JSON.parse(r.data);r.onload({status:200});},setInterval(){},AbortSignal,fetch:async url=>{requests.push(url);return {ok:true,text:async()=>html,json:async()=>({content:[{Medal_ID:1}]})};}};
 vm.runInNewContext(source,context);await new Promise(r=>setImmediate(r));return {payload,requests,badge};
}
test('requires a logged-in Osekai session',async()=>{const r=await run('<script>const loggedIn = false;</script>');assert.deepEqual(r.payload,{authenticated:false});assert.equal(r.requests.length,1);});
test('extracts JSON safely and sends only selected account fields',async()=>{
 const user={id:123,username:'A; "B"',user_achievements:[{achievement_id:4}],secret:'never send'};
 const r=await run(`<script>const loggedIn = true; const userData = ${JSON.stringify(user)};</script>`);
 assert.deepEqual(r.payload.user,{id:123,username:'A; "B"'});assert.deepEqual(r.payload.owned,[4]);assert.ok(!JSON.stringify(r.payload).includes('secret'));
});
test('changed or broken page fails closed',async()=>{const r=await run('<script>const loggedIn = true;</script>');assert.equal(r.payload,undefined);assert.match(r.badge.textContent,/missing userData/);});

import {fetchEarnedMedals} from './osu-profile.mjs';
import {spawn} from 'node:child_process';
import http from 'node:http';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {normalize,select} from '../overlay/model.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
mkdirSync(path.join(root,'data'),{recursive:true});
const keyFile=path.join(root,'data','pairing-key.txt');
if(!existsSync(keyFile))writeFileSync(keyFile,randomBytes(24).toString('hex'));
const key=readFileSync(keyFile,'utf8').trim();
let lastNavigation={route:'',time:0};
let state=null, stamp=0, category='Hush-Hush', mode='any', current=null;
const selectionFile=path.join(root,'data','selection.json');
let selections={};
try { selections=JSON.parse(readFileSync(selectionFile,'utf8')); } catch {}
function save(){if(state){selections[`${state.user.id}:${category}:${mode}`]=current;writeFileSync(selectionFile,JSON.stringify(selections));}}
function view(){
 if(!state || Date.now()-stamp>180000)return {authenticated:false,reason:state?'Osekai sync expired. Open your Osekai tab.':'Sign in to Osekai through osu! and connect the browser bridge.'};
 const result=select(state.medals,state.owned,category,current,false,mode); current=result.medal?.id??null; save();
 return {authenticated:true,user:state.user,category,mode,updatedAt:stamp,...result};
}
function auth(req){const supplied=Buffer.from(req.headers['x-osekai-key']||'');const expected=Buffer.from(key);return supplied.length===expected.length&&timingSafeEqual(supplied,expected);}
const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin;
 const allowed=origin && /^http:\/\/(127\.0\.0\.1|localhost):24050$/.test(origin);
 res.setHeader('Cache-Control','no-store');
 if(allowed){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Osekai-Key');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');}
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
 if(!['127.0.0.1:24051','localhost:24051'].includes(req.headers.host))return send(403,{error:'Invalid host'});
 if(req.method==='OPTIONS') {res.writeHead(allowed?204:403);return res.end();}
 const url=new URL(req.url,'http://127.0.0.1:24051');
 if(req.method==='GET'&&url.pathname.startsWith('/preview/')){
  const name=url.pathname.slice(9)||'index.html';
  if(!['index.html','app.js','model.js','style.css'].includes(name))return send(404,{});
  res.writeHead(200,{'Content-Type':name.endsWith('.html')?'text/html':name.endsWith('.css')?'text/css':'text/javascript'});return res.end(readFileSync(path.join(root,'overlay',name)));
 }
 if(!auth(req))return send(401,{error:'Pairing key required'});
 try{
  if(req.method==='GET'&&url.pathname==='/state')return send(200,view());
  if(req.method!=='POST')return send(404,{});
  let body='';for await(const chunk of req){body+=chunk;if(body.length>2000000){send(413,{});req.destroy();return;}}
  const data=JSON.parse(body||'{}');
  if(url.pathname==='/sync'){
   if(data.authenticated===false){state=null;return send(200,{ok:true});}
   if(!Number.isSafeInteger(data.user?.id)||typeof data.user?.username!=='string'||!Array.isArray(data.owned)||!data.owned.every(Number.isSafeInteger))throw Error('Invalid account data');
   const changed=state?.user.id!==data.user.id;
   state={user:{id:data.user.id,username:data.user.username.slice(0,100)},owned:await fetchEarnedMedals(data.user.id),medals:normalize(data.medals)};
   stamp=Date.now();if(changed)current=selections[`${state.user.id}:${category}:${mode}`]??null;
  }else if(url.pathname==='/settings'){
   const nextCategory=typeof data.category==='string'?data.category:category;
   const nextMode=['any','all','osu','taiko','catch','mania'].includes(data.mode)?data.mode:mode;
   if(nextCategory!==category || nextMode!==mode){category=nextCategory;mode=nextMode;current=state?selections[`${state.user.id}:${category}:${mode}`]??null:null;}
  }else if(url.pathname==='/skip' || url.pathname==='/previous'){
   if(!view().authenticated)return send(409,{error:'Login required'});
   if(lastNavigation.route===url.pathname && Date.now()-lastNavigation.time<250)return send(200,view());
   lastNavigation={route:url.pathname,time:Date.now()};
   current=select(state.medals,state.owned,category,current,url.pathname==='/previous'?-1:true,mode).medal?.id??null;save();
  }else if(url.pathname==='/reset'){current=null;save();}
  else return send(404,{});
  send(200,view());
 }catch(error){send(400,{error:error.message});}
});
let hotkeys;
server.listen(24051,'127.0.0.1',()=>{console.log(`Osekai Hunt: http://127.0.0.1:24051/preview/\nPairing key (paste in tosu and userscript): ${key}\nKeep this window running. Ctrl+C to stop.`);
 if(process.argv.includes('--hotkeys') && process.platform==='win32'){
  hotkeys=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(root,'hotkey.ps1'),'-BridgeProcessId',String(process.pid)],{windowsHide:true,stdio:['ignore','inherit','inherit']});
  hotkeys.on('error',error=>console.error('Hotkey helper:',error.message));
 }
});
process.on('exit',()=>hotkeys?.kill());
server.on('error',e=>{console.error(e.message);process.exitCode=1;});

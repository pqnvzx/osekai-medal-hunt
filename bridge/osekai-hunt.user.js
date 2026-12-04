// ==UserScript==
// @name         Osekai Hunt — tosu bridge
// @namespace    local.osekai-hunt
// @version      1.1.0
// @description  Sync signed-in Osekai medals to your local overlay. No cookies or tokens are sent.
// @match        https://inex.osekai.net/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      127.0.0.1
// @run-at       document-idle
// ==/UserScript==
(() => {
 'use strict';
 let key=GM_getValue('pairingKey',''), running=false;
 GM_registerMenuCommand('Подключить Osekai Hunt',()=>{const v=prompt('Вставьте ключ из окна start.cmd',key);if(v!==null){key=v.trim();GM_setValue('pairingKey',key);sync();}});
 // Parse JSON literals only, never execute page scripts.
 function literal(html,name){
  const marker=new RegExp('\\bconst\\s+'+name+'\\s*=\\s*').exec(html);if(!marker)throw Error('Osekai: missing '+name);
  const start=marker.index+marker[0].length;let depth=0,quoted=false,escaped=false;
  for(let i=start;i<html.length;i++){const c=html[i];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}if(c==='"')quoted=true;else if(c==='{'||c==='[')depth++;else if(c==='}'||c===']')depth--;else if(c===';'&&depth===0)return JSON.parse(html.slice(start,i).trim());}
  throw Error('Osekai: invalid '+name);
 }
 const badge=document.createElement('button');badge.textContent='Hunt: подключить';badge.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483647;border:1px solid #efa0d044;background:#302333;color:#ffc9ea;padding:9px 14px;border-radius:12px;font:13px sans-serif;cursor:pointer';
 badge.onclick=()=>{const v=prompt('Ключ из окна start.cmd',key);if(v!==null){key=v.trim();GM_setValue('pairingKey',key);sync();}};document.body.append(badge);
 function send(data){return new Promise((resolve,reject)=>GM_xmlhttpRequest({method:'POST',url:'http://127.0.0.1:24051/sync',headers:{'Content-Type':'application/json','X-Osekai-Key':key},data:JSON.stringify(data),timeout:25000,onload:r=>r.status===200?resolve():reject(Error('Мост: '+r.status)),onerror:()=>reject(Error('Запустите start.cmd')),ontimeout:()=>reject(Error('Мост не отвечает'))}));}
 async function sync(){if(running||!key)return;running=true;
  try{
   const response=await fetch('/medals/',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Osekai: '+response.status);
   const html=await response.text();
   if(literal(html,'loggedIn')!==true){await send({authenticated:false});badge.textContent='Hunt: войдите через osu!';return;}
   const user=literal(html,'userData');if(!Array.isArray(user.user_achievements))throw Error('Osekai: achievements missing');
   const catalogue=await fetch('/api/medals/get_all',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)});if(!catalogue.ok)throw Error('Каталог недоступен');
   const medals=(await catalogue.json()).content;
   await send({authenticated:true,user:{id:Number(user.id),username:user.username},owned:user.user_achievements.map(m=>Number(m.achievement_id)),medals});
   badge.textContent='Hunt: синхронизировано';
  }catch(e){badge.textContent='Hunt: '+e.message;}finally{running=false;}
 }
 sync();setInterval(sync,60000);
})();

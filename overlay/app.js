const $=id=>document.getElementById(id);
let settings={category:'Hush-Hush',pairingKey:'',animations:true,layout:'Compact',subcategory:'All subcategories'}, last='', busy=false;
const modes={'All subcategories':'any','Все подкатегории':'any','All Mode':'all','osu!':'osu','Taiko':'taiko','Catch':'catch','Mania':'mania'};
const modeNames={any:'All subcategories',all:'All Mode',osu:'osu!',taiko:'Taiko',catch:'Catch',mania:'Mania'};
function filterSettings(){return {category:settings.category,mode:modes[settings.subcategory]||'any'};}
const preview=location.port==='24051';
const layouts={Classic:'classic',Compact:'compact',Horizontal:'wide','Классическая':'classic','Компактная':'compact','Горизонтальная':'wide','Полоса':'compact'};
const layoutOverride=new URLSearchParams(location.search).get('layout');
function applyLayout(){document.body.dataset.layout=['classic','compact','wide'].includes(layoutOverride)?layoutOverride:layouts[settings.layout]||'compact';}
applyLayout();
function fit(){const card=document.querySelector('.card');const scale=Math.min(1,Math.max(1,innerWidth-48)/card.offsetWidth,Math.max(1,innerHeight-48)/card.offsetHeight);card.style.transform=`scale(${scale})`;}
new ResizeObserver(fit).observe(document.querySelector('.card'));
window.addEventListener('resize',fit);fit();
if(preview){settings.pairingKey=sessionStorage.getItem('osekai-key')||prompt('Key from start.cmd')||'';sessionStorage.setItem('osekai-key',settings.pairingKey);}
async function request(route,data){const r=await fetch('http://127.0.0.1:24051'+route,{method:data?'POST':'GET',headers:{'X-Osekai-Key':settings.pairingKey,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error(r.status===401?'Enter the pairing key in tosu settings.':`Bridge error ${r.status}`);return r.json();}
function requirementText(m){
 if(!m.requirement)return 'No solution published on Osekai yet.';
 const doc=new DOMParser().parseFromString(m.requirement,'text/html');
 doc.querySelectorAll('script,style,iframe').forEach(n=>n.remove());
 doc.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
 doc.querySelectorAll('p,li,solution-note,div').forEach(n=>n.append('\n'));
 return doc.body.textContent.replace(/\n{3,}/g,'\n\n').trim();
}
function render(s){
 const ready=s.authenticated, m=s.medal;
 $('user').textContent=ready?s.user.username:'sign-in required';
 $('total').textContent=ready?`medals: ${s.earned}/${s.total}`:'medals: —/—';
 $('category').textContent=s.category||settings.category;
 const mode=s.mode||modes[settings.subcategory]||'any';
 $('subcategory').textContent=modeNames[mode];
 $('categorySummary').textContent=ready&&mode!=='any'?`Category total: ${s.categoryEarned}/${s.categoryTotal} · remaining ${s.categoryTotal-s.categoryEarned}`:'';
 $('count').textContent=ready?`${s.groupEarned} / ${s.groupTotal}`:'— / —';
 $('remaining').textContent=ready?`${s.groupEarned} earned · ${s.remaining} remaining`:'Waiting for sign-in';
 $('progress').style.width=ready&&s.groupTotal?`${s.groupEarned/s.groupTotal*100}%`:'0%';
 $('sync').textContent=ready?'synced with Osekai':'waiting for Osekai';
 $('label').textContent=!ready?'CONNECT YOUR ACCOUNT':m?'CURRENT TARGET':'HUNT COMPLETE';
 $('name').textContent=!ready?'Sign in to Osekai':m?m.name:s.groupTotal?'Category complete!':'No medals';
 $('position').hidden=!m||!s.position;
 $('position').textContent=m&&s.position?`#${s.position} / ${s.groupTotal}`:'';
 $('position').title=m?`Position in the selected Osekai list, including earned medals. Medal ID: ${m.id}`:'';
 $('description').textContent=!ready?s.reason:m?requirementText(m):s.groupTotal?'All medals collected. Choose another category in tosu settings.':'No medals match this category and game mode.';
 $('stable').hidden=!m?.stable;$('lazer').hidden=!m?.lazer;
 $('mods').hidden=!m?.mods;$('mods').textContent=m?.mods?`Mods: ${m.mods}`:'';
 const imageKey=ready&&m?`${s.user.id}:${m.id}`:String(ready);
 if(imageKey!==last){last=imageKey;$('image').hidden=true;$('symbol').hidden=false;
  if(m){let url=m.image;if(!url.startsWith('https://'))url='https://assets.ppy.sh/medals/web/'+url.replace(/^.*\//,'');
   try { const u=new URL(url);if(['assets.ppy.sh','inex.osekai.net','osekai.net'].includes(u.hostname)){$('image').onload=()=>{$('image').hidden=false;$('symbol').hidden=true;};$('image').onerror=()=>{$('image').hidden=true;$('symbol').hidden=false;};$('image').src=u.href;} }catch{}
  }
  $('hero').classList.remove('enter');void $('hero').offsetWidth;$('hero').classList.add('enter');
 }

}
async function poll(){if(busy)return;busy=true;try{if(!settings.pairingKey)throw Error('Run start.cmd and enter the pairing key in tosu settings.');render(await request(preview?'/state':'/settings',preview?undefined:filterSettings()));$('error').textContent='';}catch(e){render({authenticated:false,reason:e.message});$('error').textContent=e.message;}finally{busy=false;}}
async function action(route){try{render(await request(route,{}));$('error').textContent='';}catch(e){$('error').textContent=e.message;}}

document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&['KeyN','KeyP'].includes(e.code)&&!e.repeat){e.preventDefault();action(e.code==='KeyP'?'/previous':'/skip');}});
function connect(){const counter=window.COUNTER_PATH||decodeURIComponent(location.pathname.replace(/\/index\.html$/, '').replace(/^\/+|\/+$/g, '')||'osekai-hunt');const ws=new WebSocket(`ws://${location.host}/websocket/commands?l=${encodeURIComponent(counter)}`);
 ws.onopen=()=>ws.send(`getSettings:${encodeURIComponent(counter)}`);
 ws.onmessage=async e=>{try{const d=JSON.parse(e.data);if(d.command!=='getSettings'||!d.message||d.message.error)return;settings={...settings,...d.message};applyLayout();document.body.classList.toggle('still',settings.animations===false);await request('/settings',filterSettings());await poll();}catch(e){$('error').textContent=e.message;}};
 ws.onclose=()=>setTimeout(connect,2000);ws.onerror=()=>ws.close();
}
if(!preview)connect();poll();setInterval(poll,1500);

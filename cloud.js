/* My Super Star: central database sync (Firebase Firestore). Works on top of the app's data/persist(). */
(function(){
'use strict';
const cfg=typeof firebaseConfig!=='undefined'?firebaseConfig:null,LS='mySuperStar_cloud';
const ok=()=>!!(cfg&&cfg.apiKey&&cfg.projectId&&!/PASTE/i.test(cfg.apiKey+cfg.projectId)&&window.firebase);
const clone=o=>JSON.parse(JSON.stringify(o)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let st={};try{st=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
if(!st.dev)st.dev=Math.random().toString(36).slice(2,10);
const sv=()=>localStorage.setItem(LS,JSON.stringify(st)),saveLocal=()=>localStorage.setItem(KEY,JSON.stringify(data));
let db,ref,unsub,busy=false,again=false,timer,soft=false;
const norm=d=>{d.archivedActivityTotals=d.archivedActivityTotals||{};d.archivedPoints=Number(d.archivedPoints)||0;d.cleanup={auto:false,days:90,...(d.cleanup||{})};return d};
/* 3-way merge: base = last synced copy, loc = this device, rem = database */
const byId=a=>new Map((a||[]).map(x=>[x.id,x]));
function mList(b,l,r){const B=byId(b),L=byId(l),out=byId(r);L.forEach((v,id)=>{if(!B.has(id)||!same(B.get(id),v))out.set(id,v)});B.forEach((v,id)=>{if(!L.has(id))out.delete(id)});return [...out.values()]}
function mSet(b,l,r){const B=new Set(b||[]),L=new Set(l||[]),out=new Set(r||[]);L.forEach(x=>{if(!B.has(x))out.add(x)});B.forEach(x=>{if(!L.has(x))out.delete(x)});return [...out]}
function merge(b,l,r){b=b||{};const out=clone(r);Object.keys(l).forEach(k=>{if(k==='entries'||k==='activities')out[k]=mList(b[k],l[k],r[k]);else if(k==='quotes')out[k]=mSet(b[k],l[k],r[k]);else if(!same(l[k],b[k]))out[k]=l[k]});return norm(out)}
window.__cloudMerge=merge;
const setStatus=t=>{const e=document.getElementById('cloudPill');if(e)e.textContent=t};
const idle=()=>st.dirty?'☁️ Syncing…':'☁️ Synced';
function softRender(){if(typeof role==='undefined'||!role)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){if(!soft){soft=true;a.addEventListener('blur',()=>{soft=false;render()},{once:true})}}else render()}
async function open(){if(db)return;if(!firebase.apps.length)firebase.initializeApp(cfg);await firebase.auth().signInAnonymously();db=firebase.firestore();try{db.settings({experimentalAutoDetectLongPolling:true,merge:true})}catch(e){}}
function listen(){if(unsub)unsub();unsub=ref.onSnapshot(s=>{if(!s.exists)return;const d=s.data(),rev=d.rev||0;if(rev<=(st.rev||0)){setStatus(idle());return}
 const r=norm(JSON.parse(d.json));data=merge(st.base,norm(clone(data)),r);st.base=clone(r);st.rev=rev;st.dirty=!same(data,r);sv();saveLocal();softRender();setStatus(idle());if(st.dirty)push()},()=>setStatus('⚠️ Offline, saved on this device'))}
async function push(force){
 if(!ok()||!st.code||!ref)return;if(busy){again=true;return}
 busy=true;setStatus('☁️ Syncing…');let good=false;
 try{const local=norm(clone(data));
  const res=await db.runTransaction(async tx=>{const s=await tx.get(ref),r=s.exists?norm(JSON.parse(s.data().json)):null,rev=s.exists?(s.data().rev||0):0;
   const m=(r&&!force)?merge(st.base,local,r):local;
   tx.set(ref,{json:JSON.stringify(m),rev:rev+1,by:st.dev,at:firebase.firestore.FieldValue.serverTimestamp()});return {m,rev:rev+1}});
  const cur=norm(clone(data));data=same(cur,local)?clone(res.m):merge(local,cur,res.m);
  st.base=clone(res.m);st.rev=res.rev;st.dirty=!same(data,res.m);sv();saveLocal();softRender();setStatus(idle());good=true;
 }catch(e){console.warn(e);setStatus('⚠️ Offline, saved on this device');clearTimeout(timer);timer=setTimeout(()=>push(),15000)}
 busy=false;const a=again;again=false;if(good&&(a||st.dirty))push();
}
const op=window.persist;window.persist=function(){op.apply(this,arguments);if(st.code){st.dirty=true;sv();clearTimeout(timer);timer=setTimeout(()=>push(),250)}};
const orr=window.resetEntireAppData;
window.resetEntireAppData=async function(){if(!st.code)return orr.apply(this,arguments);
 if(!confirm('This will erase ALL family data for EVERY phone in the family space and restore the default setup. This cannot be undone. Continue?'))return;
 if(!confirm('FINAL CONFIRMATION: Permanently reset My Super Star for the whole family now?'))return;
 data=norm(JSON.parse(JSON.stringify(defaultData)));data.quotes=[...new Set([...data.quotes,...starterQuotes])];saveLocal();await push(true);location.reload()};
/* connect screens */
const msg=t=>{const e=document.getElementById('cloudMsg');if(e)e.textContent=t};
function why(e){const c=String(e&&e.code||'');if(/operation-not-allowed|admin-restricted/.test(c))return 'Anonymous sign-in is not switched on in Firebase (setup step 2).';if(/permission-denied/.test(c))return 'The database rules are not set yet (setup step 4).';if(/network|unavailable/.test(c))return 'No internet connection. Please try again.';return 'Could not connect. '+(e&&e.message?e.message:'')}
const rnd=n=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>A[x%A.length]).join('')};
window.cloudCreate=async function(){if(!confirm('Create a new family space and upload the data on this phone? Do this only once, on the parent phone.'))return;
 try{await open();const code='FAM-'+[1,2,3,4].map(()=>rnd(4)).join('-'),old=st;st={dev:st.dev,code,base:{},rev:0,dirty:true};ref=db.collection('families').doc(code);sv();await push(true);
  if(!st.rev){st={dev:old.dev};sv();ref=null;return msg('Could not save to the database. Check the setup steps and try again.')}
  listen();window.cloudMenu()}catch(e){msg(why(e))}};
window.cloudJoin=async function(){const c=String((document.getElementById('cloudCode')||{}).value||'').toUpperCase().replace(/\s+/g,'');
 if(c.length<12)return msg('Please type the full family code.');
 if(!confirm('Join this family? The data on this phone will be replaced by the family data.'))return;
 try{await open();const r=db.collection('families').doc(c),s=await r.get();if(!s.exists)return msg('Code not found. Please check it and try again.');
  const d=s.data(),b=norm(JSON.parse(d.json));st={dev:st.dev,code:c,base:clone(b),rev:d.rev||0,dirty:false};ref=r;data=clone(b);sv();saveLocal();listen();softRender();setStatus('☁️ Synced');window.cloudMenu()}catch(e){msg(why(e))}};
window.cloudNow=function(){st.dirty=true;push()};
window.cloudCopy=function(){try{navigator.clipboard.writeText(st.code).then(()=>msg('Copied!'),()=>msg('Please copy the code by hand.'))}catch(e){msg('Please copy the code by hand.')}};
window.cloudOff=function(){if(!confirm('Disconnect this phone from the family database? The data stays on this phone but will no longer sync.'))return;if(unsub)unsub();st={dev:st.dev};sv();ref=null;setStatus('☁️ Connect');window.cloudMenu()};
window.cloudMenu=function(){const m=document.getElementById('modalContent'),par=typeof role!=='undefined'&&role==='parent';let h;
 if(!ok())h='<h2>☁️ Family sync</h2><p class="muted">Cloud sync is not set up yet. The app owner needs to add the Firebase settings (see SETUP.md).</p><button style="width:100%" onclick="closeModal()">OK</button>';
 else if(!st.code)h='<h2>☁️ Family sync</h2><p class="muted">Keep one shared score board for the whole family.</p><div class="notice"><b>First time?</b> On the <b>parent phone</b>, create the family space once.</div><button style="width:100%" onclick="cloudCreate()">Create family space</button><div class="field" style="margin-top:14px"><label>Already created? Join with the family code</label><input id="cloudCode" placeholder="FAM-XXXX-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off"></div><button class="secondary" style="width:100%" onclick="cloudJoin()">Join family</button><div id="cloudMsg" style="margin-top:10px;color:#bd315b;font-weight:700"></div><button class="secondary" style="width:100%;margin-top:10px" onclick="closeModal()">Close</button>';
 else h='<h2>☁️ Family sync</h2><p>'+(st.dirty?'Waiting to sync. Your changes are saved on this phone.':'All changes are saved in the family database.')+'</p>'+(par?'<div class="notice">Family code:<br><b>'+st.code+'</b></div><button class="secondary" style="width:100%;margin-bottom:8px" onclick="cloudCopy()">Copy code</button>':'')+'<button style="width:100%;margin-bottom:8px" onclick="cloudNow()">Sync now</button>'+(par?'<button class="danger" style="width:100%;margin-bottom:8px" onclick="cloudOff()">Disconnect this phone</button>':'')+'<div id="cloudMsg" style="color:#167c5a;font-weight:700"></div><button class="secondary" style="width:100%" onclick="closeModal()">Close</button>';
 m.innerHTML=h;document.getElementById('modal').classList.remove('hidden')};
window.addEventListener('online',()=>{if(st.code&&st.dirty)push()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st.code&&st.dirty)push()});
/* start */
setStatus(!ok()?'☁️ Not set up':st.code?'☁️ Connecting…':'☁️ Connect');
if(ok()&&st.code)(async()=>{try{await open();ref=db.collection('families').doc(st.code);listen();if(!same(norm(clone(data)),st.base||{}))st.dirty=true;if(st.dirty)push()}catch(e){setStatus('⚠️ Offline, saved on this device')}})();
})();

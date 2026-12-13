/* Theme picker. The choice is saved on this device only. */
(function(){
const TH=[
['gta','🌴','GTA VI Sunset','linear-gradient(135deg,#240047,#d51e9d,#ffbf73)','#6c2bd9'],
['minecraft','⛏️','Minecraft Blocks','linear-gradient(180deg,#79b7ec 55%,#5aa02c 55% 68%,#8a5a2b 68%)','#5aa02c'],
['demon','⚔️','Demon Slayer','repeating-conic-gradient(#07130f 0 25%,#1f7a4d 0 50%) 0 0/20px 20px','#d62839'],
['naruto','🍥','Naruto','linear-gradient(135deg,#0f2d66,#ff8a00)','#ea580c'],
['space','🚀','Space','linear-gradient(135deg,#02030d,#5b35e0,#1fb6ff)','#5b35e0'],
['enfield','🏍️','Royal Enfield','linear-gradient(135deg,#0b0d0c,#2f5a40,#e0c06b)','#2f5a40'],
['ocean','🐬','Ocean','linear-gradient(135deg,#05243d,#13b5c7,#ffe58a)','#0e7aa8'],
['football','⚽','Football','linear-gradient(135deg,#071a33,#17a34a,#ffe14d)','#17a34a'],
['enfieldphoto','🏍️','Royal Enfield Photo','linear-gradient(#1a100c66,#1a100caa),url(theme-img/enfield.jpg) center 80%/cover','#3a2318'],
['cr7','⚽','CR7 Stadium','linear-gradient(#05060f55,#05060f99),url(theme-img/cr7.jpg) center 60%/cover','#9b0f1f'],
['demonart','⚔️','Demon Slayer Poster','linear-gradient(#060d1255,#060d1299),url(theme-img/demon-portrait.jpg) center 30%/cover','#0f6b3a']];
const KEYT='mySuperStar_theme',get=()=>{try{return localStorage.getItem(KEYT)||'gta'}catch(e){return 'gta'}};
function paint(){const id=get(),t=TH.find(x=>x[0]===id)||TH[0];document.documentElement.setAttribute('data-theme',t[0]);const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t[4]);const p=document.getElementById('themePill');if(p)p.textContent='🎨 '+t[2]}
window.setTheme=function(id){try{localStorage.setItem(KEYT,id)}catch(e){}paint();document.querySelectorAll('.themeCard').forEach(c=>c.classList.toggle('on',c.dataset.id===id))};
window.themeMenu=function(){const cur=get();document.getElementById('modalContent').innerHTML='<h2>🎨 Choose a theme</h2><p class="muted">Pick a look for this phone. Each phone can have its own theme.</p><div class="themeGrid">'+TH.map(t=>'<div class="themeCard'+(t[0]===cur?' on':'')+'" data-id="'+t[0]+'" style="background:'+t[3]+'" onclick="setTheme(\''+t[0]+'\')"><span>'+t[1]+'</span>'+t[2]+'</div>').join('')+'</div><p class="muted" style="font-size:12px">Photo themes use the pictures saved in the theme-img folder.</p><button style="width:100%" onclick="closeModal()">Done</button>';document.getElementById('modal').classList.remove('hidden')};
paint();
})();

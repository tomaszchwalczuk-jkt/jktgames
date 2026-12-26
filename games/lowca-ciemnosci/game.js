"use strict";
const $=id=>document.getElementById(id), canvas=$("arena"), ctx=canvas.getContext("2d"),
  frame=$("gameframe"), overlay=$("overlay"), screen=$("screen");
const tau=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), random=(a,b)=>a+Math.random()*(b-a),
  distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), pick=a=>a[Math.floor(Math.random()*a.length)];
function load(key,fallback){try{let v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
function save(key,v){try{const data=JSON.stringify(v);localStorage.setItem(key,data);return localStorage.getItem(key)===data}catch{return false}}
let saveProblem=false;
let profile={souls:0,record:0,damage:0,life:0,...(load("dh.profile.v1",null)||load("dh.profile.backup.v1",{}))};
let heroBundle=readHeroBundle(profile);profile=activeHero().profile;
const defaultMods={god:false,rich:false,horde:false,boss:false,damage:1,speed:1,startWave:1,projectileLab:false};
let mods={...defaultMods}, modsUnlocked=false, weaponId=load("dh.weapon.v1","bow");
const BOOST_DURATION=600_000, BOOST_MULTIPLIER=10;
let boostUntil=Number(load("dh.karmelek.until",0))||0;
function lootMultiplier(){return Date.now()<boostUntil?BOOST_MULTIPLIER:1}
function boostedDropWeights(weights,mult=1){
 const total=weights.reduce((a,b)=>a+b,0);let tail=0,previous=0;
 return weights.slice().reverse().map(w=>{tail+=w;const chance=Math.min(total,tail*mult),result=chance-previous;previous=chance;return result}).reverse();
}
function updateBoostStatus(){
 const seconds=Math.max(0,Math.ceil((boostUntil-Date.now())/1000)),label=seconds?"KARMELEK ×10 · "+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):"";
 for(const id of ["boostStatus","helpBoostStatus"]){const el=$(id);if(el){el.hidden=!seconds;el.textContent=label}}
}
function redeemCode(code){
 code=code.trim().toLowerCase();
 if(code==="jktmode"){modsUnlocked=true;updateSidebar();if(state==="menu")menu();return "Odblokowano mody do ponownego otwarcia gry."}
 if(code==="karmelek"){boostUntil=Date.now()+BOOST_DURATION;save("dh.karmelek.until",boostUntil);updateBoostStatus();return "Aktywowano premię ×10 do łupów i złota na 10 minut."}
 return "Nieprawidłowy kod.";
}
const weapons={
 bow:{name:"Łuk zmierzchu",short:"Łuk",icon:"🏹",damage:18,rate:2.2,speed:540,color:"#c4dcac",desc:"Szybkie, precyzyjne strzały do najbliższego wroga."},
 staff:{name:"Kostur zorzy",short:"Kostur",icon:"✦",damage:28,rate:1.45,speed:430,color:"#b9a2ff",desc:"Pocisk magiczny z niewielkim wybuchem po trafieniu."},
 twin:{name:"Ostrza wichru",short:"Ostrza",icon:"⚔",damage:11,rate:3.3,speed:620,color:"#9beaff",desc:"Dwa lekkie ostrza o szerokim kącie rozrzutu."}
};
if(!weapons[weaponId])weaponId="bow";
const biomes=[
 {name:"SZEPCZĄCE GROBLE",ground:"#233b2d",dark:"#142619",light:"#456345",stone:"#52695d",glow:"#9addb7",fog:"#183f2c"},
 {name:"SREBRNE RUINY",ground:"#283442",dark:"#18232d",light:"#40546a",stone:"#68778c",glow:"#a6dcff",fog:"#284052"},
 {name:"DOLINA POPIOŁU",ground:"#43312e",dark:"#2b2023",light:"#66513d",stone:"#827061",glow:"#f8ad74",fog:"#64302c"},
 {name:"KRYSZTAŁOWA OTCHŁAŃ",ground:"#39314b",dark:"#201c36",light:"#615284",stone:"#8073a3",glow:"#c0aeff",fog:"#3c2b64"},
 {name:"KNIEJA WIDM",ground:"#183d3b",dark:"#14292b",light:"#32645c",stone:"#42766c",glow:"#91dfd0",fog:"#23534b"},
 {name:"CYTADELA NOCY",ground:"#3b2533",dark:"#241624",light:"#67405a",stone:"#79516b",glow:"#ff9fb7",fog:"#54283f"}
];
let W=1000,H=680,state="menu",run=null,terrain=[],obstacles=[],keys=new Set(),joystick={x:0,y:0},stickPointer=null,
 particles=[],floating=[],bullets=[],enemyShots=[],enemies=[],drops=[],lastTime=0,clock=0,toastTimer=0,menuReturn="menu";
const mouseMove={active:false,x:0,y:0};
let gearTint={}, gearQuality={};let terrainDirty=true;const terrainCache=document.createElement("canvas");
let previewPlayer={x:500,y:350,a:-1.1,r:16,hit:0};
function activeMods(){return Object.keys(defaultMods).some(k=>mods[k]!==defaultMods[k])}
function getWeapon(){return weapons[weaponId]}
function updateSidebar(){
 $("bank").textContent=profile.souls;$("goldBank").textContent=profile.gold;$("record").textContent=profile.record;
 const w=getWeapon(),s=heroStats(),locked=!canManage();$("openStoneForge").disabled=locked;$("openStoneForge").textContent="Kuźnia";equippedLights=Object.values(relicSets).map(set=>({color:set.color,n:setCount(set)})).filter(s=>s.n);gearTint=Object.fromEntries(Object.keys(slots).map(k=>{let i=equipped(k);return [k,relic(i)?.color||(i?.rarity>0?rarities[i.rarity].color:null)]}));gearQuality=Object.fromEntries(Object.keys(slots).map(k=>[k,equipped(k)?.rarity||0]));let pc=$("portrait").getContext("2d");pc.clearRect(0,0,100,100);drawHunter(pc,{x:50,y:72,a:0.6},1.25);$("damageStat").textContent=s.damage.toFixed(1);
 $("hpStat").textContent=s.hp;$("speedStat").textContent=s.rate.toFixed(2);$("weaponName").textContent=w.name;
 $("heroLevel").textContent="Poziom "+profile.heroLevel+" · "+profile.points+" pkt rozwoju";
 $("heroXpText").textContent=profile.heroXP+" / "+heroXPNeeded(profile.heroLevel)+" XP";
 $("heroXpBar").style.width=clamp(profile.heroXP/heroXPNeeded(profile.heroLevel)*100,0,100)+"%";
 const eq=equipped("weapon");$("weaponDesc").textContent=(eq?rarityName(eq)+" · poz. "+eq.level+" — ":"")+w.desc;$("weaponName").style.color=eq?rarities[eq.rarity].color:"";
 $("equipPreview").innerHTML=Object.keys(slots).map(k=>{let i=equipped(k);return '<button class="gear-mini'+itemFrame(i)+'" data-quick="'+k+'" title="'+slots[k].name+(i?' · '+i.name:'')+'" style="--rare:'+(i?rarities[i.rarity].color:'#60716c')+'" '+(locked?'disabled':'')+'>'+gearArt(i,k)+'<small>'+slots[k].name+'</small></button>'}).join("");
 $("equipPreview").querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>inventory(b.dataset.quick,false));
 $("openInventory").disabled=locked;$("openCharacter").disabled=locked;$("openCampaign").disabled=locked;
 $("stageProgress").textContent=profile.cleared.length+" / "+stages.length+" plansz";
 $("upgrades").innerHTML=[["damage","Hart strzały","+10% obrażeń"],["life","Witalność","+12 maks. życia"]].map(([id,n,d])=>{let cost=20+profile[id]*15;return '<button class="upgrade" data-up="'+id+'" '+(profile.souls<cost||locked?"disabled":"")+'><span><b>'+n+'</b><small>'+d+' · poz. '+profile[id]+'</small></span><span class="price">◆ '+cost+'</span></button>'}).join("");
 $("upgrades").querySelectorAll("button").forEach(b=>b.onclick=()=>{let id=b.dataset.up,cost=20+profile[id]*15;if(canManage()&&profile.souls>=cost){profile.souls-=cost;profile[id]++;persistRPG();updateSidebar();if(state==="character")character()}});
 let names=[];if(mods.god)names.push("Nieśmiertelność");if(mods.rich)names.push("Skarbiec ×5");if(mods.horde)names.push("Horda");if(mods.boss)names.push("Podwójne bossy");if(mods.damage!==1)names.push("Atak ×"+mods.damage);if(mods.speed!==1)names.push("Ruch ×"+mods.speed);if(mods.startWave!==1)names.push("Start: fala "+mods.startWave);if(mods.projectileLab)names.push("Test pocisków");
 $("modSummary").textContent=names.length?names.join(" · ")+(mods.startWave!==1?" · TEST BEZ ZAPISU":" · NAGRODY WŁĄCZONE"):"Żaden mod nie jest aktywny.";
 $("modeStatus").textContent=run?(run.testOnly?"● TEST · BEZ ZAPISU":run.modded?"● MODY · ZAPIS WŁĄCZONY":"● TRYB STANDARDOWY"):(mods.startWave!==1?"● TEST · BEZ ZAPISU":activeMods()?"● MODY · ZAPIS WŁĄCZONY":"● TRYB STANDARDOWY");$("modeStatus").classList.toggle("modded",run?run.modded:activeMods());$("modsCard").hidden=!modsUnlocked;$("openMods").disabled=locked||!modsUnlocked;$("openSaveTools").disabled=locked;
}
function randSeed(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function resize(){
 let rect=frame.getBoundingClientRect(),oldW=W,oldH=H;W=rect.width<620?580:1000;H=Math.round(W*rect.height/Math.max(1,rect.width));
 const density=Math.max(1,Math.min(2,(window.devicePixelRatio||1)*rect.width/W,Math.sqrt(2100000/(W*H))));
 canvas.width=Math.round(W*density);canvas.height=Math.round(H*density);
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 if(run){mouseMove.active=false;for(const o of [run.p,...(run.hazards||[]),...enemies,...bullets,...enemyShots,...drops,...particles,...floating]){o.x*=W/oldW;o.y*=H/oldH}}
 previewPlayer.x=W*.5;previewPlayer.y=H*.65;makeTerrain();
}
function makeTerrain(){
 terrainDirty=true;const stageIndex=run?.stage??selectedStage,biome=stageBiome(stageIndex);const rng=randSeed(4729+stageIndex*1337);terrain=[];obstacles=[];
 for(let i=0;i<650;i++)terrain.push({x:rng()*W,y:rng()*H,s:2+rng()*8,a:rng()*tau,k:rng(),q:rng()});
 const layouts=[[[.18,.32],[.80,.30],[.24,.74],[.78,.74]],[[.24,.25],[.76,.25],[.24,.76],[.76,.76],[.50,.43]],[[.16,.52],[.84,.52],[.38,.29],[.65,.77]],[[.28,.35],[.72,.35],[.50,.76]],[[.19,.25],[.81,.80],[.76,.29],[.23,.66]],[[.19,.38],[.81,.38],[.19,.67],[.81,.67],[.50,.23]]];let positions=layouts[biome%layouts.length];
 if(stageIndex>=6){
  const count=3+stageIndex%4,pts=[],r=randSeed(83177+stageIndex*673);
  for(let k=0;k<110&&pts.length<count;k++){
   let x=.14+r()*.72,y=.19+r()*.63;
   if(Math.hypot(x-.50,(y-.57)*.8)<.15||pts.some(p=>Math.hypot((p[0]-x),.75*(p[1]-y))<.17))continue;
   pts.push([x,y])
  }
  if(pts.length>=3)positions=pts;
 }
 for(let i=0;i<positions.length;i++){let [x,y]=positions[i];obstacles.push({x:W*x,y:H*y,r:24+(i%2)*6,kind:i%2})}
}
const hold=()=>state!=="playing";
function panel(html,wide=false){mouseMove.active=false;closeRunePreview();overlay.classList.remove("inactive");overlay.classList.toggle("rpg-overlay",wide);screen.classList.toggle("wide-screen",wide);screen.innerHTML=html;overlay.scrollTop=0;$("touch").hidden=true;let r=frame.getBoundingClientRect();if((state==="menu"||wide||state==="mods")&&(r.top<0||r.top>160))frame.scrollIntoView?.({block:"start"});}
function hidePanel(){overlay.classList.add("inactive");overlay.classList.remove("rpg-overlay");screen.classList.remove("wide-screen");screen.innerHTML="";if(run&&state==="playing")$("touch").hidden=false}
function buttonBind(id,fn){$(id)?.addEventListener("click",fn)}
function menu(){
 run=null;state="menu";syncWeapon();selectedStage=highestUnlocked();$("toast").hidden=true;toastTimer=0;enemies=[];bullets=[];enemyShots=[];particles=[];drops=[];floating=[];keys.clear();joystick.x=joystick.y=0;
 $("hud").hidden=true;$("touch").hidden=true;$("abilityHud")?.remove();makeTerrain();updateSidebar();
 panel('<div class="menu-eyebrow">KAMPANIA RPG</div><div class="menu-logo">ŁOWCA<em>CIEMNOŚCI</em></div><p class="menu-copy">Wyrusz szlakiem 200 plansz, pokonaj strażników i wykuj własną legendę.</p><div class="camp-stage" style="--stage:'+stages[selectedStage].color+'"><span>'+stages[selectedStage].icon+'</span><div><b>Plansza '+(selectedStage+1)+' · '+stages[selectedStage].name+'</b><small>20 fal · 2 bossowie · losowy łup</small></div></div><div class="menu-actions camp-menu"><button class="btn secondary" id="menuProfiles">Profile bohaterów</button><button class="btn adventure-btn" id="startGame">Rozpocznij przygodę</button>'+(profile.suspendedRun?'<button class="btn secondary" id="continueRun">Wznów wyprawę · plansza '+(profile.suspendedRun.stage+1)+' / fala '+profile.suspendedRun.wave+'</button>':'')+'<div class="menu-row"><button class="btn secondary" id="menuInventory">Ekwipunek</button><button class="btn secondary" id="menuForge">Kuźnia</button></div><div class="menu-row"><button class="btn secondary" id="campArms">Księga uzbrojenia</button><button class="btn secondary" id="campBeasts">Bestiariusz</button></div><div class="menu-row"><button class="btn secondary" id="menuCharacter">Postać</button><button class="btn secondary" id="menuSave">Zapis gry</button></div>'+(modsUnlocked?'<button class="btn sub" id="menuMods">Mody</button>':'')+'</div><p class="menu-meta">Poziom postaci: <b>'+profile.heroLevel+'</b> · '+(mods.startWave!==1?'Test bossa · bez zapisu':activeMods()?'Mody · zapis włączony':'Tryb standardowy')+'</p>');
 buttonBind("campArms",()=>gearCatalogue(weaponId,true));buttonBind("campBeasts",showBestiary);
 $("menuProfiles").textContent="Profile · "+activeHero().name;buttonBind("menuProfiles",openProfiles);buttonBind("continueRun",resumeCheckpoint);buttonBind("menuSave",openSaveTools);buttonBind("startGame",campaign);buttonBind("menuInventory",()=>inventory("all",false));buttonBind("menuForge",()=>inventory("all",true));buttonBind("menuCharacter",character);buttonBind("menuMods",openMods);
}
function help(){
 if(state==="playing")pause();
 const dialog=$("helpDialog");if(dialog.open)return;
 $("codeInput").value="";$("codeResult").textContent="";updateBoostStatus();dialog.showModal();
}
function openMods(){
 if(!modsUnlocked||!canManage())return;
 enterRPGState("mods");
 let rows=[["god","Nieśmiertelność","Brak obrażeń od przeciwników"],["rich","Skarbiec ×5","Pięciokrotnie więcej złota na arenie"],["horde","Horda","Dwukrotnie więcej wrogów"],["boss","Podwójne bossy","Dwóch strażników zamiast jednego"],["projectileLab","Test pocisków","4 strzały, naprowadzanie, przebicie i odbicia"]];
 panel('<h2 class="dialogtitle">Laboratorium modów</h2><p class="dialogcopy">Pełne wyprawy (start od fali 1) zapisują złoto, XP, łupy i odblokowania, również z modami. Skrócony test bossa nie przyznaje nagród. Rekord standardowy pozostaje oddzielny.</p><div class="panelbox"><div class="modlist">'+rows.map(([k,n,d])=>'<label class="modrow"><span><b>'+n+'</b><small>'+d+'</small></span><input type="checkbox" id="mod-'+k+'" '+(mods[k]?'checked':'')+'></label>').join("")+['damage','speed'].map((k,i)=>'<label class="modrow"><span><b>'+(i?'Szybkość łowcy':'Siła ataku')+'</b><small id="value-'+k+'">×'+mods[k]+'</small></span><input type="range" min="1" max="'+(i?3:8)+'" step="0.5" id="mod-'+k+'" value="'+mods[k]+'"></label>').join("")+'<label class="modrow"><span><b>Fala startowa</b><small>1 = pełna wyprawa z nagrodami; 10/20 = test bez zapisu</small></span><select id="mod-startWave"><option value="1" '+(mods.startWave===1?'selected':'')+'>1 · Pełna wyprawa</option><option value="10" '+(mods.startWave===10?'selected':'')+'>10 · Test małego bossa</option><option value="20" '+(mods.startWave===20?'selected':'')+'>20 · Test dużego bossa</option></select></label></div><div class="modfooter"><button class="btn sub" id="resetMods">Wyzeruj</button><button class="btn" id="saveMods">Zapisz i wróć</button></div></div>');
 for(let k of ["damage","speed"]){$("mod-"+k).oninput=e=>$("value-"+k).textContent="×"+e.target.value}
 buttonBind("resetMods",()=>{mods={...defaultMods};openMods();updateSidebar()});
 buttonBind("saveMods",()=>{for(let k of Object.keys(defaultMods))mods[k]=typeof defaultMods[k]==="boolean"?$("mod-"+k).checked:Number($("mod-"+k).value);menu()});
}
function startRun(confirmed=false){
 if(!isStageAvailable(selectedStage))return campaign();
 if(mods.startWave===1&&profile.suspendedRun&&confirmed!==true){
  panel('<h2 class="dialogtitle">Zapamiętana wyprawa</h2><p class="dialogcopy">Rozpoczęcie nowej wyprawy zastąpi zapis fali '+profile.suspendedRun.wave+' z planszy '+(profile.suspendedRun.stage+1)+'. Możesz wznowić poprzednią.</p><div class="rpg-actions"><button class="btn sub" id="cancelStart">Anuluj</button><button class="btn secondary" id="continueSaved">Wznów zapisaną</button><button class="btn" id="newStart">Nowa wyprawa</button></div>',true);
  buttonBind("cancelStart",()=>campaign(true));buttonBind("continueSaved",resumeCheckpoint);buttonBind("newStart",()=>startRun(true));return;
 }
 if(mods.startWave===1)profile.suspendedRun=null;
 syncWeapon();const weapon=getWeapon(),base=heroStats();let max=base.hp,stage=selectedStage;
 run={wave:[1,MINI_WAVE,FINAL_WAVE].includes(mods.startWave)?mods.startWave:1,stage,biome:stageBiome(stage),weapon:{...weapon},modded:activeMods(),testOnly:mods.startWave!==1,mods:{...mods},score:0,coins:0,bonusGold:0,kills:0,level:1,xp:0,nextXp:18,t:0,between:0,spawnTimer:0,pending:[],skillCounts:{},choice:null,permXP:0,clearedWaves:0,victory:false,settled:false,finalBossKills:0,finalBossExpected:0,salvos:[],luck:base.luck,goldMult:base.gold,loot:[],stoneLoot:[],newLevels:0,p:{x:W*.50,y:H*.57,a:-Math.PI/2,r:15,hp:max,max,speed:base.move*mods.speed,damage:base.damage*mods.damage,rate:base.rate,shotCd:0,inv:0,dash:0,dashCD:0,pulseCD:0,pulseDamage:(42+base.damage*.65)*(1+base.nova),extra:mods.projectileLab?(weaponId==="twin"?2:3):0,pierce:mods.projectileLab?2:0,homing:mods.projectileLab?1:0,bounces:mods.projectileLab?2:0,fired:0,slow:base.frost,crit:base.crit,regen:base.regen,armor:base.armor,burn:base.burn,hit:0}};
 for(const key of ["extra","pierce","homing","bounces"])run.p[key]+=base[key];
 run.runeBase=snapshotRuneBase(run.p);state="playing";particles=[];floating=[];bullets=[];enemyShots=[];enemies=[];drops=[];keys.clear();joystick.x=joystick.y=0;makeTerrain();spawnWave();saveWaveCheckpoint();hidePanel();$("hud").hidden=false;$("touch").hidden=false;updateSidebar();
 setupAbilityHud();
}
function toast(text){$("toast").textContent=text;$("toast").hidden=false;toastTimer=2.3}
function spawnWave(){
 if(!run||run.settled||state!=="playing")return;run.wave=clamp(Math.floor(run.wave)||1,1,FINAL_WAVE);let w=run.wave,boss=w===MINI_WAVE||w===FINAL_WAVE;
 const difficulty=stageDifficulty(run.stage);let count=boss?(w===10?5:7)+difficulty.escort:Math.min(7+Math.floor(w*.52)+difficulty.extraEnemies,32);
 if(run.mods.horde)count*=2;
 run.hazards=[];run.crystalWalls=[];
 let candidates=w<2?["stalker","stalker","wisp"]:w<4?["stalker","spitter","wisp","stalker"]:["stalker","spitter","brute","wisp","spitter"];
 run.pending=Array.from({length:count},()=>pick(candidates));if(w>=2)run.pending[0]="spitter";if(w>=4)run.pending[1]="brute";const pool=regionalPool(run.stage);if(pool){for(let i=0;i<run.pending.length;i++)if(i<3||Math.random()<.65)run.pending[i]=pool[i<3?i:Math.floor(Math.random()*pool.length)]}
 if(boss){let bossCount=run.mods.boss?2:1;if(w===FINAL_WAVE){run.finalBossExpected=bossCount;run.finalBossKills=0}run.pending.unshift(...Array(bossCount).fill(w===MINI_WAVE?"mini":"boss"));}
 run.spawnTimer=.18;run.spawnIndex=0;run.between=0;
 toast(boss?(w===10?"⚠ MAŁY BOSS: "+stages[run.stage].mini:"⚠ DUŻY BOSS: "+stages[run.stage].boss):"FALA "+w+" / 20");
}
const SPAWN_WARNING=1.5;
const enemyConfigs={...regionalConfigs,
 stalker:{r:16,hp:43,speed:94,damage:12,col:"#a8bb76"},
 spitter:{r:17,hp:50,speed:72,damage:15,col:"#bc87d9"},
 brute:{r:23,hp:115,speed:59,damage:23,col:"#d49365"},
 wisp:{r:13,hp:37,speed:132,damage:12,col:"#72d9df"},
 mini:{r:31,hp:340,speed:76,damage:21,col:"#e7b16e"},
 boss:{r:45,hp:955,speed:58,damage:30,col:"#e27f8e"}};
function findSpawnPoint(c,index){
 const p=run.p,margin=c.r+22,top=Math.max(c.r+47,c.r>=45?112:0),bottom=H-c.r-25;
 const minDist=c.r>=31?132:70,mode=index%5;
 const valid=(x,y)=>x>=margin&&x<=W-margin&&y>=top&&y<=bottom&&distance({x,y},p)>=minDist&&
 !worldObstacles().some(o=>Math.hypot(x-o.x,y-o.y)<o.r+c.r+12)&&
 !enemies.some(e=>e.hp>0&&Math.hypot(x-e.x,y-e.y)<e.r+c.r+12);
 for(let attempt=0;attempt<48;attempt++){
  let x,y;
  if(mode===0||mode===3){ // Interior, including the middle of the arena.
   x=random(W*.26,W*.74);y=random(H*.26,H*.74);
  }else if(mode===1||mode===4){ // Flank the player without materialising on top of them.
   const a=random(0,tau),r=random(minDist+8,minDist+105);x=p.x+Math.cos(a)*r;y=p.y+Math.sin(a)*r;
  }else{ // Full arena, not just the edges.
   x=random(margin,W-margin);y=random(top,bottom);
  }
  if(valid(x,y))return {x,y};
 }
 // In crowded arenas, search the whole playfield rather than place inside a wall.
 let points=[];for(let y=top;y<=bottom;y+=25)for(let x=margin;x<=W-margin;x+=25)if(valid(x,y))points.push({x,y});
 if(points.length)return pick(points);
 return null; // Retry next tick if there truly is no free position.
}
function spawnEnemy(type){
 const c=enemyConfigs[type],index=run.spawnIndex||0,point=findSpawnPoint(c,index);
 if(!point)return false;
 run.spawnIndex=index+1;
 const difficulty=stageDifficulty(run.stage),scale=difficulty.hp*(1+(run.wave-1)*.085),hp=c.hp*scale;
 enemies.push({...c,type,...point,hp,max:hp,damage:c.damage*difficulty.damage*(1+(run.wave-1)*.013),speed:c.speed*(1+Math.min(.62,(run.wave-1)*.019+difficulty.speed)),attackFactor:difficulty.attack,a:0,hit:0,cd:random(.6,1.35),slow:0,t:random(0,tau),windup:0,charge:0,flank:Math.random()<.5?-1:1,spawn:SPAWN_WARNING,burn:0,burnTick:0});
 return true;
}
function lineBlocked(a,b){let dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;return worldObstacles().some(o=>{let t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/len,0,1);return Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y)<o.r+2})}
function nearest(){let best=null,dd=Infinity;for(let e of enemies){if(e.hp<=0||e.spawn>0||lineBlocked(run.p,e))continue;let d=distance(run.p,e);if(d<dd){best=e;dd=d}}return best}
function shoot(target){return shootSalvo(target)}
function fireEnemy(e,a,speed=205,r=6,curve=null){
 if(enemyShots.length>=360)return;
 enemyShots.push({x:e.x+Math.cos(a)*(e.r+2),y:e.y+Math.sin(a)*(e.r+2),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r,life:4,damage:e.damage,color:curve?"#ff8b38":e.type==="boss"?"#ef718a":"#dba3f5",...(curve||{})});
}
function fireCurved(e,target,side=1,speed=245){
 // Lock the destination when the cast starts. Turn at a fixed rate only for
 // the planned arc; movement of the hero never alters this trajectory.
 const a=Math.atan2(target.y-e.y,target.x-e.x),travel=clamp(distance(e,target)/speed,.35,1.85),offset=.34*side;
 fireEnemy(e,a+offset,speed,8,{fire:true,turn:-2*offset/travel,turnLeft:travel});
}
function stepEnemyShot(b,dt){
 if(b.life<=0)return;
 if(b.bat&&b.owner?.hp>0){const angle=Math.atan2(b.vy,b.vx),want=Math.atan2(run.p.y-b.y,run.p.x-b.x),diff=Math.atan2(Math.sin(want-angle),Math.cos(want-angle)),a=angle+clamp(diff,-2.5*dt,2.5*dt),speed=Math.hypot(b.vx,b.vy);b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed}
 if(b.turnLeft>0){const t=Math.min(dt,b.turnLeft),a=Math.atan2(b.vy,b.vx)+b.turn*t,s=Math.hypot(b.vx,b.vy);b.vx=Math.cos(a)*s;b.vy=Math.sin(a)*s;b.turnLeft-=t}
 const x=b.x,y=b.y,nx=x+b.vx*dt,ny=y+b.vy*dt;
 b.life-=dt;if(b.life<=0)return;
 let wall=Infinity;for(const o of worldObstacles())wall=Math.min(wall,segmentCircleTime(x,y,nx,ny,o.x,o.y,o.r+b.r*.55));
 const p=run.p,hit=segmentCircleTime(x,y,nx,ny,p.x,p.y,p.r+b.r);
 if(Number.isFinite(hit)&&hit<wall){if(b.bat)stealHealth(b.owner,b.damage);else hurt(b.damage);b.life=0;return}
 if(Number.isFinite(wall)||nx<0||nx>W||ny<0||ny>H){b.life=0;return}
 b.x=nx;b.y=ny;
 if(b.split!=null){b.split-=dt;if(b.split<=0){b.life=0;const a=Math.atan2(b.vy,b.vx);for(let j=-1;j<=1;j++)fireEnemy({x:b.x,y:b.y,r:0,damage:b.damage*.65},a+j*.45,240,6,{fire:true});}}

}
function enemyAttack(e,p,dt){
 const regional=regionalAttack(e,p,dt);if(regional!==undefined)return regional;
 e.cd-=dt;
 if(e.charge>0){e.charge=Math.max(0,e.charge-dt);return {angle:e.chargeAngle,mult:2.9}}
 if(e.windup>0){
  e.windup=Math.max(0,e.windup-dt);
  if(e.windup===0){
   const target=e.attackTarget,angle=Math.atan2(target.y-e.y,target.x-e.x);
   if(e.type==="brute"){e.charge=.44;e.chargeAngle=angle;e.cd=2.6*(e.attackFactor||1);return {angle,mult:2.9}}
   if(e.type==="spitter"){fireCurved(e,target,e.flank);if(run.wave>=6)fireCurved(e,target,-e.flank,230);e.cd=1.65*(e.attackFactor||1)}
   if(e.type==="mini"){fireCurved(e,target,-1,240);fireCurved(e,target,1,240);fireEnemy(e,angle,270,7);e.cd=1.95*(e.attackFactor||1)}
   if(e.type==="boss"){const enraged=e.hp<e.max*.5,n=enraged?16:11;for(let k=0;k<n;k++)fireEnemy(e,angle+k*tau/n,190+(enraged?45:0),8);fireCurved(e,target,-1,270);fireCurved(e,target,1,270);e.cd=(enraged?1.55:2.35)*(e.attackFactor||1)}
   burst(e.x,e.y,e.type==="brute"?e.col:"#ffab54",8,80);
  }
  return {angle:e.a,mult:0};
 }
 const d=distance(e,p),range=e.type==="brute"?220:e.type==="spitter"?465:e.type==="mini"?550:e.type==="boss"?750:0;
 if(range&&e.cd<=0&&d<range&&(e.type==="brute"||!lineBlocked(e,p)||e.type==="boss")){
  e.attackTarget={x:p.x,y:p.y};e.windup=e.type==="brute"?.65:e.type==="boss"?.58:.42;return {angle:e.a,mult:0}
 }
 return null;
}
function enemyMotion(e,p,m){
 let d=distance(e,p),a=Math.atan2(p.y-e.y,p.x-e.x),mult=1;
 if(e.type==="spitter"){
  const radial=d>225?1:d<145?-.9:.10;
  a+=Math.atan2(e.flank*.68,radial);mult=d>225?1:.8;
 }else if(e.type==="wisp"){
  a+=Math.sin(e.t*3.2)*.34+e.flank*(d>65?.45:0);mult=1.08;
 }else if(e.type==="stalker"){
  const lead=Math.min(75,d*.22);a=Math.atan2(p.y+m.y*lead-e.y,p.x+m.x*lead-e.x);a+=e.flank*(d>90?.34:0);
 }else if(e.type==="boss"||e.type==="mini"){mult=d>105?1:.38;a+=e.flank*(d>100?.18:0)}
 return {angle:a,mult};
}
function strike(e,dmg,crit=false,dot=false,magic=weaponId==="staff"){
 if(e.hp<=0||e.spawn>0)return;dmg=regionalDamage(e,dmg,dot,magic);e.hp-=dmg;e.hit=.12;if(!dot){if(run.p.slow)e.slow=Math.max(e.slow,run.p.slow);if(run.p.burn){e.burn=3;}}
 floating.push({x:e.x,y:e.y-e.r*1.65,life:.65,text:Math.round(dmg),color:dot?"#ffac72":crit?"#ffe09a":"#ece8d1"});
 if(!dot)burst(e.x,e.y,e.col,5,85);
 if(e.hp<=0){if(revivePhoenix(e))return;discoverBeast(e);if(splitSkeleton(e))return}
 if(e.hp<=0){const reward=e.rewardFactor??1;if(reward<=0){burst(e.x,e.y,e.col,8,90);return}let large=e.type==="boss",mini=e.type==="mini";if(large&&run.wave===FINAL_WAVE)run.finalBossKills++;run.kills++;run.score+=(large?900:mini?450:60)*reward;let coins=(large?125:mini?65:7)*reward;const scaling=stageDifficulty(run.stage);const baseGold=Math.round(coins*scaling.gold*run.goldMult*(run.mods.rich?5:1)),extraGold=baseGold*(lootMultiplier()-1);run.coins+=baseGold+extraGold;run.bonusGold=(run.bonusGold||0)+extraGold;run.permXP+=Math.round((large?95:mini?45:5)*scaling.xp*reward);drops.push({x:e.x,y:e.y,amount:(large?65:mini?32:e.type==="brute"?11:6)*reward,t:0});burst(e.x,e.y,e.col,large||mini?36:14,150);if(large||mini){let text=(large?stages[run.stage].boss:stages[run.stage].mini).toUpperCase()+" POKONANY!";if(!run.testOnly){const mult=lootMultiplier();for(let i=0;i<mult;i++)run.stoneLoot.push(rollBossStone(e.type,run.stage,run.luck,mult));text+=" · ◆ "+mult+" kamieni"}toast(text)}}
}
function hurt(d){const p=run.p;if(p.inv>0||p.dash>0||run.mods.god)return 0;const before=p.hp;p.hp=Math.max(0,p.hp-d*(1-p.armor));p.inv=.65;p.hit=.2;burst(p.x,p.y,"#ff6a66",12,140);if(p.hp<=0)endRun();return before-p.hp}
function movement(){
 const p=run.p;if(p.stun>0)return {x:0,y:0,moving:false};
 let x=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0)+joystick.x,y=(keys.has("s")||keys.has("arrowdown")?1:0)-(keys.has("w")||keys.has("arrowup")?1:0)+joystick.y;
 let m=Math.hypot(x,y),target=false;if(m<=.08&&mouseMove.active){const tx=clamp(mouseMove.x,p.r+18,W-p.r-18),ty=clamp(mouseMove.y,p.r+35,H-p.r-20);x=tx-p.x;y=ty-p.y;m=Math.hypot(x,y);if(m<=5)return {x:0,y:0,moving:false};target=true}
 const sign=p.confuse>0?-1:1;
 return m>.08?{x:sign*x/Math.max(1,m),y:sign*y/Math.max(1,m),moving:true,limit:target?m:Infinity}:{x:0,y:0,moving:false}
}
function dash(){if(state!=="playing"||run.p.dashCD>0||run.p.stun>0)return;let p=run.p,m=movement();if(!m.moving)m={x:Math.cos(p.a),y:Math.sin(p.a)};p.dash=.20;p.dashCD=3.0;p.dx=m.x;p.dy=m.y;p.inv=.35;burst(p.x,p.y,"#b7ffe0",15,160)}
function pulse(){if(state!=="playing"||run.p.pulseCD>0||run.p.stun>0)return;let p=run.p;p.pulseCD=9;particles.push({x:p.x,y:p.y,vx:0,vy:0,life:.55,max:.55,r:0,col:"#c6f5d6",ring:true});for(let e of enemies){if(e.spawn>0||e.hp<=0)continue;let d=distance(p,e);if(d<180){strike(e,p.pulseDamage,false,false,true);let a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*40;e.y+=Math.sin(a)*40}}enemyShots=enemyShots.filter(e=>distance(p,e)>180);burst(p.x,p.y,"#9ef7d0",24,180)}
function collide(o){
 o.x=clamp(o.x,o.r+18,W-o.r-18);o.y=clamp(o.y,o.type==="boss"?Math.max(112,o.r+35):o.r+35,H-o.r-20);
 for(let b of worldObstacles()){let dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy),min=b.r+o.r;if(d<min){if(d<.001){dx=1;dy=0;d=1}o.x=b.x+dx/d*min;o.y=b.y+dy/d*min}}
}
function burst(x,y,col,num,speed){for(let i=0;i<num;i++){if(particles.length>500)break;let a=random(0,tau),s=random(8,speed),life=random(.16,.55);particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life,max:life,r:random(1.2,3.8),col})}}
const runeTiers=[
 {id:"legendary",name:"Legendarna",weight:5},
 {id:"rare",name:"Rzadka",weight:20},
 {id:"common",name:"Zwykła",weight:75}
];
const skills=[
 {id:"fury",tier:"rare",icon:"✷",name:"Gniew kniei",desc:"+4% bazowych obrażeń"},
 {id:"swift",tier:"rare",icon:"»",name:"Szybki lot",desc:"+3% bazowej szybkostrzelności"},
 {id:"echo",tier:"legendary",icon:"♆",name:"Echo ostrza",desc:"+1 pocisk przy każdym ataku"},
 {id:"heart",tier:"common",icon:"♥",name:"Serce dębu",desc:"+4% bazowego maks. życia i 20 pkt leczenia"},
 {id:"frost",tier:"common",icon:"❄",name:"Szron",desc:"+0,7 s spowolnienia trafionych wrogów"},
 {id:"pierce",tier:"common",icon:"➶",name:"Przebicie",desc:"+1 przebity wróg na pocisk"},
 {id:"homing",tier:"legendary",icon:"⦿",name:"Naprowadzanie",desc:"Pociski skręcają ku celom i szukają kolejnego po przebiciu"},
 {id:"bounce",tier:"legendary",icon:"⤴",name:"Odbijanie od ścian",desc:"+1 odbicie od ścian na pocisk"},
 {id:"nova",tier:"common",icon:"✧",name:"Rozbłysk",desc:"+22,5% bazowej siły Rozbłysku"},
 {id:"wind",tier:"rare",icon:"≋",name:"Krok wiatru",desc:"+3% bazowej szybkości poruszania"},
 {id:"crit",tier:"common",icon:"◇",name:"Oko wilka",desc:"+2 pkt proc. szansy na podwójne obrażenia"},
 {id:"regen",tier:"common",icon:"✚",name:"Lecząca mgła",desc:"+2 HP/s za każdą runę. Piąta dodaje też 1% maks. HP/s."}
];
const runeBaseFields=["damage","rate","speed","max","slow","crit","regen","pulseDamage","extra","pierce","homing","bounces"];
function snapshotRuneBase(p){return Object.fromEntries(runeBaseFields.map(k=>[k,p[k]]))}
function runeCount(counts,id){return Math.max(0,Math.floor(counts[id]||0))}
function runeLimit(id){return id==="regen"?5:4}
function rollRuneChoices(counts,rng=Math.random){
 const pool=skills.filter(s=>runeCount(counts,s.id)<runeLimit(s.id)),choices=[];
 while(pool.length&&choices.length<3){
  const tiers=runeTiers.filter(t=>pool.some(s=>s.tier===t.id));
  let roll=rng()*tiers.reduce((sum,t)=>sum+t.weight,0),tier=tiers[tiers.length-1];
  for(const t of tiers){roll-=t.weight;if(roll<0){tier=t;break}}
  const candidates=pool.filter(s=>s.tier===tier.id),chosen=candidates[Math.floor(rng()*candidates.length)];
  choices.push(chosen);pool.splice(pool.indexOf(chosen),1);
 }
 return choices;
}
function runeStats(base,counts){
 const n=id=>runeCount(counts,id);
 const max=Math.round(base.max*(1+.04*n("heart"))),mist=Math.min(5,n("regen"));
 return {damage:base.damage*(1+.04*n("fury")),rate:base.rate*(1+.03*n("swift")),speed:base.speed*(1+.03*n("wind")),
 max,slow:Math.max(base.slow,Math.min(3,base.slow+.7*n("frost"))),
 crit:Math.min(.85,base.crit+.02*n("crit")),regen:base.regen+2*mist+(mist===5?max*.01:0),pulseDamage:base.pulseDamage*(1+.225*n("nova")),
 extra:base.extra+n("echo"),pierce:base.pierce+n("pierce"),homing:Math.min(4,base.homing+n("homing")),bounces:base.bounces+n("bounce")};
}
function applyRuneStats(target,heal=0){
 Object.assign(target.p,runeStats(target.runeBase,target.skillCounts));
 target.p.hp=Math.min(target.p.max,target.p.hp+heal);
}
// Migrate a 0.9 checkpoint without deleting earned runes or permanent gear.
function legacyRuneBase(target,gear){
 const p=target.p,n=id=>runeCount(target.skillCounts,id),b=snapshotRuneBase(p);
 b.damage/=1.25**n("fury");b.rate/=1.23**n("swift");b.speed/=1.15**n("wind");
 b.max=Math.max(1,b.max-25*n("heart"));b.pulseDamage/=1.45**n("nova");
 if(n("frost"))b.slow=p.slow>=3?gear.frost:Math.max(0,p.slow-1.4*n("frost"));
 if(n("crit"))b.crit=p.crit>=.85?gear.crit:Math.max(0,p.crit-.15*n("crit"));
 b.regen=Math.max(0,b.regen-n("regen"));b.extra=Math.max(0,b.extra-n("echo"));b.pierce=Math.max(0,b.pierce-n("pierce"));
 b.homing=n("homing")&&p.homing>=4?(target.mods.projectileLab?1:0):Math.max(0,b.homing-n("homing"));
 b.bounces=Math.max(0,b.bounces-n("bounce"));return b;
}
function chooseSkill(){
 state="level";keys.clear();joystick.x=joystick.y=0;
 if(!run.choice)run.choice=rollRuneChoices(run.skillCounts);
 if(!run.choice.length){run.choice=null;state="playing";hidePanel();return}
 panel('<div class="menu-eyebrow">AWANS · POZIOM '+run.level+'</div><h2 class="dialogtitle">Wybierz runę</h2><p class="dialogcopy">Bonus działa automatycznie do końca wyprawy.</p><div class="choices">'+run.choice.map((s,i)=>'<button class="skill rune-'+s.tier+'" data-skill="'+i+'"><span class="skill-icon">'+s.icon+'</span><b>'+s.name+'</b><small>'+s.desc+'</small><span class="tag">'+runeTiers.find(t=>t.id===s.tier).name+' · '+((run.skillCounts[s.id]||0)+1)+'/'+runeLimit(s.id)+'</span></button>').join("")+'</div>');
 screen.querySelectorAll(".skill").forEach(b=>b.onclick=()=>{if(state!=="level")return;let s=run.choice[Number(b.dataset.skill)];run.skillCounts[s.id]=(run.skillCounts[s.id]||0)+1;applyRuneStats(run,s.id==="heart"?20:0);run.choice=null;state="playing";hidePanel();toast("RUNA: "+s.name);updateHud()});
}
let runeHoldSource=null;
function closeRunePreview(){
 runeHoldSource=null;$("runePreview").hidden=true;
 for(const id of ["runeHudButton","runeTouch"])$(id)?.setAttribute("aria-expanded","false");
}
function openRunePreview(source){
 if(state!=="playing"||!run||runeHoldSource!==null)return;
 runeHoldSource=source;
 const p=run.p,b=run.runeBase,n=id=>runeCount(run.skillCounts,id),fmt=v=>Number(v.toFixed(2)).toLocaleString("pl-PL"),pct=(k)=>"+"+fmt((p[k]/b[k]-1)*100)+"%",delta=k=>"+"+fmt(p[k]-b[k]),status=(k)=>p[k]>0?fmt(p[k])+(b[k]>0?" (+"+fmt(p[k]-b[k])+" z run)":""):"Nieaktywne";
 const rows=[
 ["Obrażenia",pct("damage")+" · "+fmt(p.damage)],["Szybkość strzału",pct("rate")+" · "+fmt(p.rate)+"/s"],
 ["Szybkość ruchu",pct("speed")],["Maks. życie",delta("max")+" · "+p.max],
 ["Szansa krytyczna","+"+fmt((p.crit-b.crit)*100)+" p.p. · "+fmt(p.crit*100)+"%"],["Regeneracja · "+n("regen")+"/5"+(n("regen")>=5?" (+1% HP/s)":""),delta("regen")+"/s · "+fmt(p.regen)+"/s"],
 ["Spowolnienie",delta("slow")+" s · "+fmt(p.slow)+" s"],["Rozbłysk",pct("pulseDamage")],
 ["Dodatkowe pociski",status("extra")],["Przebicie",status("pierce")],["Naprowadzanie",status("homing")],["Odbicie",status("bounces")]
 ];
 $("runeList").innerHTML=rows.map(([label,value])=>'<div class="rune-stat"><span>'+label+'</span><b>'+value+'</b></div>').join("");
 $("runeCount").textContent=skills.reduce((sum,s)=>sum+n(s.id),0)+" zdobytych run · bonusy z wyprawy";
 $("runePreview").hidden=false;
 for(const id of ["runeHudButton","runeTouch"])$(id)?.setAttribute("aria-expanded","true");
}
function bindRuneHold(button){
 button.addEventListener("pointerdown",e=>{if(e.button!==0||runeHoldSource!==null||state!=="playing")return;e.preventDefault();button.setPointerCapture(e.pointerId);openRunePreview(e.pointerId)});
 for(const event of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(event,e=>{if(runeHoldSource===e.pointerId)closeRunePreview()});
 button.addEventListener("contextmenu",e=>e.preventDefault());
 button.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();e.stopPropagation();if(!e.repeat)openRunePreview("button")}});
 button.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(runeHoldSource==="button")closeRunePreview()}});
 button.addEventListener("blur",()=>{if(runeHoldSource==="button")closeRunePreview()});
}
function setupAbilityHud(){
 $("abilityHud")?.remove();const a=document.createElement("div");a.id="abilityHud";a.className="abilities-hud";
 a.innerHTML='<span class="ability-label">UNIK <b id="dashStatus">GOTOWY</b></span><span class="ability-label">ROZBŁYSK <b id="runeStatus">GOTOWY</b></span><button type="button" class="ability-label rune-hud-button" id="runeHudButton" aria-controls="runePreview" aria-expanded="false">✧ RUNY · Q</button>';
 const status=document.createElement("span");status.id="regionalStatus";status.className="ability-label";status.style.color="#ffcf83";a.append(status);frame.append(a);bindRuneHold($("runeHudButton"));frame.scrollIntoView?.({block:"start"});updateHud();
}
function pause(){
 if(!run||state==="ended"||state==="level")return;state="paused";keys.clear();joystick.x=joystick.y=0;
 panel('<h2 class="dialogtitle">Wyprawa wstrzymana</h2><p class="dialogcopy">Fala '+run.wave+' · Poziom '+run.level+' · '+run.kills+' pokonanych</p><div class="menu-actions"><button class="btn" id="resume">Wznów grę</button>'+(!run.testOnly?'<button class="btn secondary" id="pauseSave">Zapisz i wróć (początek fali)</button>':'')+'<button class="btn sub" id="quit">Zakończ wyprawę</button></div>');
 buttonBind("resume",resume);buttonBind("pauseSave",()=>{if(persistRPG()){menu();toast("WYPRAWA ZAPISANA · POCZĄTEK FALI")}else toast("ZAPIS NIEUDANY · SPRÓBUJ PONOWNIE")});buttonBind("quit",endRun);
}
function resume(){if(state!=="paused")return;state="playing";hidePanel()}
function endRun(){
 if(!run||run.settled||state==="ended")return;
 run.settled=true;run.wave=Math.min(FINAL_WAVE,run.wave);run.clearedWaves=Math.min(FINAL_WAVE,run.clearedWaves);
 run.salvos=[];state="ended";$("toast").hidden=true;toastTimer=0;keys.clear();joystick.x=joystick.y=0;
 run.victory=!!run.victory&&run.wave===FINAL_WAVE&&finalBossDefeated()&&!run.pending.length&&!enemies.some(e=>e.hp>0);
 const first=run.victory&&!profile.cleared.includes(run.stage),test=run.testOnly,bonus=stageVictoryBonus(run.stage),prior=highestUnlocked();
 run.reward=test?0:Math.max(0,Math.floor((run.coins-(run.bonusGold||0))/10)+run.clearedWaves*2+(run.victory?25:0));
 run.goldEarned=test?0:run.coins+(run.victory?bonus.gold*lootMultiplier():0);
 run.xpEarned=test?0:run.permXP+run.clearedWaves*8+(run.victory?bonus.xp:0);
 run.total=Math.floor(run.score+run.coins-(run.bonusGold||0)+run.clearedWaves*100+(run.victory?1000:0));
 run.newRecord=!run.modded&&!test&&run.total>profile.record;
 run.newLevels=0;run.loot=[];run.unlockedNext=false;run.saved=false;
 if(!test){
  profile.suspendedRun=null;const stoneRewards=addStoneLoot(run.stoneLoot);run.stoneLoot=stoneRewards;profile.souls+=run.reward;profile.gold+=run.goldEarned;
  if(!run.modded)profile.record=Math.max(profile.record,run.total);
  run.newLevels=awardHeroXP(run.xpEarned);
  profile.bestWaves[run.stage]=Math.max(profile.bestWaves[run.stage]||0,run.clearedWaves);
  if(run.victory){
   run.loot=rollLoot(run.stage,run.luck,first,test?1:lootMultiplier());run.revealed=true;addLoot(run.loot);markStageCleared(run.stage);
   run.unlockedNext=highestUnlocked()>prior;profile.lastReward={stage:run.stage,items:run.loot.map(i=>i.id),stones:run.stoneLoot.map(s=>s.id),gold:run.goldEarned,xp:run.xpEarned,souls:run.reward,levels:run.newLevels,restored:false};
  }
  run.saved=persistRPG();
 }else if(run.victory){run.loot=rollLoot(run.stage,run.luck,first,test?1:lootMultiplier());run.revealed=true}
 $("touch").hidden=true;updateSidebar();showEnd();
}
function showEnd(){
 const win=run.victory,test=run.testOnly,mod=run.modded;
 const lootBlock=win?'<div class="victory-loot"><h3>'+(test?'Przykładowy łup testowy · nieotrzymany':run.saved?'Łup zapisany w ekwipunku':'Łup w pamięci · zapis oczekuje')+'</h3><div class="loot-items loot-reveal">'+run.loot.map(i=>itemCard(i,false)).join("")+'</div></div>':'';
 let status=test?"Test bossa — bez przyznawania łupów, XP, złota i odblokowań.":(run.saved?"✓ Postęp zapisany.":"⚠ Zapis nie powiódł się. Nie odświeżaj strony — ponów zapis.")+(run.newLevels?" Awans! +"+run.newLevels+" pkt rozwoju.":"")+(run.unlockedNext?" Odblokowano planszę "+(highestUnlocked()+1)+".":win&&profile.cleared.length===stages.length?" Kampania ukończona!":"")+(mod?" Mody aktywne.":"");
 panel('<div class="menu-eyebrow">'+(test?"TEST BOSSA · BEZ ZAPISU":win?"PLANSZA UKOŃCZONA!":run.newRecord?"NOWY REKORD!":"WYPRAWA ZAKOŃCZONA")+'</div><h2 class="dialogtitle">'+(win?"Zwycięstwo: "+stages[run.stage].name:run.p.hp<=0?"Ciemność zwyciężyła":"Powrót do obozu")+'</h2><div class="summarygrid rpg-summary"><div><strong>'+run.clearedWaves+'/20</strong><small>Fale</small></div><div><strong>◈ '+run.goldEarned+'</strong><small>Złoto</small></div><div><strong>'+run.xpEarned+'</strong><small>XP postaci</small></div><div><strong>◆ '+run.reward+'</strong><small>Dusze</small></div></div>'+lootBlock+stoneRewardsBlock(run.stoneLoot)+'<p class="dialogcopy '+(!test&&run.saved?'saved-reward-note':'')+'">'+status+'</p><div class="rpg-actions">'+(!test&&!run.saved?'<button class="btn" id="retrySave">Ponów zapis</button>':'')+'<button class="btn secondary" id="backHome">Obóz</button><button class="btn sub" id="retry">Powtórz planszę</button>'+(!test&&run.stoneLoot?.length?'<button class="btn secondary" id="rewardStones">Kamienie z bossów</button>':'')+(win&&!test?'<button class="btn secondary" id="rewardGear">Zobacz łup</button><button class="btn" id="nextStage">'+(profile.cleared.length<stages.length?'Następna plansza':'Szlak Łowcy')+'</button>':'')+'</div>',true);
 if(win)victoryBadge();
 buttonBind("retrySave",()=>{run.saved=persistRPG();showEnd()});
 buttonBind("retry",()=>{selectedStage=run.stage;startRun()});buttonBind("backHome",menu);buttonBind("rewardGear",()=>inventory("recent",false));buttonBind("rewardStones",()=>openStoneForge("sockets"));buttonBind("nextStage",()=>campaign());
}
function collectCrystal(d,p){
 if(d.amount<=0)return;const amount=d.amount;d.amount=0;p.hp=Math.min(p.max,p.hp+.3);run.xp+=amount;burst(d.x,d.y,"#79f0bb",4,40);
}
function moveCrystals(dt){
 const p=run.p,cleared=!enemies.length&&!run.pending.length;
 for(let d of drops){
  d.t+=dt;let dd=distance(d,p);
  if(dd<135||cleared)d.attracted=true;
  // Attraction is sticky: spawning the next wave, or stepping out of reach, never cancels it.
  if(d.attracted&&dd>0){const speed=Math.max(270,p.speed*1.35)+Math.max(0,135-dd)*2,step=Math.min(dd,speed*dt);d.x+=(p.x-d.x)*step/dd;d.y+=(p.y-d.y)*step/dd}
  if(distance(d,p)<25)collectCrystal(d,p);
 }
 drops=drops.filter(d=>d.amount>0);
}
function update(dt){
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").hidden=true}
 if(state!=="playing"||!run||run.settled)return;
 if(run.wave>FINAL_WAVE){run.wave=FINAL_WAVE;if(finishCampaignStage())return;spawnWave()}
 let p=run.p;run.t+=dt;
 for(let k of ["dashCD","pulseCD","dash","inv","hit","shotCd","fired"])p[k]=Math.max(0,p[k]-dt);
 if(p.regen)p.hp=Math.min(p.max,p.hp+p.regen*dt);
 tickRegional(dt);if(state==="ended")return;if(!(p.stun>0))updateSalvos(dt);let m=movement();
 const oldX=p.x,oldY=p.y;
 if(p.dash>0){p.x+=p.dx*740*dt;p.y+=p.dy*740*dt;if(Math.random()<.7)burst(p.x,p.y,"#c0f1d0",2,30)}
 else if(m.moving){const step=Math.min(m.limit,p.speed*dt*(p.webbed?1/3:1));p.x+=m.x*step;p.y+=m.y*step;p.a=Math.atan2(m.y,m.x)}
 else if(p.shotCd<=0&&!(p.stun>0)){let e=nearest();if(e){let delay=shoot(e);p.shotCd=Math.max(1/p.rate,delay+.025)}}
 collide(p);trackRanger(p,oldX,oldY,m,dt);
 if(run.pending.length){run.spawnTimer-=dt;if(run.spawnTimer<=0){if(spawnEnemy(run.pending[0])){run.pending.shift();run.spawnTimer=.24}else run.spawnTimer=.1}}
 for(let e of enemies){if(e.hp<=0)continue;e.t+=dt;e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);e.spawn=Math.max(0,e.spawn-dt);if(e.spawn>0)continue;
 if(e.burn>0){e.burn=Math.max(0,e.burn-dt);e.burnTick+=dt;if(e.burnTick>=.5){e.burnTick-=.5;strike(e,run.p.burn*.5,false,true);if(e.hp<=0)continue}}else e.burnTick=0;
 let d=distance(p,e);e.a=Math.atan2(p.y-e.y,p.x-e.x);
 const tactic=enemyAttack(e,p,dt)||enemyMotion(e,p,m);let a=tactic.angle,move=tactic.mult,speed=e.speed*(e.slow?.55:1);
 if(move>0&&e.charge<=0){let ahead={x:e.x+Math.cos(a)*(e.r+18),y:e.y+Math.sin(a)*(e.r+18)};let block=worldObstacles().find(o=>distance(ahead,o)<o.r+e.r*.95);if(block){let sideAngle=Math.atan2(e.y-block.y,e.x-block.x);a=sideAngle+e.flank*Math.PI*.53}}
 e.x+=Math.cos(a)*speed*move*dt;e.y+=Math.sin(a)*speed*move*dt;
 for(let o of enemies){if(e.type==="boar"&&e.charge>0)break;if(o===e||o.hp<=0||o.spawn>0)continue;let dx=e.x-o.x,dy=e.y-o.y,dd=Math.hypot(dx,dy),min=(e.r+o.r)*.88;if(dd>0&&dd<min){e.x+=dx/dd*(min-dd)*dt*6;e.y+=dy/dd*(min-dd)*dt*6}}
 collide(e);
 if(distance(p,e)<p.r+e.r-4){if(e.type==="boar"&&e.charge>0&&!e.chargeHit&&p.dash<=0&&!run.mods.god){e.chargeHit=true;p.stun=Math.max(p.stun||0,2);p.dash=0}if(e.type==="vampire"||e.type==="tormented")stealHealth(e,e.damage);else hurt(e.damage*(e.charge>0?1.35:1));if(state==="ended")return}
 }
 for(let b of bullets)stepBolt(b,dt);
 for(let b of enemyShots){stepEnemyShot(b,dt);if(state==="ended")return}
 bullets=bullets.filter(b=>b.life>0);enemyShots=enemyShots.filter(b=>b.life>0);enemies=enemies.filter(e=>e.hp>0);
 moveCrystals(dt);
 if(run.xp>=run.nextXp&&!(run.wave>=FINAL_WAVE&&!enemies.length&&!run.pending.length)){run.xp-=run.nextXp;run.level++;run.nextXp=Math.floor(run.nextXp*1.22+5);chooseSkill()}
 if(!enemies.length&&!run.pending.length&&state==="playing"){
  if(run.wave===FINAL_WAVE&&finalBossDefeated()){finishCampaignStage();return}
  let firstClear=run.between===0;run.between+=dt;
  if(firstClear){run.hazards=[];run.crystalWalls=[];enemyShots=[];run.salvos=[];toast(run.wave>=FINAL_WAVE?"OSTATNI BOSS POKONANY!":"FALA OCZYSZCZONA")}
  if(run.between>=WAVE_CLEAR_DELAY){advanceWave();if(state==="ended")return}
 }
 updateHud();
}
function updateHud(){if(!run)return;let p=run.p;$("healthText").textContent=Math.ceil(p.hp)+" / "+p.max;$("hpBar").style.width=(p.hp/p.max*100)+"%";$("lvl").textContent=run.level;$("xpBar").style.width=clamp(run.xp/run.nextXp*100,0,100)+"%";$("waveNum").textContent=Math.min(run.wave,FINAL_WAVE)+" / "+FINAL_WAVE;$("waveInfo").textContent=run.between>0?(run.wave>=FINAL_WAVE?"Losowanie łupów…":"Kolejna fala za "+Math.max(0,Math.ceil(WAVE_CLEAR_DELAY-run.between))+" s"):"Pozostało: "+(enemies.length+run.pending.length);$("coins").textContent=run.coins;$("kills").textContent=run.kills;$("stoneRunCount").textContent=run.stoneLoot?.length||0;$("stoneRunHud").hidden=!(run.stoneLoot?.length);$("biomeLabel").textContent="PLANSZA "+(run.stage+1)+" · "+stages[run.stage].name.toUpperCase();$("runHeroXP").textContent=run.testOnly?"TEST BEZ ZAPISU":"+"+(run.permXP+run.clearedWaves*8)+" XP POSTACI";$("projectileRunes").textContent=[((weaponId==="twin"?2:1)+p.extra)+"× salwa",p.homing?"⦿ "+p.homing:"",p.pierce?"➶ "+p.pierce:"",p.bounces?"⤴ "+p.bounces:""].filter(Boolean).join(" · ");
 let bosses=enemies.filter(e=>e.type==="boss"||e.type==="mini");$("bossBar").hidden=!bosses.length;$("bossName").hidden=!bosses.length;if(bosses.length){$("bossBar").firstElementChild.style.width=(bosses.reduce((z,e)=>z+Math.max(0,e.hp),0)/bosses.reduce((z,e)=>z+e.max,0)*100)+"%";$("bossName").textContent=(run.wave===10?stages[run.stage].mini:stages[run.stage].boss)+(bosses.length>1?" ×"+bosses.length:"")}
 if($("regionalStatus"))$("regionalStatus").textContent=[p.stun>0?"OGŁUSZENIE "+p.stun.toFixed(1)+"s":"",p.confuse>0?"DEZORIENTACJA "+p.confuse.toFixed(1)+"s":"",p.webbed?"PAJĘCZYNA ×⅓":"",p.poison>0?"ZATRUCIE":"",p.drained>0?"KRADZIEŻ ŻYCIA":"",p.burningZone>0?"OGIEŃ":""].filter(Boolean).join(" · ");
 if($("dashStatus"))$("dashStatus").textContent=p.dashCD>0?p.dashCD.toFixed(1)+"s":"GOTOWY";if($("runeStatus"))$("runeStatus").textContent=p.pulseCD>0?p.pulseCD.toFixed(1)+"s":"GOTOWY";
}
function ellipse(c,x,y,rx,ry,fill,stroke,width=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function poly(c,points,fill,stroke,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function line(c,x,y,x2,y2,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
function light(c,x,y,r,col,alpha=.25){c.save();c.globalAlpha=alpha;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function renderGround(b){paintArenaThreeQuarter(b)}
function drawWall(x,y,w,h,b){
 ctx.fillStyle="#101e1c";ctx.fillRect(x,y+5,w-2,h);
 ctx.fillStyle=b.stone+"99";ctx.fillRect(x+1,y,w-3,h-4);
 line(ctx,x+2,y+2,x+w-5,y+2,b.light,2);
}
function drawPillar(x,y,b){
 ellipse(ctx,x+5,y+11,21,10,"#08100f99");
 poly(ctx,[[x-13,y+8],[x-11,y-22],[x+10,y-22],[x+14,y+8]],b.stone,"#111f21",2);
 poly(ctx,[[x-11,y-22],[x-3,y-31],[x+17,y-24],[x+10,y-15]],b.light);
 ctx.shadowColor=b.glow;ctx.shadowBlur=14;poly(ctx,[[x,y-38],[x-6,y-19],[x,y-13],[x+6,y-19]],b.glow);ctx.shadowBlur=0;
}
function drawObstacle(o,b){drawObstacleThreeQuarter(o,b)}
function drawHunter(c,p,scale=1){drawHunterThreeQuarter(c,p,scale);relicGlow(c,p,scale)}
function drawSpawnWarning(e){
 const progress=clamp(1-e.spawn/SPAWN_WARNING,0,1),r=e.r+14,blink=.58+.42*Math.sin(progress*tau*4);
 ctx.save();ctx.globalAlpha=.6+.4*blink;
 ellipse(ctx,e.x,e.y,r,r*.75,"#ff4b3b22","#ff6252",3);
 ellipse(ctx,e.x,e.y,r*(1.55-.55*progress),r*.75*(1.55-.55*progress),null,"#ffb26b",2);
 light(ctx,e.x,e.y,r*1.6,"#ff481f",.2*blink);
 ctx.restore();
}
function drawEnemy(e){
 if(e.spawn>0){drawSpawnWarning(e);return}
 if(e.windup>0){const r=e.r+9;ellipse(ctx,e.x,e.y,r,r*.64,null,e.type==="brute"?"#ffd470":"#ff8c35",3);light(ctx,e.x,e.y,r*2,"#fd7d31",.28)}
 if(e.windup>0&&["boar","hound","magma","silver","diamond","necromancer","tormented","vampire","imp","thorn"].includes(e.type)){let a=e.chargeAngle,len=e.type==="boar"?e.speed*4.2*.65:e.type==="hound"?170:260;ctx.save();ctx.globalAlpha=.65;line(ctx,e.x,e.y,e.x+Math.cos(a)*len,e.y+Math.sin(a)*len,"#ffb355",e.type==="hound"?16:5);ctx.restore()}
 if(paintedCast[e.type]||!drawRegionalEnemy(e))drawMonsterThreeQuarter(e);
}
function drawProjectile(b,enemy=false){
 const lift=enemy?9:10;
 if(!enemy&&b.trail?.length>1){ctx.save();ctx.lineCap="round";for(let i=1;i<b.trail.length;i++){let p=b.trail[i-1],q=b.trail[i];ctx.globalAlpha=(i/b.trail.length)*.48;line(ctx,p.x,p.y-lift,q.x,q.y-lift,b.homing?"#9fe8ff":"#d6f1c7",2.4)}ctx.restore()}
 let a=Math.atan2(b.vy,b.vx);ctx.save();ctx.translate(b.x,b.y-lift);ctx.rotate(a);
 if(!enemy||b.spear){
  const tone=enemy?"#ff8465":b.homing?"#67cfff":"#6cffe2";
  poly(ctx,[[-44,0],[-4,-3],[5,0],[-4,3]],tone+"50");
  line(ctx,-24,0,4,0,tone,1.3);
 }
 if(enemy&&b.fire){light(ctx,0,0,b.r*5,"#ff6b22",.62);poly(ctx,[[-b.r*3,0],[-b.r*1.2,-b.r*.75],[b.r,-b.r*.62],[b.r*1.45,0],[b.r,b.r*.62],[-b.r*1.1,b.r*.75]],"#ff6129");ellipse(ctx,0,0,b.r*.8,b.r*.68,"#ffda70","#fff1b1",1.3);line(ctx,-b.r*3,0,-b.r*.6,0,"#ffb33f",3)}
 else if(enemy&&b.bat){light(ctx,0,0,b.r*4,b.color,.3);const wing=5+Math.sin(clock*20)*3;poly(ctx,[[-5,0],[-10,-wing],[0,-3],[10,-wing],[5,0],[0,5]],"#48203f","#ee87ac",1)}
 else if(enemy&&b.spear){line(ctx,-14,0,12,0,"#b8e3ff",3);poly(ctx,[[14,0],[5,-5],[1,0],[5,5]],"#d9f9ff","#80caff",1)}
 else if(enemy){light(ctx,0,0,b.r*4,b.color,.45);ellipse(ctx,0,0,b.r,b.r,b.color,"#ffe5f1",1);line(ctx,-b.r*2,0,0,0,b.color,2)}
 else if(b.kind==="staff"){light(ctx,0,0,22,b.homing?"#a4eaff":b.color,.5);ellipse(ctx,0,0,b.r,b.r,b.color,"#fff",1.3)}
 else{line(ctx,-16,0,4,0,b.homing?"#b9edff":b.color,2.4);poly(ctx,[[9,0],[1,-3],[1,3]],"#fff2d6");poly(ctx,[[-15,-4],[-8,0],[-15,4],[-11,0]],"#b6b28a")}
 ctx.restore();
}
function render(dt){
 const biome=biomes[run?.biome??stageBiome(selectedStage)];if(terrainDirty){renderGround(biome);terrainCache.width=canvas.width;terrainCache.height=canvas.height;terrainCache.getContext("2d").drawImage(canvas,0,0);terrainDirty=false}else ctx.drawImage(terrainCache,0,0,W,H);
 drawAtmosphere(biome);
 if(run)drawHazards();
 // XP orbs
 for(let d of drops){let bob=Math.sin(d.t*4)*2;light(ctx,d.x,d.y,19,"#86ffd3",.32);poly(ctx,[[d.x,d.y-7+bob],[d.x+5,d.y+bob],[d.x,d.y+7+bob],[d.x-5,d.y+bob]],"#a7f6d5","#e5ffdf",1)}
 let actors=obstacles.map(o=>({y:o.y,draw:()=>drawObstacle(o,biome)}));
 if(run){
  let p=run.p;light(ctx,p.x,p.y,82,biome.glow,.12);
  for(let e of enemies)if(e.spawn<=0)actors.push({y:e.y,draw:()=>drawEnemy(e)});
  actors.push({y:p.y,draw:()=>drawHunter(ctx,p,1.08)});
 }else{
  let p={...previewPlayer,y:H*.68+Math.sin(clock*1.3)*2};
  for(let i=0;i<6;i++){let a=i*tau/6+.3,e={x:W*.5+Math.cos(a)*W*.32,y:H*.48+Math.sin(a)*H*.26,r:i===2?26:16,type:i===2?"brute":i%3===0?"spitter":"stalker",col:i%3===0?"#b58bd2":"#a8b77d",a:a+Math.PI,hit:0,spawn:0,hp:1,max:1,t:clock*.5+i};actors.push({y:e.y,draw:()=>drawEnemy(e)})}
  light(ctx,p.x,p.y,130,biome.glow,.3);actors.push({y:p.y,draw:()=>drawHunter(ctx,p,1.3)})
 }
 actors.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
 if(run){for(let e of enemies)if(e.spawn>0)drawSpawnWarning(e);for(let b of bullets)drawProjectile(b);for(let b of enemyShots)drawProjectile(b,true)}
 for(let q of particles){if(state==="playing"){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}if(q.life>0){ctx.save();ctx.globalAlpha=clamp(q.life/q.max,0,1);if(q.ring){let r=(1-q.life/q.max)*180;ellipse(ctx,q.x,q.y,r,r,null,q.col,4);ellipse(ctx,q.x,q.y,r*.8,r*.8,null,"#82e1c4",1.5)}else {
 const len=Math.min(.036,10/(Math.hypot(q.vx,q.vy)||1));
 line(ctx,q.x-q.vx*len,q.y-q.vy*len,q.x,q.y,q.col,Math.max(1,q.r));
 ellipse(ctx,q.x,q.y,q.r*.7,q.r*.7,"#ffefcc");
 }ctx.restore()}}
 particles=particles.filter(q=>q.life>0);
 for(let f of floating){if(state==="playing"){f.life-=dt;f.y-=30*dt}if(f.life>0){ctx.save();ctx.globalAlpha=clamp(f.life/.35,0,1);ctx.font="bold 14px system-ui";ctx.textAlign="center";ctx.strokeStyle="#17241c";ctx.lineWidth=3;ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);ctx.restore()}}
 floating=floating.filter(q=>q.life>0);
}
function loop(t){let dt=Math.min(.035,Math.max(0,(t-lastTime)/1000||0));lastTime=t;clock+=dt;update(dt);render(dt);requestAnimationFrame(loop)}
window.addEventListener("keydown",e=>{if($("helpDialog").open||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement||e.target?.isContentEditable)return;let k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)&&state!=="menu"&&state!=="mods")e.preventDefault();if(k==="escape"){if(state==="playing")pause();else if(state==="paused")resume();else if(["mods","campaign","inventory","character"].includes(state))menu();return}if(k===" "&&state==="playing"){dash();return}if(k==="q"&&state==="playing"){e.preventDefault();if(!e.repeat)openRunePreview("q");return}if(k==="e"&&state==="playing"){if(!e.repeat)pulse();return}if(state==="playing")keys.add(k)});
window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();keys.delete(k);if(k==="q"&&runeHoldSource==="q")closeRunePreview()});window.addEventListener("blur",()=>{closeRunePreview();keys.clear();joystick.x=joystick.y=0;if(state==="playing")pause()});document.addEventListener("visibilitychange",()=>{if(document.hidden){closeRunePreview();if(state==="playing")pause()}});
canvas.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||state!=="playing")return;const r=canvas.getBoundingClientRect();mouseMove.active=true;mouseMove.x=(e.clientX-r.left)*W/r.width;mouseMove.y=(e.clientY-r.top)*H/r.height});
canvas.addEventListener("pointerleave",()=>{mouseMove.active=false});
canvas.addEventListener("pointercancel",()=>{mouseMove.active=false});
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button===0&&state==="playing")pulse()});
const stick=$("stick"),knob=stick.firstElementChild;
function stickMove(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=33;if(l>m){x*=m/l;y*=m/l}joystick.x=x/m;joystick.y=y/m;knob.style.transform="translate("+x+"px,"+y+"px)"}
stick.addEventListener("pointerdown",e=>{if(state!=="playing")return;stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e);e.preventDefault()});
stick.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)stickMove(e)});
function stickEnd(e){if(e.pointerId===stickPointer){joystick.x=joystick.y=0;stickPointer=null;knob.style.transform=""}}
stick.addEventListener("pointerup",stickEnd);stick.addEventListener("pointercancel",stickEnd);stick.addEventListener("lostpointercapture",stickEnd);
$("dashTouch").addEventListener("pointerdown",e=>{e.preventDefault();dash()});$("pulseTouch").addEventListener("pointerdown",e=>{e.preventDefault();pulse()});bindRuneHold($("runeTouch"));
$("help").onclick=help;$("closeHelp").onclick=()=>$("helpDialog").close();$("codeForm").onsubmit=e=>{e.preventDefault();$("codeResult").textContent=redeemCode($("codeInput").value);$("codeInput").value="";};setInterval(updateBoostStatus,1000);updateBoostStatus();$("pauseBtn").onclick=()=>state==="playing"?pause():resume();$("openMods").onclick=openMods;$("openInventory").onclick=()=>inventory("all",false);$("openCharacter").onclick=character;$("openCampaign").onclick=()=>campaign();$("openSaveTools").onclick=openSaveTools;$("openStoneForge").onclick=()=>inventory("all",true);$("retryProfileSave").onclick=()=>{if(persistRPG()){if(run?.settled){run.saved=true;showEnd()}updateSidebar()}};
if(typeof location!=="undefined"&&["jktgames.pl","www.jktgames.pl"].includes(location.hostname))$("portalReturn").hidden=false;
initRPG();new ResizeObserver(resize).observe(frame);resize();menu();let pc=$("portrait").getContext("2d");drawHunter(pc,{x:50,y:72,a:0.6},1.25);requestAnimationFrame(loop);


if(typeof initCloudSave==="function")initCloudSave();



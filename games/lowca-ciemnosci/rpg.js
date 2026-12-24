"use strict";
// Persistent campaign, hero progression, and equipment systems.
const rarities=[
 {name:"Słaby",plural:"Słaba",color:"#a6aca6",factor:1},
 {name:"Normalny",plural:"Normalna",color:"#86d493",factor:1.55},
 {name:"Ulepszony",plural:"Ulepszona",color:"#75baff",factor:2.25},
 {name:"Super ulepszony",plural:"Super ulepszona",color:"#bb94ff",factor:3.2},
 {name:"Legendarny",plural:"Legendarna",color:"#ffd278",factor:4.65},
 {name:"Mityczny",plural:"Mityczna",color:"#ff8eaf",factor:6.5}
];
const slots={
 weapon:{name:"Broń",icon:"🏹",names:["Łuk zmierzchu","Kostur zorzy","Ostrza wichru"],desc:"Obrażenia i szybkostrzelność"},
 helmet:{name:"Hełm",icon:"⛑",names:["Hełm wędrowca","Kapalin cierni","Maska strażnika"],desc:"Życie i szansa na trafienie krytyczne"},
 armor:{name:"Zbroja",icon:"🛡",names:["Pancerz kniei","Zbroja srebrnej nocy","Kirys z popiołu"],desc:"Życie i odporność na obrażenia"},
 gloves:{name:"Rękawice",icon:"🧤",names:["Rękawice łowcy","Chwyty wichru","Rękawice zorzy"],desc:"Obrażenia i szybkość ataku"},
 pants:{name:"Spodnie",icon:"👖",names:["Nagolenniki wędrowca","Spodnie zwiadowcy","Nagolenniki strażnika"],desc:"Życie i szybkość ruchu"},
 boots:{name:"Buty",icon:"🥾",names:["Buty z mchu","Buty srebrnego szlaku","Kroki płomienia"],desc:"Szybkość poruszania"}
};
const enchantments={
 life:{name:"Życie",icon:"♥",color:"#fa9d9a",desc:l=>"+"+(l*12)+" maks. HP"},
 fire:{name:"Ogień",icon:"🔥",color:"#ffa36b",desc:l=>"Podpalenie: "+(l*4)+" HP/s przez 3 s"},
 frost:{name:"Mróz",icon:"❄",color:"#98ddff",desc:l=>"Spowolnienie przez "+(0.55+l*.45).toFixed(1)+" s"},
 speed:{name:"Szybkość",icon:"»",color:"#b9f4d0",desc:l=>"+"+l*5+"% ruchu i ataku"},
 gold:{name:"Złoto",icon:"◈",color:"#ffda84",desc:l=>"+"+l*10+"% zdobywanego złota"},
 regen:{name:"Regeneracja",icon:"✚",color:"#a5e8a1",desc:l=>"+"+(l*.4).toFixed(1)+" HP/s"},
 luck:{name:"Szczęście",icon:"✧",color:"#d4b8ff",desc:l=>"+"+l*3+" punktów szczęścia w dropie"}
};
const attributes={
 strength:{name:"Siła",icon:"⚔",desc:"+7% obrażeń"},
 vitality:{name:"Witalność",icon:"♥",desc:"+15 HP"},
 agility:{name:"Zręczność",icon:"≋",desc:"+4% ruchu i ataku"},
 fortune:{name:"Szczęście",icon:"✧",desc:"+3 pkt szansy na lepszy drop"}
};
let selectedStage=0, routeChapter=0, inventorySlot="all", selectedItem=null, selectedEnchant="life";
function heroXPNeeded(level){return 100+(level-1)*65}
function itemId(){return "i_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,10)}
function makeItem(slot,rarity=0,stage=0,kind=null,id=itemId()){
 if(slot==="weapon"){kind=kind||pick(["bow","staff","twin"]);return {id,slot,rarity,level:1,kind,name:weapons[kind].name,enchant:null}}
 return {id,slot,rarity,level:1,name:slots[slot].names[(stage+Math.floor(Math.random()*3))%3],enchant:null};
}
function highestUnlocked(){
 let cleared=new Set(profile.cleared||[]),n=0;while(n<stages.length&&cleared.has(n))n++;return Math.min(stages.length-1,n)
}
function isStageAvailable(n){return Number.isInteger(n)&&n>=0&&n<stages.length&&(n===highestUnlocked()||profile.cleared.includes(n))}
function refreshUnlock(){profile.unlocked=highestUnlocked()+1;profile.selectedStage=highestUnlocked();return profile.selectedStage}
function initRPG(){
 profile.gold=Math.max(0,Number(profile.gold)||0);profile.heroLevel=Math.max(1,Number(profile.heroLevel)||1);
 profile.heroXP=Math.max(0,Number(profile.heroXP)||0);profile.points=Math.max(0,Number(profile.points)||0);
 profile.attrs={strength:0,vitality:0,agility:0,fortune:0,...profile.attrs};
 profile.bestWaves=profile.bestWaves&&typeof profile.bestWaves==="object"?profile.bestWaves:{};
 profile.cleared=[...new Set([...(Array.isArray(profile.cleared)?profile.cleared:[]),...Object.keys(profile.bestWaves).filter(k=>Number(profile.bestWaves[k])>=20)].map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<stages.length))].sort((a,b)=>a-b);
 refreshUnlock();profile.recentLoot=Array.isArray(profile.recentLoot)?profile.recentLoot:[];
 if(!Array.isArray(profile.inventory)||!profile.inventory.length){
  const startingWeapon=weapons[weaponId]?weaponId:"bow";
  profile.inventory=["bow","staff","twin"].map(k=>makeItem("weapon",0,0,k,"starter-"+k));
  profile.equipped={weapon:"starter-"+startingWeapon};
  for(let slot of Object.keys(slots).filter(k=>k!=="weapon")){let it=makeItem(slot,0,0,null,"starter-"+slot);it.name=slots[slot].names[0];profile.inventory.push(it);profile.equipped[slot]=it.id}
 }else profile.equipped=profile.equipped||{};
 for(const k of Object.keys(slots)){if(!profile.inventory.some(i=>i.id===profile.equipped[k]&&i.slot===k))profile.equipped[k]=profile.inventory.find(i=>i.slot===k)?.id||null}
 selectedStage=highestUnlocked();routeChapter=Math.floor(selectedStage/CHAPTER_SIZE);syncWeapon();persistRPG();
}
function persistRPG(){
 const ok=save("dh.profile.v1",profile);
 // The backup is a second copy, not a second transaction.
 if(ok)save("dh.profile.backup.v1",profile);
 saveProblem=!ok;
 const indicator=$("saveIndicator");if(indicator){indicator.hidden=ok;indicator.textContent=ok?"":"Nie udało się zapisać postępu. Nie odświeżaj strony — ponów zapis."}if($("saveWarning"))$("saveWarning").hidden=ok;
 return ok
}
function equipped(slot){return profile.inventory.find(i=>i.id===profile.equipped[slot])||null}
function syncWeapon(){weaponId=equipped("weapon")?.kind||"bow";save("dh.weapon.v1",weaponId)}
function canManage(){return (!run||state==="ended")||["menu","campaign","inventory","character","mods"].includes(state)}
function itemPower(item){return rarities[item.rarity].factor*(1+(item.level-1)*.14)}
function itemStats(item){
 let v=itemPower(item),res={};
 switch(item.slot){
  case "weapon":res.damage=2.8*v;res.rate=.025*v;break;
  case "helmet":res.hp=5*v;res.crit=.012*v;break;
  case "armor":res.hp=12*v;res.armor=.022*v;break;
  case "gloves":res.damage=1.6*v;res.rate=.043*v;break;
  case "pants":res.hp=8*v;res.move=.025*v;break;
  case "boots":res.move=.06*v;break;
 }
 return res
}
function heroStats(){
 let w=getWeapon(),s={damage:w.damage*(1+profile.damage*.1+profile.attrs.strength*.07),hp:100+profile.life*12+profile.attrs.vitality*15,rate:w.rate,move:228,crit:.09,armor:0,regen:0,burn:0,frost:0,gold:1,luck:profile.attrs.fortune*3};
 let rateBonus=profile.attrs.agility*.04,moveBonus=profile.attrs.agility*.04;
 for(let slot of Object.keys(slots)){let item=equipped(slot);if(!item)continue;let q=itemStats(item);s.damage+=q.damage||0;s.hp+=q.hp||0;s.crit+=q.crit||0;s.armor+=q.armor||0;rateBonus+=q.rate||0;moveBonus+=q.move||0;
 let en=item.enchant;if(!en||!enchantments[en.type])continue;let l=en.level;
 switch(en.type){case "life":s.hp+=12*l;break;case "fire":s.burn+=4*l;break;case "frost":s.frost+=.55+l*.45;break;case "speed":rateBonus+=l*.05;moveBonus+=l*.05;break;case "gold":s.gold+=l*.1;break;case "regen":s.regen+=l*.4;break;case "luck":s.luck+=l*3;break;}
 }
 s.hp=Math.round(s.hp);s.damage=Math.round(s.damage*10)/10;s.crit=clamp(s.crit,0,.8);s.armor=clamp(s.armor,0,.65);s.rate*=1+rateBonus;s.move*=1+moveBonus;s.frost=Math.min(5,s.frost);return s
}
function awardHeroXP(xp){profile.heroXP+=xp;let gained=0;while(profile.heroXP>=heroXPNeeded(profile.heroLevel)){profile.heroXP-=heroXPNeeded(profile.heroLevel);profile.heroLevel++;profile.points++;gained++}return gained}
function upgradeCost(i){return 45*(i.rarity+1)+30*i.level}
function rankCost(i){return 280*(i.rarity+1)*(i.rarity+1)}
function enchantCost(i,t){return i.enchant?.type===t?100*i.enchant.level+40*(i.rarity+1):100+30*i.rarity}
function upgradeItem(i){if(!canManage()||!i||i.level>=20||profile.gold<upgradeCost(i))return false;profile.gold-=upgradeCost(i);i.level++;persistRPG();return true}
function rankItem(i){if(!canManage()||!i||i.rarity>=5||i.level<3||profile.gold<rankCost(i))return false;profile.gold-=rankCost(i);i.rarity++;persistRPG();return true}
function enchantItem(i,t){if(!canManage()||!i||!enchantments[t]||(i.enchant?.type===t&&i.enchant.level>=5)||profile.gold<enchantCost(i,t))return false;profile.gold-=enchantCost(i,t);i.enchant={type:t,level:i.enchant?.type===t?i.enchant.level+1:1};persistRPG();return true}
function equipItem(i){if(!canManage()||!i)return false;profile.equipped[i.slot]=i.id;syncWeapon();persistRPG();return true}
function dropWeights(stage,luck){let w=[51,27,14,6,1.7,.3];let factor=1+stage*.048+Math.min(3,Math.max(0,luck)*.035);return w.map((x,i)=>x*Math.pow(factor,i*.56))}
function rollRarity(stage,luck){let w=dropWeights(stage,luck),v=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){v-=w[i];if(v<0)return i}return 5}
function rollLoot(stage,luck,first){let n=stageLootCount(stage,first),items=[],range=stageDropLevels(stage);for(let i=0;i<n;i++){let slot=pick(Object.keys(slots)),r=rollRarity(stage,luck),item=makeItem(slot,r,stage);item.level=range.min+Math.floor(Math.random()*(range.max-range.min+1));items.push(item)}return items}
function addLoot(items){let known=new Set(profile.inventory.map(i=>i.id));for(let i of items){if(!known.has(i.id)){profile.inventory.push(i);known.add(i.id)}}if(items.length)profile.recentLoot=items.map(i=>i.id)}
function markStageCleared(stage){if(!profile.cleared.includes(stage)){profile.cleared.push(stage);profile.cleared.sort((a,b)=>a-b)}profile.bestWaves[stage]=20;refreshUnlock()}
function canRestoreOldRewards(){return !profile.recoveryV05&&[0,1].some(n=>!profile.cleared.includes(n))}
function restoreOldRewards(){
 if(!canRestoreOldRewards())return;
 // Explicit, one-use restoration for the two reported missing clears. No record inflation.
 const missing=[0,1].filter(n=>!profile.cleared.includes(n));
 let loot=[],gold=0,xp=0,souls=0;
 for(let stage of missing){loot.push(...rollLoot(stage,heroStats().luck,true));gold+=850+stage*50;xp+=750+stage*50;souls+=50;markStageCleared(stage)}
 profile.gold+=gold;profile.souls+=souls;const levels=awardHeroXP(xp);addLoot(loot);
 profile.recoveryV05=true;profile.lastReward={stage:missing[missing.length-1],items:loot.map(i=>i.id),gold,xp,souls,levels,restored:true};
 const ok=persistRPG();selectedStage=highestUnlocked();
 panel('<h2 class="dialogtitle">Odzyskane nagrody</h2><p class="dialogcopy">'+(ok?'Nagrody zastępcze zapisane w ekwipunku.':'Nagrody przyznane w pamięci, ale zapis nie powiódł się. Ponów zapis.')+'</p><div class="summarygrid rpg-summary"><div><strong>'+missing.length+'</strong><small>Plansze</small></div><div><strong>'+gold+'</strong><small>Złoto</small></div><div><strong>'+xp+'</strong><small>XP postaci</small></div><div><strong>'+loot.length+'</strong><small>Przedmioty</small></div></div><div class="loot-items loot-reveal">'+loot.map(i=>itemCard(i,false)).join("")+'</div><div class="rpg-actions">'+(!ok?'<button class="btn secondary" id="restoreSave">Ponów zapis</button>':'')+'<button class="btn secondary" id="restoreMap">Mapa kampanii</button><button class="btn" id="restoreGear">Zobacz ekwipunek</button></div>',true);
 buttonBind("restoreMap",()=>campaign());buttonBind("restoreGear",()=>inventory("recent"));buttonBind("restoreSave",()=>{const saved=persistRPG();if(saved)campaign()});updateSidebar()
}
function restorePrompt(){
 const missing=[0,1].filter(n=>!profile.cleared.includes(n));
 if(!canRestoreOldRewards())return campaign();
 panel('<h2 class="dialogtitle">Odzyskanie nagród</h2><p class="dialogcopy">W zapisie brakuje ukończenia plansz: '+missing.map(n=>n+1).join(", ")+'. Jeżeli ukończyłeś je w starej wersji, możesz jednorazowo odtworzyć postęp. Dokładnych poprzednich łupów nie można odzyskać — otrzymasz losowy łup zastępczy, złoto, XP i dusze. Już zapisane ukończenia nie będą nagradzane ponownie.</p><div class="rpg-actions"><button class="btn secondary" id="cancelRestore">Anuluj</button><button class="btn" id="confirmRestore">Odzyskaj brakujące nagrody</button></div>',true);
 buttonBind("cancelRestore",()=>campaign());buttonBind("confirmRestore",restoreOldRewards)
}
function displayStat(k,v){const desc={damage:"obrażeń",hp:"HP",rate:"szybkości ataku",crit:"szansy kryt.",armor:"odporności",move:"ruchu"};let isPct=!["damage","hp"].includes(k);return "+"+(isPct?(v*100).toFixed(1)+"%":Math.round(v*10)/10)+" "+desc[k]}
function rarityName(i){return rarities[i.rarity].name}
function gearIcon(i){return gearArt(i)}
function itemCard(i,select=true){let r=rarities[i.rarity],eq=profile.equipped[i.slot]===i.id;
 return '<'+(select?'button':'div')+' class="gear-card '+(select&&selectedItem===i.id?'chosen ':'')+(eq?'equipped':'')+itemFrame(i)+'" style="--rare:'+r.color+'" '+(select?'data-item="'+i.id+'"':'')+'><span class="gear-ico">'+gearArt(i,i.slot)+'</span><span class="gear-info"><b>'+i.name+'</b><small>'+r.name+' · poz. '+i.level+'</small>'+(i.enchant?'<small class="enchant-line" style="color:'+enchantments[i.enchant.type].color+'">'+enchantments[i.enchant.type].icon+' '+enchantments[i.enchant.type].name+' '+i.enchant.level+'</small>':'')+'</span>'+(select&&profile.recentLoot?.includes(i.id)?'<span class="new-loot-tag">NOWY</span>':'')+(eq?'<span class="eq-tag">✓</span>':'')+'</'+(select?'button':'div')+'>'
}
function equipmentSlots(){
 return '<div class="equipment-grid">'+Object.keys(slots).map(k=>{let i=equipped(k);return '<button class="equip-slot'+itemFrame(i)+'" data-slot="'+k+'" style="--rare:'+(i?rarities[i.rarity].color:'#60716c')+'">'+gearArt(i,k)+'<b>'+slots[k].name+'</b><small>'+(i?rarityName(i)+' · '+i.level:'Puste')+'</small></button>'}).join("")+'</div>'
}
function backToCamp(){menu()}
function enterRPGState(next){
 if(run){run=null;enemies=[];bullets=[];enemyShots=[];particles=[];drops=[];floating=[];keys.clear();joystick.x=joystick.y=0;$("hud").hidden=true;$("touch").hidden=true;$("toast").hidden=true;toastTimer=0;$("abilityHud")?.remove()}
 state=next;makeTerrain();
}
function campaign(keepSelection=false,chapterOverride=null){
 if(!canManage())return;
 enterRPGState("campaign");
 if(keepSelection!==true||!isStageAvailable(selectedStage))selectedStage=highestUnlocked();
 routeChapter=Number.isInteger(chapterOverride)?clamp(chapterOverride,0,chapters.length-1):Math.floor(selectedStage/CHAPTER_SIZE);
 makeTerrain();
 const stage=stages[selectedStage],weights=dropWeights(selectedStage,heroStats().luck),totalWeight=weights.reduce((a,b)=>a+b,0),
 difficulty=stageDifficulty(selectedStage),bonus=stageVictoryBonus(selectedStage),range=stageDropLevels(selectedStage),first=!profile.cleared.includes(selectedStage),next=highestUnlocked();
 const start=routeChapter*CHAPTER_SIZE,chapter=chapters[routeChapter],test=Number(mods.startWave)!==1;
 const nodes=stages.map((s,j)=>{let i=s.id,done=profile.cleared.includes(i),available=isStageAvailable(i),current=i===selectedStage,best=profile.bestWaves[i]||0;
 return '<button class="route-node '+(i%CHAPTER_SIZE===0&&i!==0?'chapter-start ':'')+(current?'selected ':'')+(done?'done ':available?'available ':'locked ')+'" data-stage="'+i+'" style="--stage:'+s.color+'" '+(!available?'disabled':'')+' title="'+s.name+' · '+(done?'Ukończona':available?'Dostępna':'Zablokowana')+'" aria-label="Plansza '+(i+1)+' · '+s.name+' · '+(done?'Ukończona':available?'Dostępna':'Zablokowana')+'" '+(current?'aria-current="step"':'')+'><span class="route-number">'+(i+1)+'</span><span class="route-symbol">'+(done?'✓':available?'◆':'🔒')+'</span><small>'+ (done?'Ukończona':available?(best?best+'/20':'Nowa'):'Zablokowana')+'</small></button>'
 }).join("");
 panel('<div class="rpg-head"><div><h2 class="dialogtitle">Szlak Łowcy</h2><p class="dialogcopy">200 plansz · każda po 20 fal. Pokonaj dwa bossy, aby odblokować następną.</p></div><span class="rpg-pill">'+profile.cleared.length+' / '+stages.length+'</span></div><div class="campaign-progress"><div class="progress"><i style="width:'+(profile.cleared.length/stages.length*100)+'%"></i></div><span>Najwyższa dostępna: '+(next+1)+'</span><button class="btn sub" id="goLatest">Wróć do najnowszej</button></div><div class="chapter-nav"><button class="btn sub" id="chapterPrev" '+(routeChapter===0?'disabled':'')+' aria-label="Poprzedni rozdział">‹</button><label><span>Rozdział</span><select id="chapterSelect">'+chapters.map((c,i)=>'<option value="'+i+'" '+(i===routeChapter?'selected':'')+'>'+(i+1)+'. '+c.name+' · '+(i*CHAPTER_SIZE+1)+'–'+((i+1)*CHAPTER_SIZE)+'</option>').join("")+'</select></label><button class="btn sub" id="chapterNext" '+(routeChapter===chapters.length-1?'disabled':'')+' aria-label="Następny rozdział">›</button></div><div class="route-scroller" id="routeScroller" style="--route-color:'+chapter.color+'" aria-label="Szlak od planszy 1 do 200, przewijaj w prawo"><div class="route-path">'+nodes+'</div></div><div class="route-legend"><span>✓ Ukończona</span><span>◆ Dostępna</span><span>🔒 Zablokowana</span><small>Przewiń w prawo</small></div><div class="stage-detail" style="--stage:'+stage.color+'"><div class="stage-heading"><div><b>Plansza '+(selectedStage+1)+' · '+stage.name+'</b><small>'+stage.subtitle+'</small></div><span class="rpg-pill">Trudność ×'+difficulty.hp.toFixed(2)+'</span></div><div class="stage-track"><span>1–9</span><strong>10 · '+stage.mini+'</strong><span>11–19</span><strong>20 · '+stage.boss+'</strong></div><div class="stage-rewards"><span><b>'+stageLootCount(selectedStage,first)+'</b> przedmioty</span><span><b>'+range.min+(range.max!==range.min?'–'+range.max:'')+'</b> poziom łupu</span><span><b>+'+bonus.gold+'</b> złoto za finał</span><span><b>+'+bonus.xp+'</b> XP za finał</span></div><div class="stage-loot">Szanse na przedmiot: <b class="legendary-text">'+(weights[4]/totalWeight*100).toFixed(1)+'% legendarny</b> · <b class="mythic-text">'+(weights[5]/totalWeight*100).toFixed(1)+'% mityczny</b>.'+(first?' Bonus za pierwsze ukończenie.':'')+'</div></div>'+(test?'<div class="test-banner">⚠ Test bossa: start od fali '+mods.startWave+'. Bez łupów, XP i odblokowań. <button id="fullRun" class="btn secondary">Wróć do pełnej wyprawy</button></div>':activeMods()?'<div class="save-mode-note">Mody aktywne · pełna wyprawa zapisuje postęp i nagrody.</div>':'<div class="save-mode-note">Pełna wyprawa · zapis nagród włączony.</div>')+(canRestoreOldRewards()?'<div class="recovery-banner"><span>Brakuje nagród z pierwszych dwóch plansz ze starej wersji?</span><button class="btn sub" id="restoreRewards">Odzyskaj brakujące nagrody</button></div>':'')+'<div class="rpg-actions"><button class="btn secondary" id="campaignBack">Obóz</button><button class="btn" id="campaignStart">'+(test?'Testuj bossa · ':'Rozpocznij planszę ')+(selectedStage+1)+'</button></div>',true);
 screen.querySelectorAll("[data-stage]").forEach(b=>b.onclick=()=>{let n=Number(b.dataset.stage);if(!isStageAvailable(n))return;selectedStage=n;campaign(true)});
 buttonBind("campaignBack",backToCamp);buttonBind("campaignStart",startRun);
 buttonBind("goLatest",()=>campaign());buttonBind("chapterPrev",()=>campaign(true,routeChapter-1));buttonBind("chapterNext",()=>campaign(true,routeChapter+1));
 $("chapterSelect").onchange=e=>campaign(true,Number(e.target.value));
 buttonBind("fullRun",()=>{mods.startWave=1;save("dh.mods.v1",mods);campaign(true)});
 buttonBind("restoreRewards",restorePrompt);
 const scroll=$("routeScroller"),el=Number.isInteger(chapterOverride)?scroll?.querySelector('[data-stage="'+start+'"]'):scroll?.querySelector('[aria-current="step"]');
 if(el)scroll.scrollLeft=Math.max(0,el.offsetLeft-(Number.isInteger(chapterOverride)?8:(scroll.clientWidth-el.offsetWidth)/2));
 if(scroll)scroll.onscroll=()=>{
  const nodes=[...scroll.querySelectorAll(".route-node")],center=scroll.scrollLeft+scroll.clientWidth/2;
  let index=nodes.findIndex(n=>n.offsetLeft+n.offsetWidth/2>=center);if(index<0)index=nodes.length-1;
  routeChapter=Math.floor(index/CHAPTER_SIZE);
  $("chapterSelect").value=String(routeChapter);$("chapterPrev").disabled=routeChapter===0;$("chapterNext").disabled=routeChapter===chapters.length-1;
 };
 updateSidebar();
}
function character(){
 if(!canManage())return;enterRPGState("character");let s=heroStats();
 panel('<div class="rpg-head"><div><h2 class="dialogtitle">Rozwój Łowcy</h2><p class="dialogcopy">Trwałe atrybuty postaci.</p></div><span class="rpg-pill">'+profile.points+' pkt do wydania</span></div><div class="character-level"><span class="level-emblem">'+profile.heroLevel+'</span><div><b>Poziom postaci '+profile.heroLevel+'</b><div class="progress hero-progress"><i style="width:'+clamp(profile.heroXP/heroXPNeeded(profile.heroLevel)*100,0,100)+'%"></i></div><small>'+profile.heroXP+' / '+heroXPNeeded(profile.heroLevel)+' XP do awansu</small></div></div><div class="attribute-grid">'+Object.entries(attributes).map(([k,a])=>'<div class="attribute"><span class="attribute-icon">'+a.icon+'</span><div><b>'+a.name+' · '+profile.attrs[k]+'</b><small>'+a.desc+' za punkt</small></div><button class="btn secondary" data-attribute="'+k+'" '+(profile.points?'':'disabled')+' aria-label="Rozwiń: '+a.name+'">+</button></div>').join("")+'</div><div class="hero-metrics"><span><b>'+s.hp+'</b> HP</span><span><b>'+s.damage.toFixed(1)+'</b> atak</span><span><b>'+s.rate.toFixed(2)+'</b> atak/s</span><span><b>'+Math.round(s.armor*100)+'%</b> odporność</span><span><b>'+Math.round(s.crit*100)+'%</b> krytyk</span><span><b>'+s.luck+'</b> szczęście</span></div><p class="dialogcopy footnote">Pokonuj wrogów i bossów podczas pełnych wypraw, również z modami, aby zdobywać XP. Każdy awans daje 1 punkt rozwoju.</p><div class="rpg-actions"><button class="btn secondary" id="charBack">Obóz</button><button class="btn" id="charGear">Ekwipunek</button></div>',true);
 screen.querySelectorAll("[data-attribute]").forEach(b=>b.onclick=()=>{if(profile.points>0){profile.points--;profile.attrs[b.dataset.attribute]++;persistRPG();character()}});buttonBind("charBack",menu);buttonBind("charGear",()=>inventory());updateSidebar()
}
function inventory(slot=inventorySlot){
 if(!canManage())return;let scroll=state==="inventory"?overlay.scrollTop:0;enterRPGState("inventory");inventorySlot=slot;
 const recent=new Set(profile.recentLoot||[]);let items=profile.inventory.filter(i=>slot==="all"||(slot==="recent"?recent.has(i.id):i.slot===slot)).sort((a,b)=>(Number(recent.has(b.id))-Number(recent.has(a.id)))||b.rarity-a.rarity||b.level-a.level);
 if(!items.some(i=>i.id===selectedItem)){selectedItem=(slot==="recent"||slot==="all"&&items.some(a=>recent.has(a.id))?items[0]?.id:slot!=="all"?equipped(slot)?.id:equipped("weapon")?.id)||items[0]?.id||null;let sel=items.find(a=>a.id===selectedItem);if(sel?.enchant)selectedEnchant=sel.enchant.type}
 let i=items.find(a=>a.id===selectedItem)||items[0], detail="";
 if(i){selectedItem=i.id;let r=rarities[i.rarity],same=i.enchant?.type===selectedEnchant,ec=enchantCost(i,selectedEnchant),en=enchantments[selectedEnchant];
 detail='<div class="gear-detail'+itemFrame(i)+'" style="--rare:'+r.color+'"><div class="detail-title">'+gearArt(i,i.slot,"detail-icon")+'<div><h3>'+i.name+'</h3><span style="color:'+r.color+'">'+r.name+' · poziom '+i.level+'/20</span><small>'+slots[i.slot].name+'</small></div></div><div class="itemstats">'+Object.entries(itemStats(i)).map(([k,v])=>'<span>'+displayStat(k,v)+'</span>').join("")+'</div>'+(i.enchant?'<div class="current-enchant" style="color:'+enchantments[i.enchant.type].color+'">'+enchantments[i.enchant.type].icon+' '+enchantments[i.enchant.type].name+' '+i.enchant.level+'/5 · '+enchantments[i.enchant.type].desc(i.enchant.level)+'</div>':'<div class="current-enchant">Bez zaklęcia</div>')+'<button class="btn full" id="equipGear" '+(profile.equipped[i.slot]===i.id?'disabled':'')+'>'+(profile.equipped[i.slot]===i.id?'Założony':'Załóż przedmiot')+'</button><div class="craft-grid"><button class="btn secondary" id="upgradeGear" '+(i.level>=20||profile.gold<upgradeCost(i)?'disabled':'')+'>'+(i.level>=20?'Maks. poziom':'Rozwiń · ◈ '+upgradeCost(i))+'</button><button class="btn secondary" id="rankGear" '+(i.rarity>=5||i.level<3||profile.gold<rankCost(i)?'disabled':'')+'>'+(i.rarity>=5?'Mityczny':i.level<3?'Ulepsz jakość · od poz. 3':'Ulepsz jakość · ◈ '+rankCost(i))+'</button></div><div class="enchant-field"><label for="enchantSelect">Zaklinanie</label><select id="enchantSelect">'+Object.entries(enchantments).map(([k,e])=>'<option value="'+k+'" '+(k===selectedEnchant?'selected':'')+'>'+e.icon+' '+e.name+'</option>').join("")+'</select><small style="color:'+en.color+'">'+en.desc(same?Math.min(5,i.enchant.level+1):1)+'</small><button class="btn secondary full" id="enchantGear" '+((same&&i.enchant.level>=5)||profile.gold<ec?'disabled':'')+'>'+(same&&i.enchant.level>=5?'Maks. zaklęcie':(same?'Wzmocnij zaklęcie':i.enchant?'Zastąp zaklęcie':'Zaklnij')+' · ◈ '+ec)+'</button></div></div>';
 }else detail='<p class="dialogcopy">Brak przedmiotów w tej kategorii.</p>';
 panel('<div class="rpg-head"><div><h2 class="dialogtitle">Ekwipunek &amp; kuźnia</h2><p class="dialogcopy">Wybierz przedmiot, rozwijaj jego poziom, jakość i zaklęcia.</p></div><div class="forge-head-actions"><span class="rpg-pill gold">◈ '+profile.gold+' złota</span><button class="btn sub" id="viewCatalogue">Katalog wyglądu</button></div></div>'+equipmentSlots()+'<div class="inventory-tabs"><button data-filter="all" class="'+(slot==="all"?'selected':'')+'">Wszystkie ('+profile.inventory.length+')</button>'+(recent.size?'<button data-filter="recent" class="'+(slot==="recent"?'selected':'')+'">Ostatni łup ('+recent.size+')</button>':'')+Object.keys(slots).map(k=>'<button data-filter="'+k+'" class="'+(slot===k?'selected':'')+'">'+slots[k].name+'</button>').join("")+'</div><div class="inventory-body"><div class="gear-list">'+(items.length?items.map(a=>itemCard(a)).join(""):'<small>Brak przedmiotów</small>')+'</div>'+detail+'</div><div class="rarity-legend">'+rarities.map(r=>'<span style="--rare:'+r.color+'">'+r.name+'</span>').join("")+'</div><div class="rpg-actions"><button class="btn secondary" id="gearBack">Obóz</button><button class="btn sub" id="gearChar">Postać RPG</button></div>',true);
 screen.querySelectorAll("[data-filter],[data-slot]").forEach(b=>b.onclick=()=>{inventory(b.dataset.filter||b.dataset.slot)});
 screen.querySelectorAll("[data-item]").forEach(b=>b.onclick=()=>{selectedItem=b.dataset.item;let it=profile.inventory.find(x=>x.id===selectedItem);if(it?.enchant)selectedEnchant=it.enchant.type;inventory(slot)});
 if(i){buttonBind("equipGear",()=>{equipItem(i);inventory(slot)});buttonBind("upgradeGear",()=>{upgradeItem(i);inventory(slot)});buttonBind("rankGear",()=>{rankItem(i);inventory(slot)});buttonBind("enchantGear",()=>{enchantItem(i,selectedEnchant);inventory(slot)});$("enchantSelect").onchange=e=>{selectedEnchant=e.target.value;inventory(slot)}}
 buttonBind("gearBack",menu);buttonBind("gearChar",character);buttonBind("viewCatalogue",()=>gearCatalogue(i?artType(i):catalogueType));overlay.scrollTop=scroll;updateSidebar()
}

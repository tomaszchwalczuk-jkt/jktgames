"use strict";
// Socketed stones are unique inventory objects. Their IDs are referenced by exactly one socket.
const STONE_TYPES={
 magic:{name:"Kamień magiczny",bonus:10,color:"#ae91fa",dark:"#543485",light:"#eeccff"},
 emerald:{name:"Szmaragd",bonus:20,color:"#56e2a2",dark:"#126443",light:"#b2ffe3"},
 ruby:{name:"Rubin",bonus:30,color:"#ff7191",dark:"#8a213d",light:"#ffc4d4"},
 diamond:{name:"Diament",bonus:40,color:"#a6eaff",dark:"#4274ac",light:"#f7ffff"}
};
const STONE_LEVEL_MAX=20;
const SOCKET_COUNTS=[0,0,1,2,3,4];
function socketCount(i){return SOCKET_COUNTS[i?.rarity]||0}
function stoneBonus(stone){return stone&&STONE_TYPES[stone.kind]?STONE_TYPES[stone.kind].bonus+stone.level-1:0}
function makeStone(kind,level=1,id="s_"+itemId().slice(2)){return {id,kind,level}}
function cleanStoneList(list,max=10000){
 const out=[],seen=new Set();for(const s of Array.isArray(list)?list.slice(0,max):[]){
  if(!s||typeof s.id!=="string"||!/^[-a-zA-Z0-9_.]{1,90}$/.test(s.id)||seen.has(s.id)||!Object.hasOwn(STONE_TYPES,s.kind)||!Number.isInteger(s.level)||s.level<1||s.level>STONE_LEVEL_MAX)continue;
  seen.add(s.id);out.push({id:s.id,kind:s.kind,level:s.level});
 }return out
}
function normalizeGemData(p){
 p.stones=cleanStoneList(p.stones);
 const known=new Set(p.stones.map(s=>s.id)),used=new Set();
 for(const item of p.inventory){
  const original=Array.isArray(item.sockets)?item.sockets:[];
  item.sockets=Array.from({length:socketCount(item)},(_,n)=>{
   const id=original[n];if(typeof id!=="string"||!known.has(id)||used.has(id))return null;
   used.add(id);return id
  })
 }
 p.recentStones=[...new Set((Array.isArray(p.recentStones)?p.recentStones:[]).filter(id=>known.has(id)))].slice(0,100);
 return p
}
let cachedStoneList=null,stoneIndex=new Map();
function stoneById(id){
 if(!id)return null;
 if(cachedStoneList!==profile.stones){cachedStoneList=profile.stones;stoneIndex=new Map((profile.stones||[]).map(s=>[s.id,s]))}
 return stoneIndex.get(id)||null
}
function socketedIds(){return new Set(profile.inventory.flatMap(i=>i.sockets||[]).filter(Boolean))}
function freeStones(){const used=socketedIds();return profile.stones.filter(s=>!used.has(s.id))}
function socketBonus(i){return (i?.sockets||[]).slice(0,socketCount(i)).reduce((total,id)=>total+stoneBonus(stoneById(id)),0)}
function socketStone(itemId,index,stoneId){
 if(!canManage())return false;
 const item=profile.inventory.find(i=>i.id===itemId),stone=stoneById(stoneId);
 if(!item||!stone||!Number.isInteger(index)||index<0||index>=socketCount(item)||item.sockets[index]||socketedIds().has(stoneId))return false;
 item.sockets[index]=stoneId;persistRPG();return true
}
function unsocketStone(itemId,index){
 if(!canManage())return false;const i=profile.inventory.find(x=>x.id===itemId);
 if(!i||!Number.isInteger(index)||index<0||index>=socketCount(i)||!i.sockets[index])return false;
 i.sockets[index]=null;persistRPG();return true
}
function fuseStones(targetId,materialId){
 if(!canManage()||targetId===materialId)return false;
 const a=stoneById(targetId),b=stoneById(materialId),used=socketedIds();
 if(!a||!b||used.has(a.id)||used.has(b.id)||a.kind!==b.kind||a.level+b.level>STONE_LEVEL_MAX)return false;
 a.level+=b.level;profile.stones=profile.stones.filter(s=>s.id!==b.id);profile.recentStones=profile.recentStones.filter(id=>id!==b.id);persistRPG();return true
}
// One level-1 stone per actual boss kill, weighted by difficulty / luck. Test shortcuts never award stones.
function rollBossStone(type,stage,luck,mult=1){
 const weights=type==="boss"?[40,36,19,5]:[65,25,9,1];
 const factor=1+Math.min(4,Math.max(0,stage)*.018+Math.max(0,luck)*.015);
 const adjusted=boostedDropWeights(weights.map((w,i)=>w*Math.pow(factor,i*.64)),mult);
 let roll=Math.random()*adjusted.reduce((a,b)=>a+b,0),rank=0;
 for(;rank<adjusted.length-1;rank++){roll-=adjusted[rank];if(roll<0)break}
 return makeStone(Object.keys(STONE_TYPES)[rank]);
}
function addStoneLoot(stones){
 const ids=new Set(profile.stones.map(s=>s.id)),fresh=cleanStoneList(stones,40).filter(s=>!ids.has(s.id));
 if(!fresh.length)return [];
 profile.stones=[...profile.stones,...fresh];profile.recentStones=fresh.map(s=>s.id);return fresh
}
function rankMaterialCount(i){return i.rarity>=5?0:i.rarity<3?1:2}
function materialCandidates(i){
 const equippedIds=new Set(Object.values(profile.equipped));
 return profile.inventory.filter(m=>m.id!==i.id&&m.rarity===i.rarity&&!equippedIds.has(m.id)).sort((a,b)=>equipmentRating(a)-equipmentRating(b)||a.level-b.level);
}
function rankItem(i,materialIds){
 if(!canManage()||!i||i.rarity>=5||!Array.isArray(materialIds)||profile.inventory.find(x=>x.id===i.id)!==i)return false;
 const required=rankMaterialCount(i),unique=new Set(materialIds),available=new Set(materialCandidates(i).map(x=>x.id));
 if(materialIds.length!==required||unique.size!==required||materialIds.some(id=>!available.has(id)))return false;
 // The target preserves its level, enchantment and stones; gems in sacrificed gear become free.
 profile.inventory=profile.inventory.filter(x=>!unique.has(x.id));
 profile.recentLoot=profile.recentLoot.filter(id=>!unique.has(id));
 i.rarity++;while(i.sockets.length<socketCount(i))i.sockets.push(null);
 persistRPG();return true
}
function stoneIcon(kind,size=""){
 const t=STONE_TYPES[kind];return t?'<span class="stone-icon stone-'+kind+' '+size+'" style="--stone:'+t.color+';--stone-dark:'+t.dark+';--stone-light:'+t.light+'" aria-hidden="true"><i></i></span>':'<span class="stone-empty" aria-hidden="true">+</span>'
}
function stoneLabel(s){return STONE_TYPES[s.kind].name+' · poz. '+s.level+' · +'+stoneBonus(s)+'%'}
function stoneRow(s,extra=""){
 return '<span class="stone-row">'+stoneIcon(s.kind)+'<span><b>'+STONE_TYPES[s.kind].name+'</b><small>Poziom '+s.level+'/20 · <strong>+'+stoneBonus(s)+'%</strong>'+extra+'</small></span></span>'
}
function socketStrip(i,showLocked=false){
 const count=socketCount(i);
 if(!count)return showLocked?'<div class="socket-strip locked-sockets"><span class="socket-mini empty">🔒</span><small>Gniazdo od jakości Ulepszony</small></div>':'';
 let filled=0;const mini=Array.from({length:count},(_,n)=>{const s=stoneById(i.sockets?.[n]);if(s)filled++;return '<span class="socket-mini '+(s?'filled':'empty')+'" title="'+(s?stoneLabel(s):'Puste gniazdo')+'">'+(s?stoneIcon(s.kind,"tiny"):'+')+'</span>'}).join("");
 return '<span class="socket-strip">'+mini+'<small>'+filled+'/'+count+(filled?' · +'+socketBonus(i)+'%':'')+'</small></span>'
}
function stoneRewardsBlock(stones){
 if(!stones?.length)return "";
 return '<div class="stone-loot"><h3>Kamienie zdobyte z bossów</h3><div class="stone-rewards">'+stones.map(s=>'<div class="stone-reward">'+stoneRow(s)+'</div>').join("")+'</div></div>'
}
let forgeTab="sockets",forgeItemId=null,forgeIndex=0,forgeStoneId=null,mergeTargetId=null,mergeMaterialId=null,stoneFilter="all",stoneNotice="";
function forgeStoneChoices(list,selected,attribute){
 if(!list.length)return '<p class="forge-empty">Brak wolnych kamieni w tej kategorii. Zdobywaj je z bossów na falach 10. i 20.</p>';
 return list.map(s=>'<button class="stone-choice'+(s.id===selected?' selected':'')+'" '+attribute+'="'+s.id+'">'+stoneRow(s,profile.recentStones.includes(s.id)?' · NOWY':'')+'</button>').join("")
}
function openStoneForge(tab="sockets",itemId=null){
 if(!canManage())return;
 const same=state==="inventory"&&screen.querySelector(".forge-heading")&&forgeTab===tab;const scroll=same?overlay.scrollTop:0,lists=same?Array.from(screen.querySelectorAll(".stone-inventory"),el=>el.scrollTop):[];
 enterRPGState("inventory");forgeTab=tab==="merge"?"merge":"sockets";
 if(itemId&&itemId!==forgeItemId){forgeItemId=itemId;forgeIndex=0;forgeStoneId=null;stoneNotice=""}
 const used=socketedIds(),free=freeStones(),total=profile.stones.length;
 const header='<div class="rpg-head forge-heading"><div><h2 class="dialogtitle">Kuźnia kamieni</h2><p class="dialogcopy">Osadzaj kamienie w gniazdach i łącz je do poziomu 20.</p></div><span class="rpg-pill">'+total+' kamieni · '+free.length+' wolnych</span></div><div class="stone-types">'+Object.entries(STONE_TYPES).map(([k,t])=>'<div class="stone-type">'+stoneIcon(k)+'<div><b>'+t.name+'</b><small>+'+t.bonus+'% / poz. 1 · '+profile.stones.filter(s=>s.kind===k).length+' szt.</small></div></div>').join("")+'</div><div class="forge-tabs"><button id="forgeSockets" class="btn '+(forgeTab==="sockets"?'':'secondary')+'">Gniazda</button><button id="forgeMerge" class="btn '+(forgeTab==="merge"?'':'secondary')+'">Łączenie kamieni</button></div>';
 let contents="";
 if(forgeTab==="sockets"){
  const list=profile.inventory.slice().sort((a,b)=>socketCount(b)-socketCount(a)||Number(profile.equipped[b.slot]===b.id)-Number(profile.equipped[a.slot]===a.id)||equipmentRating(b)-equipmentRating(a));
  let item=list.find(i=>i.id===forgeItemId)||list.find(i=>socketCount(i)>0)||list.find(i=>i.id===profile.equipped.weapon)||list[0];
  if(item)forgeItemId=item.id;
  const count=socketCount(item);forgeIndex=clamp(forgeIndex,0,Math.max(0,count-1));const current=count?stoneById(item.sockets[forgeIndex]):null;
  if(!free.some(s=>s.id===forgeStoneId))forgeStoneId=null;
  const candidate=free.find(s=>s.id===forgeStoneId),filtered=free.filter(s=>stoneFilter==="all"||s.kind===stoneFilter).sort((a,b)=>stoneBonus(b)-stoneBonus(a));
  const options=list.map(i=>'<option value="'+i.id+'" '+(i.id===forgeItemId?'selected':'')+'>'+i.name+' · '+rarityName(i)+' · poz. '+i.level+' · '+socketCount(i)+' gniazd'+(profile.equipped[i.slot]===i.id?' (założony)':'')+'</option>').join("");
  contents='<div class="stone-workspace"><section class="forge-box"><label for="socketItemSelect">Przedmiot do osadzenia</label><select id="socketItemSelect">'+options+'</select>'+(item?'<div class="socket-item-head" style="--rare:'+rarities[item.rarity].color+'">'+gearArt(item,item.slot,"detail-icon")+'<div><b>'+item.name+'</b><small>'+rarityName(item)+' · poz. '+item.level+'</small><strong class="upgrade-positive">+'+socketBonus(item)+'% z kamieni</strong></div></div>':'')+(count?'<div class="socket-grid">'+Array.from({length:count},(_,n)=>{const s=stoneById(item.sockets[n]);return '<button class="socket-button '+(n===forgeIndex?'selected':'')+(s?' filled':'')+'" data-socket="'+n+'" aria-label="Gniazdo '+(n+1)+' '+(s?stoneLabel(s):'puste')+'">'+(s?stoneIcon(s.kind,"large"):'<span class="empty-socket-plus">＋</span>')+'<small>Gniazdo '+(n+1)+'</small><b>'+(s?'+'+stoneBonus(s)+'%':'Puste')+'</b></button>'}).join("")+'</div><div class="socket-action">'+(current?'<div>'+stoneRow(current)+'</div><button id="removeSocket" class="btn secondary full">Wyjmij kamień</button>':'<p class="dialogcopy">'+(candidate?'Po osadzeniu: +'+(socketBonus(item)+stoneBonus(candidate))+'% podstawowych statystyk przedmiotu.':'Wybierz wolny kamień z sakwy.')+'</p><button id="insertSocket" class="btn full" '+(!candidate?'disabled':'')+'>Osadź w gnieździe '+(forgeIndex+1)+'</button>')+'</div>':'<div class="forge-empty"><b>Brak gniazd</b><p>Ulepsz jakość do Ulepszony, aby odblokować pierwsze gniazdo.</p><button id="socketRank" class="btn secondary">Scal przedmiot</button></div>')+'</section><section class="forge-box"><div class="forge-box-title"><b>Sakwa kamieni</b><span>'+free.length+' wolnych</span></div><label for="stoneFilter">Rodzaj kamienia</label><select id="stoneFilter"><option value="all">Wszystkie</option>'+Object.entries(STONE_TYPES).map(([k,t])=>'<option value="'+k+'" '+(k===stoneFilter?'selected':'')+'>'+t.name+'</option>').join("")+'</select><div class="stone-inventory">'+forgeStoneChoices(filtered,forgeStoneId,"data-stone")+'</div><small>Osadzone kamienie można wyjąć bez kosztów. Premie z gniazd sumują się.</small></section></div>';
  if(item&&count){contents+='<div class="forge-stat-preview"><b>Statystyki tego przedmiotu</b><div class="itemstats">'+Object.entries(itemStats(item)).map(([k,v])=>'<span>'+displayStat(k,v)+'</span>').join("")+'</div></div>'}
 }else{
  const ordered=free.slice().sort((a,b)=>stoneBonus(b)-stoneBonus(a));
  if(!ordered.some(s=>s.id===mergeTargetId))mergeTargetId=ordered[0]?.id||null;
  const target=ordered.find(s=>s.id===mergeTargetId),compatible=ordered.filter(s=>target&&s.id!==target.id&&s.kind===target.kind&&s.level+target.level<=STONE_LEVEL_MAX);
  if(!compatible.some(s=>s.id===mergeMaterialId))mergeMaterialId=null;
  const material=compatible.find(s=>s.id===mergeMaterialId),sum=target&&material?target.level+material.level:0;
  contents='<div class="forge-box merge-guide"><b>Zasady łączenia</b><span>Poziomy sumują się. Kamień materiałowy znika; maksymalny poziom 20. Można łączyć tylko wolne kamienie tego samego rodzaju.</span></div><div class="stone-workspace"><section class="forge-box"><div class="forge-box-title"><b>1. Kamień rozwijany</b></div><div class="stone-inventory">'+forgeStoneChoices(ordered,mergeTargetId,"data-merge-target")+'</div></section><section class="forge-box"><div class="forge-box-title"><b>2. Kamień materiałowy</b></div><div class="stone-inventory">'+(compatible.length?forgeStoneChoices(compatible,mergeMaterialId,"data-merge-material"):'<p class="forge-empty">Brak pasującego kamienia. Rodzaj musi być identyczny, a suma poziomów nie może przekroczyć 20.</p>')+'</div></section></div><div class="merge-result"><div>'+(target?stoneRow(target):'<small>Wybierz kamień</small>')+'</div><b>+</b><div>'+(material?stoneRow(material):'<small>Wybierz materiał</small>')+'</div><b>→</b><div>'+(sum?stoneRow({...target,level:sum}):'<small>Wynik</small>')+'</div></div><button class="btn full" id="mergeStones" '+(!sum?'disabled':'')+'>Połącz kamienie'+(sum?' · poziom '+sum:'')+'</button>';
 }
 panel(header+contents+'<p class="forge-notice stone-notice" role="status">'+stoneNotice+'</p><div class="rpg-actions"><button class="btn secondary" id="forgeGear">Kuźnia przedmiotów</button><button class="btn sub" id="forgeHome">Obóz</button></div>',true);
 buttonBind("forgeSockets",()=>{stoneNotice="";openStoneForge("sockets")});buttonBind("forgeMerge",()=>{stoneNotice="";openStoneForge("merge")});buttonBind("forgeGear",()=>inventory(inventorySlot,true));buttonBind("forgeHome",menu);
 if(forgeTab==="sockets"){
  $("socketItemSelect").onchange=e=>{stoneNotice="";openStoneForge("sockets",e.target.value)};
  $("stoneFilter").onchange=e=>{stoneFilter=e.target.value;forgeStoneId=null;openStoneForge("sockets")};
  screen.querySelectorAll("[data-socket]").forEach(b=>b.onclick=()=>{forgeIndex=Number(b.dataset.socket);stoneNotice="";openStoneForge("sockets")});
  screen.querySelectorAll("[data-stone]").forEach(b=>b.onclick=()=>{forgeStoneId=b.dataset.stone;stoneNotice="";openStoneForge("sockets")});
  buttonBind("insertSocket",()=>{if(socketStone(forgeItemId,forgeIndex,forgeStoneId)){stoneNotice=saveProblem?"⚠ Osadzono, ale zapis nieudany. Ponów zapis.":"✓ Kamień osadzony.";forgeStoneId=null}openStoneForge("sockets")});
  buttonBind("removeSocket",()=>{if(unsocketStone(forgeItemId,forgeIndex))stoneNotice=saveProblem?"⚠ Wyjęto, ale zapis nieudany.":"✓ Kamień wrócił do sakwy.";openStoneForge("sockets")});
  buttonBind("socketRank",()=>openRankForge(forgeItemId));
 }else{
  screen.querySelectorAll("[data-merge-target]").forEach(b=>b.onclick=()=>{mergeTargetId=b.dataset.mergeTarget;mergeMaterialId=null;stoneNotice="";openStoneForge("merge")});
  screen.querySelectorAll("[data-merge-material]").forEach(b=>b.onclick=()=>{mergeMaterialId=b.dataset.mergeMaterial;stoneNotice="";openStoneForge("merge")});
  buttonBind("mergeStones",()=>{if(fuseStones(mergeTargetId,mergeMaterialId)){stoneNotice=saveProblem?"⚠ Połączono, ale zapis nieudany.":"✓ Kamień wzmocniony do poziomu "+stoneById(mergeTargetId).level+".";mergeMaterialId=null}openStoneForge("merge")})
 }
 overlay.scrollTop=scroll;screen.querySelectorAll(".stone-inventory").forEach((el,n)=>el.scrollTop=lists[n]||0);updateSidebar()
}
let rankTargetId=null,rankChosen=new Set();
function openRankForge(id,keep=false){
 if(!canManage())return;
 const target=profile.inventory.find(i=>i.id===id);if(!target)return inventory();
 const scroll=keep?overlay.scrollTop:0,listScroll=keep?(screen.querySelector(".rank-materials")?.scrollTop||0):0;
 enterRPGState("inventory");if(!keep||rankTargetId!==id){rankTargetId=id;rankChosen=new Set()}
 const need=rankMaterialCount(target),candidates=materialCandidates(target),available=new Set(candidates.map(i=>i.id));
 rankChosen=new Set([...rankChosen].filter(x=>available.has(x)).slice(0,need));
 const selected=rankChosen.size,next=rarities[Math.min(5,target.rarity+1)];
 const list=candidates.map(i=>'<label class="rank-material '+(rankChosen.has(i.id)?"selected":"")+'"><input type="checkbox" data-material="'+i.id+'" '+(rankChosen.has(i.id)?"checked":"")+' '+(!rankChosen.has(i.id)&&selected>=need?'disabled':'')+'><span class="rank-art">'+gearArt(i,i.slot)+'</span><span><b>'+i.name+'</b><small>'+slots[i.slot].name+' · poz. '+i.level+(i.enchant?' · Zaklęcie '+i.enchant.level:'')+(socketBonus(i)?' · Kamienie wrócą do sakwy':'')+'</small></span></label>').join("");
 panel('<div class="rpg-head"><div><h2 class="dialogtitle">Scalanie przedmiotów</h2><p class="dialogcopy">Podnieś jakość, poświęcając wyposażenie tej samej rangi.</p></div><button class="btn sub" id="rankBack">Kuźnia</button></div><div class="rank-evolution"><div class="rank-current" style="--rare:'+rarities[target.rarity].color+'">'+gearArt(target,target.slot,"detail-icon")+'<div><b>'+target.name+'</b><small>'+rarityName(target)+' · poz. '+target.level+'</small>'+socketStrip(target,true)+'</div></div><span class="rank-arrow">→</span><div class="rank-result" style="--rare:'+next.color+'"><b>'+next.name+'</b><small>Poziom '+target.level+' · '+socketCount({...target,rarity:Math.min(5,target.rarity+1)})+' gniazd</small></div></div>'+(need?'<div class="forge-box"><div class="forge-box-title"><b>Wybierz '+need+' '+(need===1?'przedmiot':'przedmioty')+' materiałowe</b><span>'+selected+'/'+need+'</span></div><p class="dialogcopy">Łącznie: '+(need+1)+' przedmioty rangi '+rarityName(target)+'. Założone przedmioty są chronione. Materiał znika, a jego kamienie wracają do sakwy. Poziom, zaklęcie i kamienie przedmiotu docelowego pozostają.</p><div class="rank-materials">'+(list||'<p class="forge-empty">Brak wolnych przedmiotów tej rangi.</p>')+'</div><button class="btn full" id="confirmRank" '+(selected!==need?'disabled':'')+'>Poświęć '+need+' i awansuj do: '+next.name+'</button></div>':'<p class="forge-empty">Ten przedmiot osiągnął najwyższą jakość.</p>')+'<div class="rpg-actions"><button class="btn sub" id="rankHome">Obóz</button></div>',true);
 screen.querySelectorAll("[data-material]").forEach(b=>b.onchange=()=>{if(b.checked){if(rankChosen.size<need)rankChosen.add(b.dataset.material)}else rankChosen.delete(b.dataset.material);openRankForge(id,true)});
 buttonBind("confirmRank",()=>{if(rankItem(target,[...rankChosen])){selectedItem=target.id;forgeNotice=saveProblem?"⚠ Awansowano, ale zapis nieudany. Ponów zapis.":"✓ Awans jakości: "+rarityName(target)+". Gniazda: "+socketCount(target)+".";inventory(target.slot,true)}});
 buttonBind("rankBack",()=>inventory(target.slot,true));buttonBind("rankHome",menu);overlay.scrollTop=scroll;const listEl=screen.querySelector(".rank-materials");if(listEl)listEl.scrollTop=listScroll;updateSidebar()
}

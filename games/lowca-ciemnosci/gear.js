"use strict";
// Presentation only: item art and the forge's read-only visual catalogue.
const gearTypes = [
 ["bow","Łuki"],["staff","Kostury"],["twin","Ostrza"],["helmet","Hełmy"],
 ["armor","Zbroje"],["gloves","Rękawice"],["pants","Spodnie"],["boots","Buty"]
];
let catalogueType="bow", catalogueLevel=1;
function artType(i){
 const k=i.slot==="weapon"?i.kind:i.slot;
 return gearTypes.some(t=>t[0]===k)?k:"bow";
}
function gearArt(i,slot="weapon",extraClass=""){
 if(!i)return '<span class="gear-art gear-empty '+extraClass+'" aria-hidden="true"><span class="empty-diamond"></span></span>';
 const set=relic(i);
 if(set)extraClass+=" relic-icon relic-"+i.setId;
 const type=artType(i), rarity=Math.max(0,Math.min(5,Math.trunc(Number(i.rarity)||0))),
 level=Math.max(1,Math.min(20,Math.trunc(Number(i.level)||1))), quality=rarities[rarity],
 forge=Math.floor(level/5), et=i.enchant&&enchantments[i.enchant.type], variation=i.slot==="weapon"?0:Math.max(0,slots[i.slot]?.names.indexOf(i.name)||0);
 const effects=rarity>=4?'<span class="gear-aura"></span><span class="gear-mist"></span><span class="gear-sparks"><i></i><i></i><i></i><i></i><i></i></span><span class="gear-flare"></span>':'';
 const marks=forge?'<span class="forge-lines"></span><span class="forge-pips" aria-hidden="true">'+Array.from({length:4},(_,j)=>'<i'+(j<forge?' class="lit"':'')+'></i>').join("")+'</span>':'';
 return '<span class="gear-art quality-'+rarity+' forge-'+forge+' variant-'+variation+' '+extraClass+'" style="--rare:'+(set?.color||quality.color)+';--enchant:'+(et?et.color:quality.color)+'" aria-hidden="true"><span class="gear-image">'+(set?'<span class="relic-art" style="background-position:'+relicSlots.indexOf(i.slot)*20+'% '+set.row*100+'%"></span>':'<img src="gear/'+type+'-'+rarity+'.webp" alt="" draggable="false">')+'</span>'+effects+marks+(et?'<span class="gear-enchant-jewel"></span>':'')+'</span>';
}
function itemFrame(i){return i?" quality-frame-"+Math.max(0,Math.min(5,Math.trunc(i.rarity))):""}
function gearCatalogue(type=catalogueType,fromCamp=false){
 if(!canManage())return;
 enterRPGState("inventory");catalogueType=gearTypes.some(t=>t[0]===type)?type:"bow";
 const slot=["bow","staff","twin"].includes(catalogueType)?"weapon":catalogueType;
 const label=gearTypes.find(t=>t[0]===catalogueType)[1];
 const previewName=slot==="weapon"?weapons[catalogueType].name:slots[slot].names[0];
 function cards(){return rarities.map((r,n)=>{let item={slot,kind:catalogueType,rarity:n,level:catalogueLevel,name:previewName,enchant:null};return '<div class="catalogue-card'+itemFrame(item)+'" style="--rare:'+r.color+'">'+gearArt(item,slot,"catalogue-art")+'<b>'+r.name+'</b><small>'+previewName+' · poz. '+catalogueLevel+'</small></div>'}).join("")}
 panel('<div class="rpg-head"><div><h2 class="dialogtitle">Księga uzbrojenia</h2><p class="dialogcopy">Porównaj wygląd wszystkich jakości. Podgląd nie przyznaje przedmiotów.</p></div><button class="btn secondary" id="catalogueBack">'+(fromCamp?'Obóz':'Wróć do wyposażenia')+'</button></div><div class="catalogue-controls"><label>Rodzaj przedmiotu<select id="catalogueType">'+gearTypes.map(([k,n])=>'<option value="'+k+'" '+(k===catalogueType?'selected':'')+'>'+n+'</option>').join("")+'</select></label><label>Poziom: <b id="catalogueLevelText">'+catalogueLevel+'</b><input type="range" min="1" max="20" value="'+catalogueLevel+'" id="catalogueLevel"></label></div><div class="catalogue-grid" id="catalogueGrid" aria-label="'+label+' – porównanie jakości">'+cards()+'</div><p class="catalogue-note">Rozwój poziomu dodaje oznaczenia kunsztu co 5 poziomów. Zmiana jakości odkrywa kolejny projekt uzbrojenia.</p><div id="uniqueArms" class="unique-arms">'+relicBook(true)+'</div>',true);
 buttonBind("catalogueBack",fromCamp?menu:()=>inventory(inventorySlot));
 $("catalogueType").onchange=e=>gearCatalogue(e.target.value,fromCamp);
 $("catalogueLevel").oninput=e=>{catalogueLevel=Number(e.target.value);$("catalogueLevelText").textContent=catalogueLevel;$("catalogueGrid").innerHTML=cards();$("uniqueArms").innerHTML=relicBook(true)};
 updateSidebar()
}

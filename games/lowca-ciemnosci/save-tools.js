"use strict";
// Portable local save for moving between the old page, JKT Games and devices.
const SAVE_FORMAT="jkt-dark-hunter-save-v2";
const OLD_SAVE_FORMAT="jkt-dark-hunter-save-v1";
function validatePortableSave(text){
 if(typeof text!=="string"||text.length>2_000_000)throw Error("Plik jest zbyt duży.");
 let obj;try{obj=JSON.parse(text)}catch{throw Error("Nieprawidłowy plik JSON.")}
 if(![SAVE_FORMAT,OLD_SAVE_FORMAT].includes(obj?.format)||!obj.profile||typeof obj.profile!=="object")throw Error("To nie jest zapis Łowcy Ciemności.");
 const p=obj.profile;
 if(p.stones!=null&&(!Array.isArray(p.stones)||p.stones.length>10000))throw Error("Nieprawidłowa sakwa kamieni.");
 const num=(v,max=1e9)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 if(!Array.isArray(p.inventory)||!p.inventory.length||p.inventory.length>6000)throw Error("Nieprawidłowy ekwipunek.");
 const inventory=[],ids=new Set();
 for(const it of p.inventory){
  if(!it||!Object.hasOwn(slots,it.slot)||typeof it.id!=="string"||!/^[-a-zA-Z0-9_.]{1,90}$/.test(it.id)||ids.has(it.id))throw Error("Nieprawidłowy przedmiot.");
  ids.add(it.id);let slot=it.slot,kind=slot==="weapon"&&Object.hasOwn(weapons,it.kind)?it.kind:slot==="weapon"?"bow":null;
  let name=slot==="weapon"?weapons[kind].name:slots[slot].names.includes(it.name)?it.name:slots[slot].names[0];
  const item={id:it.id,slot,rarity:num(it.rarity,5),level:Math.max(1,num(it.level,20)),name,enchant:null,sockets:Array.isArray(it.sockets)?it.sockets.slice(0,4):[]};
  if(kind)item.kind=kind;
  if(item.rarity===5&&typeof it.setId==="string"&&Object.hasOwn(relicSets,it.setId))bindRelic(item,it.setId);
  if(it.enchant&&Object.hasOwn(enchantments,it.enchant.type))item.enchant={type:it.enchant.type,level:Math.max(1,num(it.enchant.level,5))};
  inventory.push(item)
 }
 const equippedSet={};for(const k of Object.keys(slots)){let item=inventory.find(i=>i.id===p.equipped?.[k]&&i.slot===k);if(item)equippedSet[k]=item.id}
 const cleared=[...new Set((Array.isArray(p.cleared)?p.cleared:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<stages.length))];
 const bestWaves={};for(const [k,v] of Object.entries(p.bestWaves||{})){const n=Number(k);if(Number.isInteger(n)&&n>=0&&n<stages.length)bestWaves[n]=num(v,20)}
 return normalizeGemData({bestiary:cleanBestiary(p.bestiary),souls:num(p.souls),gold:num(p.gold),record:num(p.record),damage:num(p.damage,100000),life:num(p.life,100000),
  heroLevel:Math.max(1,num(p.heroLevel,10000)),heroXP:num(p.heroXP,100000000),points:num(p.points,100000),
  attrs:Object.fromEntries(Object.keys(attributes).map(k=>[k,num(p.attrs?.[k],100000)])),
  inventory,equipped:equippedSet,cleared,bestWaves,recentLoot:(Array.isArray(p.recentLoot)?p.recentLoot:[]).filter(id=>ids.has(id)).slice(0,100),
  recoveryV05:p.recoveryV05===true,suspendedRun:validateCheckpoint(p.suspendedRun),stones:p.stones,recentStones:p.recentStones});
}
function openSaveTools(){
 if(!canManage())return;
 enterRPGState("inventory");let pending=null;
 panel('<h2 class="dialogtitle">Zapis gry</h2><p class="dialogcopy">Postęp zapisuje się lokalnie i od początku każdej fali. Na jktgames.pl możesz dodatkowo zapisać go na swoim koncie.</p>'+cloudPanel()+'<div class="panelbox transfer-panel"><p><b>Poziom '+profile.heroLevel+'</b> · '+profile.cleared.length+'/200 plansz · '+profile.inventory.length+' przedmiotów</p><button class="btn full" id="exportSave">Pobierz kopię zapisu (.json)</button><label for="importFile">Wczytaj zapis z pliku</label><input id="importFile" type="file" accept=".json,application/json"><p id="transferStatus" role="status" class="dialogcopy">Import wymaga osobnego potwierdzenia. Dotychczasowy zapis zostanie zastąpiony.</p><button class="btn secondary full" id="confirmImport" disabled>Potwierdź import</button></div><div class="rpg-actions"><button class="btn sub" id="saveToolsBack">Obóz</button></div>',true);
 buttonBind("saveToolsBack",menu);bindCloudPanel();
 buttonBind("exportSave",()=>{const blob=new Blob([JSON.stringify({format:SAVE_FORMAT,profile},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Lowca_Ciemnosci_zapis.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);$("transferStatus").textContent="Kopia zapisu przygotowana do pobrania."});
 $("importFile").onchange=async e=>{pending=null;$("confirmImport").disabled=true;const f=e.target.files?.[0];if(!f)return;
  try{if(f.size>2_000_000)throw Error("Plik jest zbyt duży.");const candidate=validatePortableSave(await f.text());if(state!=="inventory"||!$("confirmImport"))return;pending=candidate;$("transferStatus").textContent="Zapis: poziom "+candidate.heroLevel+", "+candidate.cleared.length+" ukończonych plansz, "+candidate.inventory.length+" przedmiotów. Potwierdź zastąpienie bieżącego zapisu.";$("confirmImport").disabled=false}catch(err){$("transferStatus").textContent=err.message}
 };
 buttonBind("confirmImport",()=>{if(!pending)return;if(!save("dh.profile.pre-import.v1",profile)){$("transferStatus").textContent="Nie można utworzyć kopii bezpieczeństwa. Import anulowany; dotychczasowy zapis pozostał.";return}let old=profile;profile=pending;initRPG();
  if(saveProblem){profile=old;initRPG();$("transferStatus").textContent="Nie udało się zapisać importu. Dotychczasowy zapis zachowano.";return}
  pending=null;menu();toast("ZAPIS GRY ZAIMPORTOWANY");
 });updateSidebar()
}



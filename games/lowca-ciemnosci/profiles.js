"use strict";
// One atomic local bundle. The old primary save remains a fallback and is never
// overwritten by another hero. Cloud keeps its original top-level profile.
const PROFILE_BUNDLE="dh.profiles.v1", MAIN_HERO="main", MAX_HEROES=8;
function freshHero(){return {souls:0,record:0,damage:0,life:0}}
function readHeroBundle(legacy){
 const b=load(PROFILE_BUNDLE,null);
 if(b&&b.version===1&&Array.isArray(b.heroes)&&b.heroes.length&&b.heroes.some(h=>h.id===MAIN_HERO)&&b.heroes.every(h=>h&&typeof h.id==="string"&&typeof h.name==="string"&&h.profile&&typeof h.profile==="object")){
  return {version:1,active:b.heroes.some(h=>h.id===b.active)?b.active:MAIN_HERO,heroes:b.heroes};
 }
 return {version:1,active:MAIN_HERO,heroes:[{id:MAIN_HERO,name:"Główny bohater",profile:legacy}]};
}
function activeHero(){return heroBundle.heroes.find(h=>h.id===heroBundle.active)}
function persistHeroBundle(){
 activeHero().profile=profile;
 const ok=save(PROFILE_BUNDLE,heroBundle);
 if(ok&&heroBundle.active===MAIN_HERO){save("dh.profile.v1",profile);save("dh.profile.backup.v1",profile)}
 return ok
}
function heroCloudPayload(){
 activeHero().profile=profile;
 const main=heroBundle.heroes.find(h=>h.id===MAIN_HERO);
 return {format:SAVE_FORMAT,profile:main.profile,heroes:heroBundle.heroes.filter(h=>h.id!==MAIN_HERO),mainName:main.name};
}
function decodeHeroCloud(state){
 const main=validatePortableSave(JSON.stringify(state)),heroes=[{id:MAIN_HERO,name:typeof state.mainName==="string"?state.mainName.slice(0,40):"Główny bohater",profile:main}],ids=new Set([MAIN_HERO]);
 if(state.heroes!==undefined){
  if(!Array.isArray(state.heroes)||state.heroes.length>=MAX_HEROES)throw Error("Nieprawidłowa lista profili");
  for(const h of state.heroes){
   if(!h||typeof h.id!=="string"||!/^hero-[a-zA-Z0-9-]{1,60}$/.test(h.id)||ids.has(h.id)||typeof h.name!=="string"||!h.name.trim()||h.name.length>40)throw Error("Nieprawidłowy profil");
   ids.add(h.id);heroes.push({id:h.id,name:h.name,profile:validatePortableSave(JSON.stringify({format:SAVE_FORMAT,profile:h.profile}))});
  }
 }
 return heroes
}
function applyCloudHeroes(heroes,legacy){
 const previous=heroBundle,old=profile;
 if(legacy)heroes=[...heroes,...previous.heroes.filter(h=>h.id!==MAIN_HERO)];
 const active=heroes.some(h=>h.id===previous.active)?previous.active:MAIN_HERO;
 if(!save("dh.profiles.pre-import.v1",previous))return false;
 heroBundle={version:1,active,heroes};profile=activeHero().profile;
 initRPG();
 if(saveProblem){heroBundle=previous;profile=old;initRPG();return false}
 return true
}
function switchHero(id,newName){
 if(state!=="menu"||cloud.busy||cloud.refreshing)return false;
 if(!persistRPG())return false;
 const old=heroBundle,oldProfile=profile;
 let heroes=old.heroes.slice();
 if(newName){if(heroes.length>=MAX_HEROES)return false;heroes.push({id,name:newName,profile:freshHero()})}
 if(!heroes.some(h=>h.id===id))return false;
 heroBundle={version:1,active:id,heroes};profile=activeHero().profile;weaponId="bow";
 selectedItem=null;inventorySlot="all";forgeNotice="";mods={...defaultMods};modsUnlocked=false;
 initRPG();
 if(saveProblem){heroBundle=old;profile=oldProfile;initRPG();return false}
 menu();return true
}
function openProfiles(){
 if(state!=="menu")return;
 panel('<h2 class="dialogtitle">Profile bohaterów</h2><p class="dialogcopy">Każdy bohater ma własny ekwipunek, kuźnię i postęp. Zapis na koncie obejmuje wszystkie profile.</p><div id="heroList" class="menu-actions"></div><form id="heroForm" class="panelbox"><label for="heroName">Nazwa nowego bohatera</label><input id="heroName" maxlength="40" required placeholder="Nazwa bohatera"><button class="btn full" type="submit">Nowy profil · poziom 1</button></form><p id="heroNotice" role="status"></p><button class="btn sub" id="heroBack">Obóz</button>',true);
 for(const h of heroBundle.heroes){const b=document.createElement("button");b.className="btn secondary full";b.textContent=h.name+" · poziom "+(h.profile.heroLevel||1)+(h.id===heroBundle.active?" · AKTYWNY":"");b.disabled=h.id===heroBundle.active;b.onclick=()=>{if(!switchHero(h.id))$("heroNotice").textContent="Nie można teraz zmienić profilu. Sprawdź zapis i spróbuj ponownie."};$("heroList").append(b)}
 $("heroForm").hidden=heroBundle.heroes.length>=MAX_HEROES;
 $("heroForm").onsubmit=e=>{e.preventDefault();const name=$("heroName").value.trim();if(!name)return;const id="hero-"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));if(!switchHero(id,name))$("heroNotice").textContent="Nie udało się utworzyć profilu."};
 buttonBind("heroBack",menu);
}

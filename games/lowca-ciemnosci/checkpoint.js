"use strict";
// Atomic profile + start-of-wave checkpoint. Mid-wave actions are replayed, never rewarded twice.
const CHECKPOINT_VERSION=1;
function makeCheckpoint(){
 const fields=["stage","wave","score","coins","bonusGold","kills","level","xp","nextXp","t","permXP","clearedWaves","luck","goldMult"];
 return {version:CHECKPOINT_VERSION,...Object.fromEntries(fields.map(k=>[k,run[k]])),weaponKind:weaponId,mods:{...run.mods},stoneLoot:cleanStoneList(run.stoneLoot,40),skillCounts:{...run.skillCounts},runeBase:{...run.runeBase},p:{...run.p,x:run.p.x/W,y:run.p.y/H},drops:drops.map(d=>({...d,x:d.x/W,y:d.y/H}))};
}
function validateCheckpoint(c){
 if(!c||c.version!==CHECKPOINT_VERSION||!Number.isInteger(c.stage)||c.stage<0||c.stage>=stages.length||!Number.isInteger(c.wave)||c.wave<1||c.wave>20||!Object.hasOwn(weapons,c.weaponKind)||!c.p||!c.mods||c.mods.startWave!==1)return null;
 const n=(v,min=0,max=1e9,def=min)=>Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):def;
 const int=(v,min,max)=>Math.floor(n(v,min,max));
 const out={version:1,stage:c.stage,wave:c.wave,weaponKind:c.weaponKind,score:int(c.score,0,1e9),coins:int(c.coins,0,1e9),bonusGold:int(c.bonusGold,0,int(c.coins,0,1e9)),kills:int(c.kills,0,1e6),level:int(c.level,1,1000),xp:n(c.xp),nextXp:n(c.nextXp,1,1e9,18),t:n(c.t),permXP:n(c.permXP),clearedWaves:c.wave-1,luck:n(c.luck),goldMult:n(c.goldMult,1,100000)};
 out.mods={...defaultMods};for(const k of ["god","rich","horde","boss","projectileLab"])out.mods[k]=c.mods[k]===true;
 out.mods.damage=n(c.mods.damage,1,8,1);out.mods.speed=n(c.mods.speed,1,3,1);
 out.skillCounts={};for(const skill of skills)if(c.skillCounts?.[skill.id]>0)out.skillCounts[skill.id]=int(c.skillCounts[skill.id],0,1000);
 const p=c.p;out.p={x:n(p.x,.02,.98,.5),y:n(p.y,.04,.98,.57),a:n(p.a,-Math.PI*8,Math.PI*8,0),r:15,max:n(p.max,1,1e9,125),hp:n(p.hp,1,1e9,125),speed:n(p.speed,1,1e7,228),damage:n(p.damage,1,1e9,18),rate:n(p.rate,.1,1e5,2.2),shotCd:n(p.shotCd,0,5),inv:.6,dash:0,dashCD:n(p.dashCD,0,3),pulseCD:n(p.pulseCD,0,9),pulseDamage:n(p.pulseDamage,1,1e9,42),extra:int(p.extra,0,100),pierce:int(p.pierce,0,100),homing:int(p.homing,0,4),bounces:int(p.bounces,0,100),fired:0,slow:n(p.slow,0,5),crit:n(p.crit,0,.85),regen:n(p.regen,0,1e6),armor:n(p.armor,0,.65),burn:n(p.burn),hit:0};
 const baseLimits={damage:[1,1e9],rate:[.1,1e5],speed:[1,1e7],max:[1,1e9],slow:[0,5],crit:[0,.85],regen:[0,1e6],pulseDamage:[1,1e9],extra:[0,100],pierce:[0,100],homing:[0,4],bounces:[0,100]};
 if(c.runeBase&&Object.keys(baseLimits).every(k=>Number.isFinite(c.runeBase[k])))out.runeBase=Object.fromEntries(Object.entries(baseLimits).map(([k,[min,max]])=>[k,n(c.runeBase[k],min,max)]));
 out.p.hp=Math.min(out.p.hp,out.p.max);
 out.stoneLoot=cleanStoneList(c.stoneLoot,40).filter(s=>s.level===1);
 out.drops=(Array.isArray(c.drops)?c.drops:[]).slice(0,2000).filter(d=>Number.isFinite(d?.amount)&&d.amount>0).map(d=>({x:n(d.x,0,1),y:n(d.y,0,1),amount:n(d.amount,1,1000),t:n(d.t,0,1e6),attracted:d.attracted===true}));
 return out
}
function saveWaveCheckpoint(){
 if(!run||run.testOnly||run.settled)return false;
 profile.suspendedRun=makeCheckpoint();return persistRPG();
}
function resumeCheckpoint(){
 if(!canManage())return;
 const c=validateCheckpoint(profile.suspendedRun);
 if(!c||!isStageAvailable(c.stage)){profile.suspendedRun=null;persistRPG();menu();return}
 selectedStage=c.stage;weaponId=c.weaponKind;
 run={...c,biome:stageBiome(c.stage),weapon:{...weapons[c.weaponKind]},modded:Object.keys(defaultMods).some(k=>c.mods[k]!==defaultMods[k]),testOnly:false,between:0,spawnTimer:0,pending:[],choice:null,victory:false,settled:false,finalBossKills:0,finalBossExpected:0,salvos:[],loot:[],newLevels:0,p:{...c.p,x:c.p.x*W,y:c.p.y*H}};
 delete run.drops;
 if(!run.runeBase)run.runeBase=legacyRuneBase(run,heroStats());applyRuneStats(run);
 state="playing";particles=[];floating=[];bullets=[];enemyShots=[];enemies=[];drops=c.drops.map(d=>({...d,x:d.x*W,y:d.y*H}));keys.clear();joystick.x=joystick.y=0;makeTerrain();collide(run.p);spawnWave();saveWaveCheckpoint();hidePanel();$("hud").hidden=false;$("touch").hidden=false;updateSidebar();
 setupAbilityHud();toast("WZNOWIONO · FALA "+run.wave);
}


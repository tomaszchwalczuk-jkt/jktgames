const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/lowca-ciemnosci'),data=new Map();
data.set('dh.profile.v1',JSON.stringify({gold:777,heroLevel:8,record:1234}));
const elements=new Map(),callbacks={};
const draw=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
function element(id){
 if(elements.has(id))return elements.get(id);
 const e={id,style:{},hidden:false,classList:{add(){},remove(){},toggle(){}},getContext:()=>draw,addEventListener:(name,fn)=>callbacks[id+':'+name]=fn,append(){},setAttribute(){},removeAttribute(){},remove(){},querySelectorAll:()=>[],querySelector:()=>null,getBoundingClientRect:()=>({left:0,top:0,width:1000,height:680}),scrollIntoView(){},setPointerCapture(){}};
 Object.defineProperty(e,'firstElementChild',{get:()=>id==='stick'?element('knob'):{style:{}}});elements.set(id,e);return e
}
const c=vm.createContext({console,performance,Date,Math,JSON,localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},document:{getElementById:element,createElement:()=>element('created'+elements.size),addEventListener(){},head:{append(){}}},window:{addEventListener(){},confirm:()=>true},setInterval(){},setTimeout(){},clearTimeout(){},ResizeObserver:class{observe(){}},requestAnimationFrame(){},location:{hostname:'localhost'}});
const files=['campaign-data.js','rpg.js','forge.js','gear.js','combat.js','art.js','save-tools.js','checkpoint.js','cloud-save.js','regional-enemies.js','profiles.js','game.js'];
for(const f of files)vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),c,{filename:f});
const run=s=>vm.runInContext(s,c);
assert.equal(run('profile.gold'),777);assert.equal(run('switchHero("hero-test","Testowy")'),true);assert.equal(run('profile.gold'),0);assert.equal(run('profile.heroLevel'),1);assert.equal(run('switchHero("main")'),true);assert.equal(run('profile.gold'),777);
assert.equal(run('readHeroBundle({}).heroes.length'),2);
const results=run(`
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const payload=heroCloudPayload();ok(decodeHeroCloud(payload).length===2,'cloud profiles');ok(decodeHeroCloud({format:SAVE_FORMAT,profile:payload.profile}).length===1,'legacy cloud');
 ok(regionalPool(0).includes('ghost')&&regionalPool(20).includes('silver')&&regionalPool(40).includes('magma')&&regionalPool(60).includes('skeleton')&&!regionalPool(120),'pools');
 startRun(true);state='paused';run.pending=[];obstacles=[];const p=run.p;
 ok(regionalDamage({type:'ghost'},100,false,false)===50&&regionalDamage({type:'ghost'},100,false,true)===100,'ghost');
 const enemy=(type)=>({...regionalConfigs[type],type,x:p.x-100,y:p.y,max:100,hp:100,attackFactor:1,cd:0,windup:0,charge:0,a:0});
 let e=enemy('boar');regionalAttack(e,p,.01);ok(e.windup===.7,'boar warning');regionalAttack(e,p,.72);ok(e.charge>0,'boar charge');
 run.hazards=[];addHazard('web',p.x,p.y,30,0);tickRegional(.1);ok(p.webbed,'web');tickRegional(10);ok(!p.webbed&&!run.hazards.length,'web expires');
 e=enemy('spider');regionalAttack(e,p,.1);ok(run.hazards.some(h=>h.type==='web'),'spider');
 e=enemy('mercury');regionalAttack(e,p,.1);ok(run.hazards.some(h=>h.type==='slime'),'mercury');
 e=enemy('fumes');regionalAttack(e,p,.1);ok(run.hazards.some(h=>h.type==='gas'),'fumes');
 addHazard('gas',p.x,p.y,30,0,{delay:.1,life:1,effect:'confuse'});tickRegional(.2);ok(p.confuse>0,'confuse');p.confuse=0;
 addHazard('gas',p.x,p.y,30,0,{delay:.1,life:1,effect:'stun'});tickRegional(.2);ok(p.stun>0&&!movement().moving,'stun');p.stun=0;
 enemyShots=[];e=enemy('silver');regionalAttack(e,p,.01);regionalAttack(e,p,.6);ok(enemyShots.length===5,'silver spray');
 enemyShots=[];e=enemy('magma');regionalAttack(e,p,.01);regionalAttack(e,p,.6);ok(enemyShots[0].split===1,'magma');let b=enemyShots[0];b.vx=0;b.vy=0;stepEnemyShot(b,1.01);ok(enemyShots.length===4&&b.life===0,'magma split');
 enemyShots=[];e=enemy('hound');regionalAttack(e,p,.01);regionalAttack(e,p,.6);ok(enemyShots.length===5&&enemyShots[0].life===.65,'hound');
 e=enemy('phoenix');ok(revivePhoenix(e,()=>.29)&&!revivePhoenix(e,()=>0),'phoenix once');ok(!revivePhoenix(enemy('phoenix'),()=>.31),'phoenix probability');
 mouseMove.active=true;mouseMove.x=p.x+100;mouseMove.y=p.y;ok(movement().x>.9,'mouse');p.confuse=3;ok(movement().x<-.9,'reverse mouse');p.confuse=0;mouseMove.active=false;ok(!movement().moving,'stop');keys.add('a');ok(movement().x<0,'keyboard');keys.clear();joystick.x=1;ok(movement().x>0,'touch');joystick.x=0;
 ok(salvoPattern(4).length===4&&rollRuneChoices({}).length===3,'rune & salvo');ok(profile.inventory.length>0&&typeof socketBonus==='function','forge');
 run.hazards=[];for(let i=0;i<500;i++)addHazard('web',0,0,20,0);ok(run.hazards.length===100,'hazard cap');let begin=performance.now();for(let i=0;i<600;i++)tickRegional(.016);const ms=performance.now()-begin;tickRegional(1);ok(run.hazards.length===0,'cleanup');
 ({hazard600TicksMs:ms,profileCount:heroBundle.heroes.length})
`);
const newMechanics=run(`
 (()=>{const check=(v,m)=>{if(!v)throw Error(m)};
 const p=run.p, make=(type,x=p.x-150,y=p.y)=>({...regionalConfigs[type],type,x,y,max:100,hp:100,attackFactor:1,cd:0,windup:0,charge:0,a:0,spawn:0,burn:0,burnTick:0,flank:1});
 obstacles=[];enemies=[];run.hazards=[];run.crystalWalls=[];p.inv=0;p.dash=0;p.hp=p.max;run.mods.god=false;
 check(regionalPool(3)[0]==="skeleton"&&regionalPool(80)[0]==="necromancer"&&regionalPool(100)[0]==="imp"&&!regionalPool(140),"six biomes and legacy");
 let sk=make("skeleton");enemies=[sk];const before=run.kills;strike(sk,1000);let kids=enemies.filter(o=>o.type==="shard");
 check(sk.hp<=0&&kids.length===2&&run.kills===before,"skeleton splits no parent reward");
 for(const kid of kids){kid.spawn=0;strike(kid,1000)}check(enemies.length===3&&run.kills===before+2,"shards never split");
 enemies=[];run.hazards=[];let e=make("spikes");regionalAttack(e,p,.1);check(run.hazards.length===2&&run.hazards.every(h=>h.type==="crystalSpike"&&h.delay>0),"crystal warning");
 run.hazards=[];addHazard("crystalSpike",p.x,p.y,30,10,{life:2,delay:.4});tickRegional(.2);check(!p.stun,"no damage during warning");tickRegional(.21);check(p.stun===2&&p.hp<p.max,"crystal stun exact");
 p.stun=0;p.inv=0;p.hp=p.max;run.hazards=[];run.crystalWalls=[];e=make("diamond",p.x-250,p.y);enemyShots=[];regionalAttack(e,p,.01);regionalAttack(e,p,.6);
 check(enemyShots.some(b=>b.spear)&&run.crystalWalls.length===3,"diamond spear and wall");
 const wall=run.crystalWalls[1];check(worldObstacles().includes(wall)&&lineBlocked({x:wall.x-80,y:wall.y},{x:wall.x+80,y:wall.y}),"wall collision");
 const q={x:wall.x,y:wall.y,r:15};collide(q);check(distance(q,wall)>=wall.r+q.r-.001,"wall blocks movement");
 tickRegional(8.01);check(!run.crystalWalls.length&&!run.hazards.length,"wall expires");
 e=make("necromancer");enemies=[e];e.summonCd=.01;regionalAttack(e,p,.02);check(enemies.length===2&&enemies[1].summoner===e&&enemies[1].rewardFactor===0&&e.summonCd===8,"summon 8 seconds");
 const minion=enemies[1];minion.spawn=0;const k=run.kills,g=run.coins;strike(minion,1e9);check(run.kills===k&&run.coins===g,"no farming summons");
 e=make("tormented");e.hp=25;p.inv=0;p.hp=p.max;const old=p.hp;let drained=stealHealth(e,10);check(drained>0&&e.hp===25+drained&&p.hp===old-drained,"life steal actual damage");
 check(stealHealth(e,10)===0&&e.hp===25+drained,"no healing from invulnerable target");
 e=make("vampire");e.hp=25;enemyShots=[];regionalAttack(e,p,.01);regionalAttack(e,p,.6);check(enemyShots.length===2&&enemyShots.every(b=>b.bat&&b.owner===e),"vampire bats");
 p.inv=0;const bat=enemyShots[0];bat.x=p.x;bat.y=p.y;stepEnemyShot(bat,.016);check(e.hp>25&&bat.life===0,"bat life steal");
 e=make("imp");enemyShots=[];regionalAttack(e,p,.01);regionalAttack(e,p,.6);check(enemyShots.some(b=>b.fire&&b.turnLeft>0)&&regionalDamage(e,100,false,false)===80,"imp curve and resistance");
 e=make("devil");enemies=[e];run.hazards=[];regionalAttack(e,p,.01);check(e.teleport&&e.windup===.85&&run.hazards.some(h=>h.type==="telegraph"),"devil teleport warning");let dest=e.teleport;regionalAttack(e,p,.9);check(distance(e,dest)<1&&run.hazards.some(h=>h.type==="flame"&&h.life===10),"devil teleports and burns 10s");
 e=make("thorn");enemies=[e];run.hazards=[];e.thornCd=.01;regionalAttack(e,p,.02);let ring=run.hazards[0];check(ring.type==="thornRing"&&e.thornCd===4,"thorn every 4s");
 tickRegional(.2);check(ring.r>ring.oldR,"expanding ring");
 let b={x:ring.x+ring.r+50,y:ring.y,vx:-500,vy:0,r:4,damage:50,life:2,pierce:0,kind:"bow",homing:0,trail:[],trailClock:0,hit:new Set(),speed:500,bounces:0};
 enemyShots=[];stepBolt(b,.18);check(b.life===0&&enemyShots.some(o=>o.reflected),"thorn reflects incoming bolt");
 p.x=ring.x+ring.r;p.y=ring.y;p.inv=0;p.hp=p.max;tickRegional(.02);check(p.hp<p.max&&ring.hitPlayer,"thorn hurts on crossing");
 run.hazards=[];run.crystalWalls=[];enemies=[];enemyShots=[];bullets=[];p.hp=p.max;p.stun=0;p.inv=0;run.mods.god=true;
 let begin=performance.now();for(const stage of [3,4,5,60,80,100]){run.stage=stage;run.biome=stageBiome(stage);run.wave=1;state="playing";enemies=[];enemyShots=[];bullets=[];run.hazards=[];run.crystalWalls=[];makeTerrain();spawnWave();for(let i=0;i<800;i++){if(state==="level"){state="playing";run.choice=null}if(state!=="playing")break;update(.016);if(i%30===0)render(.016)}check(enemies.length<100&&hazards().length<=100&&enemyShots.length<=360,"bounded arena");}
 return {sixArenaTicksMs:performance.now()-begin}
 })()
`);
console.log(newMechanics);
console.log(results);
run('state="playing";run.pending=[];run.p.stun=0;run.p.confuse=0;run.p.inv=99;run.hazards=[];');
callbacks['arena:pointermove']({pointerType:'mouse',clientX:700,clientY:500});assert.equal(run('mouseMove.active'),true);callbacks['arena:pointerleave']();assert.equal(run('mouseMove.active'),false);
run('state="playing"; for(let i=0;i<200;i++){if(state!=="playing")break;update(.016);render(.016)}');
console.log('PASS migration, cloud payload, regional mechanics, input, runes, forge, render & cleanup');

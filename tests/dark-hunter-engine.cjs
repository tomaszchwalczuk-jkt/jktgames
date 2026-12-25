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
 ok(regionalPool(0).includes('ghost')&&regionalPool(20).includes('silver')&&regionalPool(40).includes('magma')&&!regionalPool(60),'pools');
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
console.log(results);
run('state="playing";run.pending=[];run.p.stun=0;run.p.confuse=0;run.p.inv=99;run.hazards=[];');
callbacks['arena:pointermove']({pointerType:'mouse',clientX:700,clientY:500});assert.equal(run('mouseMove.active'),true);callbacks['arena:pointerleave']();assert.equal(run('mouseMove.active'),false);
run('state="playing"; for(let i=0;i<200;i++){if(state!=="playing")break;update(.016);render(.016)}');
console.log('PASS migration, cloud payload, regional mechanics, input, runes, forge, render & cleanup');

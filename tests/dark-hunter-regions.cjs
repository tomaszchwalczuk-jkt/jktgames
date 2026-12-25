const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('node:http');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const server=createServer((req,res)=>{const file=path.join(process.cwd(),req.url.split('?')[0]);try{const buf=fs.readFileSync(file);res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(buf)}catch{res.statusCode=404;res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{if(!localStorage.getItem('dh.profiles.v1'))localStorage.setItem('dh.profile.v1',JSON.stringify({gold:777,heroLevel:8,record:1234}))});
 await page.goto('http://127.0.0.1:'+server.address().port+'/games/lowca-ciemnosci/index.html');await page.waitForSelector('#menuProfiles');
 await page.click('#menuProfiles');await page.fill('#heroName','Testowy');await page.click('#heroForm button');await page.waitForSelector('#menuProfiles');
 assert.deepEqual(await page.evaluate(()=>[profile.heroLevel,profile.gold,heroBundle.heroes[0].profile.gold]),[1,0,777]);
 await page.reload();await page.waitForSelector('#menuProfiles');
 assert.equal(await page.evaluate(()=>activeHero().name),'Testowy');
 await page.click('#menuProfiles');await page.getByRole('button',{name:/Główny bohater/}).click();
 assert.deepEqual(await page.evaluate(()=>[profile.heroLevel,profile.gold,profile.record]),[8,777,1234]);
 const results=await page.evaluate(()=>{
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
  return {hazard600TicksMs:ms,profileCount:heroBundle.heroes.length}
 });
 console.log(results);assert.deepEqual(errors,[]);
 await page.evaluate(()=>{state='playing';run.pending=[];run.p.stun=0;run.p.confuse=0;run.p.inv=99;run.hazards=[];});
 const arena=await page.locator('#arena').boundingBox();await page.mouse.move(arena.x+arena.width*.7,arena.y+arena.height*.55);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>mouseMove.active),true);
 await page.mouse.move(2,2);assert.equal(await page.evaluate(()=>mouseMove.active),false);
 await page.waitForTimeout(150);assert.deepEqual(errors,[]);console.log('PASS regional mechanics, migration, cloud payload, mouse, keyboard, touch, rune and forge regressions');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

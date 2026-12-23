const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const html=fs.readFileSync('games/imperium-glutkow.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const clip=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,[a,b]);return src.slice(i,j)};
const context=vm.createContext({console,Math,Date,Number,Array,Set,structuredClone,setTimeout:()=>0});
const run=x=>vm.runInContext(x,context);
run(clip('const rar=','/* ===== DŹWIĘK ===== */')+clip('const xlv=','const pst='));
const ids=[...Array.from({length:200},(_,i)=>i),...Array.from({length:10},(_,i)=>200+i),...Array.from({length:50},(_,i)=>300+i)];
let seenIDs=new Set();
for(const id of ids){
 const art=run('svg('+id+')');
 assert.match(art,/class="jelly-jewel"/);assert.match(art,/<radialGradient/);assert.match(art,/clip-path="url\(#jelly\d+-clip\)"/);
 assert.ok(!art.includes('NaN')&&!art.includes('undefined')&&!art.includes('JELLY_ID'));
 const local=new Set([...art.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const m of art.matchAll(/url\(#([^)]+)\)/g))assert.ok(local.has(m[1]),m[1]);
 for(const x of local){assert.ok(!seenIDs.has(x),'duplicate SVG id');seenIDs.add(x)}
}
assert.notEqual(run('svg(0)'),run('svg(0)'));
assert.match(run('svg(200)'),/aura/);
assert.equal(run('svg(12300)').replace(/jelly\d+/g,'jelly'),run('svg(300)').replace(/jelly\d+/g,'jelly'));
run(`
let B,bw=1,saveCount=0,drawCount=0,coins=0,total=0;
let S={sl:[0,0,1,3,4,5,6,7],xp:[0,0,239,0,0,240,40,0],wave:1,up:{loot:0,rew:0},c:0,total:0,wins:0,kills:0,bosses:0,best:0};
const wRew=()=>100,sp=()=>0,dropMult=()=>1,drops=()=>{},save=()=>{},sfx=()=>{},banner=()=>{},burst=()=>{},persistProgress=()=>saveCount++,bdraw=()=>drawCount++,eturn=()=>{};
const document={getElementById:()=>null};
function setup(w=1){bw=w;S.wave=w;B={ph:"fight",wave:w,fl:[],sel:0,team:[0,1,2,5].map(slot=>({slot,id:S.sl[slot],lv:xlv(S.xp[slot]),levelAfter:xlv(S.xp[slot]),earnedXP:0,gainedXP:0,done:false,hp:100})),en:[{hp:0,boss:w%5===0}]};}
`);
run(clip('function battleActionXP(','function eturn()')+clip('function bend(win)','document.addEventListener("keydown"'));
run('setup();battleActionXP(B.team[0],0);battleActionXP(B.team[0],0);battleActionXP(B.team[0],0)');
assert.equal(run('B.team[0].earnedXP'),2);assert.equal(run('S.xp[0]'),0); // settle only on completion
run('B.team[1].hp=0;bend(true)');
assert.deepEqual(JSON.parse(run('JSON.stringify(S.xp)')),[4,2,240,0,0,240,40,0]);
assert.equal(run('B.team[2].gainedXP'),1);assert.equal(run('B.team[3].gainedXP'),0);
assert.equal(run('B.team[1].levelAfter'),1);assert.equal(run('S.wave'),2);assert.equal(run('saveCount'),1);
assert.match(run('battleXPResult()'),/\+4 EXP/);
run('bend(true)');assert.equal(run('saveCount'),1);assert.equal(run('S.xp[0]'),4);
run('setup(5);S.wave=6;bend(true)');assert.equal(run('S.xp[0]'),6); // repeat boss: half of base + boss bonus
run('setup(21);battleActionXP(B.team[1],1);bend(false)');assert.equal(run('S.xp[1]'),6);assert.equal(run('saveCount'),3);
run('setup();S.sl[0]=99;bend(true)');assert.equal(run('S.xp[0]'),7); // changed slot never receives reward
assert.match(src,/persistProgress\(\);\s*const finished=B/);
const app=fs.readFileSync('assets/app.js','utf8');assert.ok(app.includes(crypto.createHash('sha256').update(html).digest('hex')));
console.log('PASS: 260 distinct gel artworks, per-instance SVG references, hybrid mapping, action EXP cap, win/loss/replay/boss, duplicate creatures, defeated allies, MAX level, one settlement, save, hash.');

const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('../games/bistro/match-engine.js');
const src=fs.readFileSync(require.resolve('../games/bistro/match-ui.js'),'utf8'),clip=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i);return src.slice(i,j)};
let calls=[],id=0;class Node{constructor(){this.id=++id;this.children=[];this.dataset={};this.style={setProperty:()=>{}};this.classList={add:()=>{},remove:()=>{},toggle:()=>{}};this.attrs={};this.clientWidth=540;this.clientHeight=540}replaceChildren(...nodes){this.children=nodes;for(const n of nodes)n.parent=this}append(n){this.children.push(n);n.parent=this}remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}setAttribute(k,v){this.attrs[k]=v}animate(frames,opts){calls.push({id:this.id,frames,opts});return{finished:Promise.resolve()}}}
const boardNode=new Node(),context=vm.createContext({console,E,Math,Map,Set,Promise,matchMedia:()=>({matches:false}),wait:()=>Promise.resolve(),$:()=>boardNode,el:()=>new Node(),pastryDish:()=>new Node(),burst:()=>{},PASTRIES:Array.from({length:6},(_,i)=>({name:'food'+i})),state:{board:E.board(1)},selected:-1,epoch:1,visualBoard:[],tiles:new Map(),boardMask:''});
const r=s=>vm.runInContext(s,context);r(clip('const reduced=', 'function formatClock'));r('renderBoard()');
(async()=>{
 const before=r('new Map(tiles)');const keys=r('E.hint(state.board)');calls=[];await r('slideSwap('+keys[0]+','+keys[1]+')');assert.equal(calls.length,2);
 for(const [k,v] of before)if(!keys.includes(k))assert.equal(r('tiles.get('+k+')'),v,'unmoved tiles retain their original DOM nodes');
 const result=r('E.resolve(visualBoard,[],['+keys[1]+','+keys[0]+'],Math.random,1)');
 for(const step of result.steps){
  const before=r('new Map(tiles)');context.step=step;calls=[];await r('cascadeStep(step,1,0)');
  const cleared=new Set(step.cleared.map(x=>x-1)),from=new Set(step.falls.filter(x=>x[0]).map(x=>x[0]-1));
  assert.equal(calls.length,step.falls.length);
  for(const [i,node] of before)if(!cleared.has(i)&&!from.has(i)){assert.equal(r('tiles.get('+i+')'),node);assert.ok(!calls.some(c=>c.id===node.id),'stationary tile not animated')}
  for(const [f,t] of step.falls)if(f)assert.equal(r('tiles.get('+(t-1)+')'),before.get(f-1),'fall keeps the same node');
 }
 const final=r('new Map(tiles)');calls=[];r('renderBoard(visualBoard)');for(const [i,node] of final)assert.equal(r('tiles.get('+i+')'),node);assert.equal(calls.length,0);
 console.log('PASS: smooth two-tile swap, exact falling nodes, spawned tiles, stationary DOM identity, no full redraw.');
})().catch(e=>{console.error(e);process.exit(1)});

'use strict';
const E=window.BistroMatch,$=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('pl-PL').format(n),wait=ms=>new Promise(r=>setTimeout(r,ms));
const RECIPES=[['🥖','Chrupiące pieczywo'],['🥪','Kanapka bistro'],['🥗','Sałatka ogrodowa'],['🍲','Zupa pomidorowa'],['🍝','Pasta Bruno'],['🍕','Pizza Margherita'],['🍔','Burger mistrza'],['🍗','Kurczak po szefowsku'],['🥞','Naleśniki z jagodami'],['🧁','Czekoladowa babeczka'],['🍰','Tort truskawkowy'],['🎂','Tort Złotej Gwiazdy']];
const PASTRIES=[{emoji:'🥞',name:'naleśniki z jagodami',order:'naleśników',recipe:9},{emoji:'🧁',name:'babeczka',order:'babeczek',recipe:10},{emoji:'🍪',name:'ciasteczko',order:'ciasteczek'},{emoji:'🍰',name:'ciasto truskawkowe',order:'kawałków ciasta',recipe:11},{emoji:'🍩',name:'pączek',order:'pączków'},{emoji:'🎂',name:'tort',order:'porcji tortu',recipe:12}];
const CUSTOMERS=[['👩🏻','Pani Zofia'],['👨🏻','Pan Marek'],['👩🏽','Pani Ania'],['👴🏻','Pan Leon'],['👩🏼','Pani Julia'],['👨🏽','Pan Adam']];
const embedded=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
function portalBack(login=false){if(embedded)parent.postMessage({type:login?'jkt-bistro-login':'jkt-bistro-close'},location.origin);else location.href='../../#library'}
document.querySelector('.back').onclick=e=>{if(embedded){e.preventDefault();portalBack()}};
const KITCHENS=['Małe bistro','Przytulna kawiarnia','Rodzinna trattoria','Restauracja mistrza','Bistro premium','Złota restauracja'];
const BOOSTS=[['🥄','Łyżka','Usuń wybraną potrawę',45],['💥','Mikser','Usuń kwadrat 3 × 3',90],['🔄','Mieszaj','Wymieszaj całą planszę',60]];
const KEY='jkt-bistro-match3-guest-v1';
function guestLoad(){try{const s=E.migrate(JSON.parse(localStorage.getItem(KEY)));if(E.valid(s))return E.act(s,'load').state}catch{}return E.initial()}
function guestSave(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
let state=guestLoad(),db=null,user=null,mode='guest',name='Gość',selected=-1,boost=0,tab='kitchen',busy=false,loading=true,epoch=0,rankSeq=0,toastTimer,comboTimer,hintTimer,audioOn=false,voice=null,activePointer=null;
let visualBoard=[],tiles=new Map(),boardMask="",clockOffset=0;
const clockNow=()=>Date.now()+clockOffset;
const music=new Audio('music.mp3');music.volume=.26;music.loop=true;music.preload='none';
const voices=['male-welcome.mp3','male-merge.mp3','male-serve.mp3','male-upgrade.mp3','male-bonus.mp3','male-combo.mp3'];
const phrases=['Witaj w moim bistro!','Ale pyszności!','Zamówienie gotowe!','Kuchnia rośnie!','Brawo, mistrzu smaku!','Niesamowita kombinacja!'];
const sounds={click:'fx-click.mp3',merge:'fx-merge.mp3',coin:'fx-coin.mp3',upgrade:'fx-upgrade.mp3',error:'fx-error.mp3'};
function speak(i){if(!audioOn)return;try{voice?.pause();voice=new Audio(voices[i]);voice.volume=.9;voice.play().catch(()=>{if('speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(phrases[i]);u.lang='pl-PL';u.pitch=.65;u.rate=.98;const available=speechSynthesis.getVoices();const masculine=available.find(v=>v.lang.startsWith('pl')&&/(marek|adam|piotr|jan|male|jacek)/i.test(v.name));if(masculine)u.voice=masculine;speechSynthesis.speak(u)}})}catch{}}
function fx(key){if(!audioOn)return;const a=new Audio(sounds[key]||sounds.click);a.volume=.4;a.play().catch(()=>{})}
function setAudio(on,greet=true){audioOn=on;$('audio').textContent=on?'🔊':'🔇';$('audio').setAttribute('aria-label',on?'Wycisz dźwięk':'Włącz dźwięk');try{localStorage.setItem('jkt-bistro-match-sound',on?'1':'0')}catch{}if(on){music.play().catch(()=>{});if(greet)speak(0)}else{music.pause();voice?.pause();if('speechSynthesis'in window)speechSynthesis.cancel()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();voice?.pause()}else if(audioOn)music.play().catch(()=>{})});
document.addEventListener('pointerdown',()=>{try{if(!audioOn&&localStorage.getItem('jkt-bistro-match-sound')==='1')setAudio(true,false)}catch{}},{once:true});
function toast(msg,kind='good'){const t=$('toast');t.textContent=msg;t.className='toast '+kind;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2800)}
function cheer(i,msg){$('chefSpeech').textContent=msg||phrases[i];speak(i);document.querySelector('.chef').classList.add('celebrate');setTimeout(()=>document.querySelector('.chef').classList.remove('celebrate'),650)}
function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
function btn(text,cls,fn){const x=el('button',cls,text);x.type='button';x.onclick=fn;return x}
function dish(t,cls='dish'){const x=el('div',cls),p=el('span','',RECIPES[t-1][0]);p.style.setProperty('--sx',((t-1)%4)*100/3+'%');p.style.setProperty('--sy',Math.floor((t-1)/4)*50+'%');x.append(p);return x}
function pastryDish(t,cls='dish'){const f=PASTRIES[t-1];if(f.recipe)return dish(f.recipe,cls);const x=el('div',cls+' pastry-emoji'),p=el('span','',f.emoji);x.append(p);return x}
function ticketText(){return (state.critic?'Jestem krytykiem kulinarnym. W 30 ruchach proszę przygotować ':'Dzień dobry! Poproszę ')+state.orderGoals.map((n,i)=>n?n+' '+PASTRIES[i].order:null).filter(Boolean).join(', ')+'.'}
function sayOrder(){if(!audioOn||!('speechSynthesis' in window))return;try{voice?.pause();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(ticketText());u.lang='pl-PL';u.rate=.96;u.pitch=state.level%2?.98:.83;speechSynthesis.speak(u)}catch{}}
function burst(target,icons=['✨','⭐','✦'],count=13){if(!target)return;const r=target.getBoundingClientRect();for(let i=0;i<count;i++){const p=el('span','particle',icons[i%icons.length]);p.style.left=r.left+r.width/2+'px';p.style.top=r.top+r.height/2+'px';const a=i/count*Math.PI*2,f=45+Math.random()*65;p.style.setProperty('--dx',Math.cos(a)*f+'px');p.style.setProperty('--dy',Math.sin(a)*f+'px');$('particles').append(p);setTimeout(()=>p.remove(),850)}}
function showCombo(txt){const c=$('combo');c.textContent=txt;c.hidden=false;clearTimeout(comboTimer);comboTimer=setTimeout(()=>c.hidden=true,1050)}

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function place(node,i){node.dataset.cell=i;node.style.setProperty('--row',Math.floor(i/E.N));node.style.setProperty('--col',i%E.N);node.setAttribute('aria-label',PASTRIES[E.base(Number(node.dataset.value))-1].name+(E.kind(Number(node.dataset.value))===1?' likwidator poziomy':E.kind(Number(node.dataset.value))===3?' likwidator pionowy':E.kind(Number(node.dataset.value))===2?' bomba':'')+', pole '+(i+1))}
function updateTile(node,t,i){if(Number(node.dataset.value)!==t){node.dataset.value=t;node.dataset.food=E.base(t);node.replaceChildren(pastryDish(E.base(t)));const special=E.kind(t)===3?'↕':E.kind(t)===2?'💥':E.kind(t)===1?'↔':'';node.classList.toggle('special',!!special);if(special)node.dataset.special=special;else delete node.dataset.special}place(node,i)}
function makeTile(t,i){const node=el('button','tile');node.type='button';updateTile(node,t,i);$('board').append(node);return node}
function selectVisual(){for(const [i,node] of tiles){const yes=i===selected;node.classList.toggle('selected',yes);node.setAttribute('aria-pressed',String(yes))}}
function renderBoard(board=state.board){
 const wrap=$('board'),mask=board.map(t=>t===-1?'0':'1').join('');
 if(mask!==boardMask){wrap.replaceChildren();tiles.clear();boardMask=mask;for(let i=0;i<E.S;i++){if(board[i]===-1)continue;const bg=el('div','board-slot');bg.style.setProperty('--row',Math.floor(i/E.N));bg.style.setProperty('--col',i%E.N);bg.setAttribute('aria-hidden','true');wrap.append(bg)}}
 for(let i=0;i<E.S;i++){const t=board[i];if(t>0){let node=tiles.get(i);if(!node){node=makeTile(t,i);tiles.set(i,node)}else if(Number(node.dataset.value)!==t)updateTile(node,t,i)}else if(tiles.has(i)){tiles.get(i).remove();tiles.delete(i)}}
 visualBoard=board.slice();selectVisual();
}
function moveAnimation(node,from,to,spawnRows=0){
 if(reduced())return Promise.resolve();const wrap=$('board'),dx=(from%E.N-to%E.N)*wrap.clientWidth/E.N,dy=(Math.floor(from/E.N)-Math.floor(to/E.N)-spawnRows)*wrap.clientHeight/E.N;
 if(!dx&&!dy)return Promise.resolve();const fall=dy<0&&dx===0,spawn=spawnRows>0,distance=Math.max(1,Math.abs(dy)/(wrap.clientHeight/E.N||1));
 const duration=fall?Math.min(430,160+distance*39):165;
 node.classList.add('moving');const a=node.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:spawn?0:1},{transform:'translate(0,0)',opacity:1}],{duration,easing:fall?'cubic-bezier(.22,.67,.26,1)':'cubic-bezier(.25,.76,.35,1)'});
 return a.finished.catch(()=>{}).finally(()=>node.classList.remove('moving'));
}
async function slideSwap(a,b){
 const left=tiles.get(a),right=tiles.get(b);if(!left||!right)return;
 tiles.set(a,right);tiles.set(b,left);place(left,b);place(right,a);visualBoard=E.swapped(visualBoard,a,b);
 await Promise.all([moveAnimation(left,a,b),moveAnimation(right,b,a)]);
}
async function cascadeStep(step,opEpoch,n){
 const remove=step.cleared.map(k=>[k-1,tiles.get(k-1)]).filter(x=>x[1]);
 for(const [,node] of remove){node.classList.remove('hinted','selected');node.classList.add('cleared');if(!reduced())burst(node,['✧','✦','·'],5)}
 if(!reduced())await wait(185);if(opEpoch!==epoch)return;
 for(const [i,node] of remove){node.remove();tiles.delete(i)}
 if(step.kept){const [i,v]=step.kept,node=tiles.get(i-1);if(node)updateTile(node,v,i-1)}
 const original=new Map(tiles),moving=[];for(const [from] of step.falls)if(from)tiles.delete(from-1);
 const spawnCounts=new Map();for(const [from,to] of step.falls)if(!from)spawnCounts.set((to-1)%E.N,(spawnCounts.get((to-1)%E.N)||0)+1);
 for(const [from,to] of step.falls){const dest=to-1;let node;if(from){node=original.get(from-1);if(!node)throw Error('Niespójna animacja planszy');place(node,dest);moving.push(moveAnimation(node,from-1,dest))}else{node=makeTile(step.board[dest],dest);moving.push(moveAnimation(node,dest,dest,spawnCounts.get(dest%E.N)))}tiles.set(dest,node)}
 // Unmoved elements are not replaced or animated. Only falling/new elements are touched above.
 visualBoard=step.board.slice();await Promise.all(moving);
 if(opEpoch===epoch)renderBoard(step.board);
}
function formatClock(n){return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function updateTimer(){const n=E.remaining(state,clockNow()),m=$('moves');m.textContent=state.critic?String(n):formatClock(n);$('timerLabel').textContent=state.critic?'POZOSTAŁE RUCHY':'POZOSTAŁY CZAS';m.parentElement.classList.toggle('danger',state.status==='playing'&&n<=(state.critic?5:20));$('timerBar').style.width=Math.min(100,100*n/Math.max(1,state.critic?E.MOVE_LIMIT:state.duration))+'%';const house=$('house');house.hidden=state.critic||state.onHouse||state.status!=='playing'||n>20;house.disabled=busy||loading;$('houseNote').hidden=!state.onHouse;
 if(!state.critic&&state.status==='playing'&&n<=0&&!busy&&!loading&&mode!=='error')void act('expire')}


function render(){
 document.body.dataset.kitchen=String(state.kitchen);$('stars').textContent=fmt(state.stars);$('starBonus').textContent='+'+fmt(state.stars*10)+'% zarobków';for(const k of ['level','coins','gems','score'])$(k).textContent=fmt(state[k]);$('boardLevel').textContent=state.level;updateTimer();$('levelPoints').textContent=fmt(state.levelPoints)+' pkt';

 const initialGoals=state.orderGoals;$('goals').replaceChildren();$('customerTicket').replaceChildren();for(let i=0;i<6;i++)if(initialGoals[i]){const goal=el('div','goal'+(state.goals[i]===0?' complete':'')),count=initialGoals[i]-state.goals[i];goal.append(pastryDish(i+1),el('strong','',state.goals[i]===0?'✓':count+'/'+initialGoals[i]));goal.setAttribute('aria-label',PASTRIES[i].name+': '+count+' z '+initialGoals[i]);$('goals').append(goal);const row=el('div','ticket-row'+(state.goals[i]===0?' complete':''));row.append(pastryDish(i+1),el('span','',PASTRIES[i].order),el('b','',count+' / '+initialGoals[i]));$('customerTicket').append(row)}
 const customer=state.critic?['🧐','Krytyk kulinarny']:CUSTOMERS[(state.level-1)%CUSTOMERS.length];document.querySelector('.customer').classList.toggle('critic',state.critic);$('customerType').textContent=state.critic?'⭐ WIZYTA KRYTYKA':'KLIENT PRZY LADZIE';$('orderStartText').textContent=state.critic?'30 ruchów · bez limitu czasu':'Zegar ruszy po przyjęciu';$('orderNum').textContent=state.level;$('customerAvatar').textContent=customer[0];$('orderName').textContent=customer[1];$('orderText').textContent=state.status==='ready'?'Wspaniale! Wszystkie wypieki są gotowe.':state.status==='lost'?(state.critic?'Niestety, limit ruchów wyczerpany.':'Niestety, muszę już iść. Spróbuj jeszcze raz!'):ticketText();
 const remaining=state.goals.reduce((a,b)=>a+b,0),total=initialGoals.reduce((a,b)=>a+b,0);$('goalProgress').firstElementChild.style.width=(100*(total-remaining)/Math.max(1,total))+'%';
 $('orderStart').hidden=state.status!=='waiting';$('startOrder').disabled=busy||loading;$('serve').disabled=busy||state.status==='playing';$('serve').classList.toggle('ready',state.status==='ready'||state.status==='waiting');$('serve').textContent=state.status==='waiting'?'▶ Przyjmij zamówienie':state.status==='lost'?'Ponów zamówienie':'Podaj wypieki 🍽️';
 const pay=E.orderReward(state);$('rewardPreview').textContent='Premia '+fmt(pay.base)+' · klient '+fmt(pay.client)+(state.critic?' · ⭐ +1':state.status==='ready'?' · napiwek '+fmt(pay.tip):state.onHouse?' · na koszt firmy':' · + możliwy napiwek');

 $('kitchenName').textContent=KITCHENS[state.kitchen-1];$('kitchenProgress').style.width=state.kitchen/6*100+'%';$('kitchenInfo').textContent='Kuchnia '+state.kitchen+'/6';$('upgrade').textContent=state.kitchen===6?'Maks. poziom':'Ulepsz · '+fmt(100*state.kitchen)+' ●';$('upgrade').disabled=busy||state.kitchen>=6||state.coins<100*state.kitchen;
 for(let i=1;i<=3;i++){$('boost'+i).textContent=state.boosts[i-1];const b=document.querySelector('[data-boost="'+i+'"]');b.disabled=busy||state.status!=='playing'||state.boosts[i-1]<=0;b.classList.toggle('active',boost===i)}$('hint').disabled=busy||state.status!=='playing';
 $('boardHint').textContent=state.status==='waiting'?(state.critic?'Przyjmij wyzwanie krytyka.':'Przyjmij zamówienie, aby uruchomić czas.'):state.status==='ready'?'Gotowe! Podaj wypieki.':state.status==='lost'?(state.critic?'Koniec ruchów — rozpocznij nową próbę.':'Czas minął — rozpocznij nową próbę.'):boost?'Dotknij wybranej potrawy, aby użyć pomocy.':'Zamień sąsiednie potrawy. Ułóż 3 lub więcej.';
 renderBoard();if(tab==='shop'||tab==='recipes'||tab==='profile')renderPage();
}
async function rpc(action,a=0,b=0){const {data,error}=await db.rpc('jkt_bistro_match_action_v3',{p_action:action,p_a:a,p_b:b});if(error)throw Error(error.message);if(!E.valid(data?.state))throw Error('Niepoprawna odpowiedź serwera');return data}

async function animateSteps(steps,chains,special,opEpoch,combination=''){
 if(!steps?.length)return;
 for(let n=0;n<steps.length;n++){
  if(opEpoch!==epoch)return;
  fx('merge');if(n===0&&combination)showCombo(({ 'bomb-bomb':'MEGA WYBUCH 5×5!', 'bomb-horizontal':'3 LINIE POZIOME!', 'bomb-vertical':'3 LINIE PIONOWE!',cross:'POTĘŻNY KRZYŻ!'})[combination]||'SUPER KOMBO!');else if(n===0&&special)showCombo(special===1?'LINIA POZIOMA!':special===3?'LINIA PIONOWA!':'MEGA WYBUCH!');if(n>0)showCombo('COMBO ×'+(n+1));
  await cascadeStep(steps[n],opEpoch,n);
 }
 if(chains>1){showCombo('COMBO ×'+chains);cheer(5,'Niesamowita kombinacja ×'+chains+'!')}else if(special)cheer(1,'Specjalny wypiek!');else if(audioOn&&Math.random()<.3)speak(1)
}
async function act(action,a=0,b=0){
 if(busy||loading||mode==='error')return false;
 if(action==='swap'&&!E.canSwap(state.board,a,b))return false;
 if(['swap','boost_use'].includes(action)&&state.status!=='playing')return false;
 if(['swap','boost_use'].includes(action)&&E.remaining(state,clockNow())<=0)return act('expire');
 busy=true;document.body.classList.add('busy');const opEpoch=epoch;selected=-1;boost=0;for(const node of tiles.values())node.classList.remove('hinted');selectVisual();const prior=state;
 try{
  if(action==='swap'&&!E.legal(state.board,a,b)){await slideSwap(a,b);if(opEpoch===epoch)await slideSwap(a,b);fx('error');toast('Ułóż co najmniej trzy takie same wypieki.','bad');return false}
  // Request immediately during the visual swap; the authoritative state is saved before cosmetic cascades.
  const pending=mode==='cloud'?rpc(action,a,b):Promise.resolve(E.act(state,action,a,b,clockNow()));
  const commit=result=>{if(opEpoch!==epoch)return result;state=result.state;if(result.name)name=result.name;if(result.serverNow)clockOffset=mode==='cloud'?result.serverNow-Date.now():0;if(mode==='guest'&&!guestSave())toast('Nie można zapisać lokalnego postępu.','bad');return result};
  if(action==='swap'){const visual=slideSwap(a,b);const [result]=await Promise.all([pending.then(commit),visual]);if(opEpoch!==epoch)return false;
   if(state.status==='lost'&&!result.steps?.length){await slideSwap(a,b)}else await animateSteps(result.steps,result.chains,result.special,opEpoch,result.combo);
   if(result.reshuffled){toast('Brak ruchów — przemieszano planszę.');renderBoard(state.board)}
   if(opEpoch!==epoch)return false;
   if(state.status==='ready'){cheer(4,'Wszystko gotowe! Podajmy klientowi wypieki.');burst($('goals'));readyDialog()}else if(state.status==='lost')lostDialog();else if(result.chains>1||result.special||result.combo)toast(result.message);
   return result;
  }
  const result=await pending.then(commit);if(opEpoch!==epoch)return false;
  await animateSteps(result.steps,result.chains,result.special,opEpoch,result.combo);if(opEpoch!==epoch)return false;if(result.reshuffled){toast('Brak ruchów — przemieszano planszę.');renderBoard(state.board)}
  if(action==='house'){if($('dialog').open)$('dialog').close();toast(result.message);fx('click')}
  else if(action==='start'){fx('click');sayOrder();toast(state.critic?'Wyzwanie krytyka: 30 ruchów!':'Czas start!')}
  else if(action==='serve'){fx('coin');cheer(2,'Świetnie, kolejny klient czeka!');burst($('serve'),['⭐','🪙','✨']);winDialog(result)}
  else if(action==='upgrade'){fx('upgrade');cheer(3,result.message);toast(result.message);burst($('kitchenName'),['⭐','✨','🎉']);modal('Nowa restauracja!',KITCHENS[state.kitchen-1]+' — nowy wystrój i większe możliwości.',[closeButton('Otwórz restaurację')])}
  else if(action==='bonus'){fx('coin');cheer(4,result.message);toast(result.message)}
  else if(state.status==='lost')lostDialog();
  else if(action==='boost_use'&&state.status==='ready'){cheer(4,'Wszystko gotowe!');burst($('goals'));readyDialog()}
  else if(!['boost_use','expire'].includes(action)){fx('click');toast(result.message)}
  else if(result.chains>1||result.special||result.combo)toast(result.message);
  return result;
 }catch(e){if(opEpoch===epoch){fx('error');toast(e.message||'Operacja nie powiodła się','bad');if(!navigator.onLine&&mode==='cloud')toast('Brak internetu. Wróć po odzyskaniu połączenia.','bad');if(action==='swap'&&state===prior&&visualBoard[a]===prior.board[b])await slideSwap(a,b)}return false}
 finally{if(opEpoch===epoch){busy=false;document.body.classList.remove('busy');render()}}
}

function selectCell(i){if(busy||loading||mode==='error'||!E.occupied(state.board,i))return;if(state.status==='waiting'){toast('Najpierw przyjmij zamówienie klienta.');$('serve').focus();return}if(state.status==='ready'){readyDialog();return}if(state.status==='lost'){lostDialog();return}if(boost){void act('boost_use',boost,i);return}if(selected===i){selected=-1;renderBoard();return}if(E.canSwap(state.board,selected,i)){void act('swap',selected,i);return}selected=i;fx('click');renderBoard()}
$('board').addEventListener('pointerdown',e=>{const c=e.target.closest('[data-cell]');if(!c||busy)return;activePointer={id:e.pointerId,i:Number(c.dataset.cell),x:e.clientX,y:e.clientY};try{$('board').setPointerCapture(e.pointerId)}catch{}});
$('board').addEventListener('pointerup',e=>{const p=activePointer;activePointer=null;if(!p||p.id!==e.pointerId||busy)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!boost&&state.status==='playing'&&Math.hypot(dx,dy)>10){let dst=p.i+(Math.abs(dx)>Math.abs(dy)?(dx>0?1:-1):(dy>0?E.N:-E.N));if(E.canSwap(state.board,p.i,dst)){void act('swap',p.i,dst);return}}const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');selectCell(c?Number(c.dataset.cell):p.i)});
$('board').addEventListener('pointercancel',()=>activePointer=null);
$('board').addEventListener('click',e=>{if(e.detail!==0)return;const c=e.target.closest('[data-cell]');if(c)selectCell(Number(c.dataset.cell))});
document.querySelectorAll('[data-boost]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.boost);if(busy||!state.boosts[i-1]||state.status!=='playing')return;if(i===3){void act('boost_use',3,0);return}boost=boost===i?0:i;selected=-1;render()});
$('hint').onclick=()=>{const h=E.hint(state.board);if(!h)return;clearTimeout(hintTimer);for(const i of h)$('board').querySelector('[data-cell="'+i+'"]')?.classList.add('hinted');hintTimer=setTimeout(()=>$('board').querySelectorAll('.hinted').forEach(e=>e.classList.remove('hinted')),2300)};
$('audio').onclick=()=>setAudio(!audioOn);$('voiceBtn').onclick=()=>{if(!audioOn)setAudio(true);else speak(0)};
$('startOrder').onclick=()=>void act('start');$('house').onclick=()=>void act('house');$('upgrade').onclick=()=>void act('upgrade');$('serve').onclick=()=>state.status==='lost'?lostDialog():void act(state.status==='waiting'?'start':'serve');
function modal(title,message,actions=[],extra=null){const d=$('dialog');$('dialogBody').replaceChildren(el('h2','',title),el('p','',message));if(extra)$('dialogBody').append(extra);$('dialogActions').replaceChildren(...actions);if(!d.open)d.showModal()}
const closeButton=(text='Wróć do gry')=>btn(text,'action gold',()=>$('dialog').close());
function readyDialog(){modal('Zamówienie gotowe!','Wszystkie zamówione wypieki są gotowe. Podaj je klientowi i odbierz nagrodę!',[btn('🍽️ Podaj zamówienie','action',()=>void act('serve')),closeButton('Jeszcze nie')])}
function winDialog(r){const rewards=el('div','reward-modal reward-breakdown');for(const [title,amount] of [['Premia za poziom',r.baseReward],['Zapłata od klienta',r.client],['Napiwek',r.tip],['Razem',r.reward]])rewards.append(el('span','',title+': '+fmt(amount)+' 🪙'));rewards.append(el('span','','💎 +'+r.rewardGems));if(r.star)rewards.append(el('span','star-earned','⭐ Gwiazdka kulinarna! +10% zarobków'));modal(r.star?'Krytyk przyznał gwiazdkę!':'Poziom ukończony!',r.star?'Twoja restauracja zdobywa uznanie. Każda gwiazdka zwiększa zarobki na stałe.':'Gość jest zachwycony! Następne wyzwanie: poziom '+state.level+'.',[closeButton('➡️ Graj dalej')],rewards)}
function lostDialog(){const actions=[btn('Spróbuj ponownie — za darmo','action',async()=>{if(await act('retry'))$('dialog').close()})];if(!state.critic){if(!state.onHouse)actions.push(btn('🍽️ NA KOSZT FIRMY · +30 s','action house-action',()=>void act('house')));const extra=btn('💎 3 gemy — dodaj 45 sekund','action gold',async()=>{if(await act('extra'))$('dialog').close()});extra.disabled=state.gems<3;actions.push(extra)}actions.push(closeButton('Zamknij'));modal(state.critic?'Koniec ruchów!':'Czas minął!',state.critic?'Krytyk wymaga realizacji w 30 ruchach. Powtórz próbę, aby zdobyć gwiazdkę.':state.onHouse?'Możesz powtórzyć zamówienie lub dokupić 45 sekund. Zapłata klienta i napiwek są już anulowane.':'Dodaj 30 sekund na koszt firmy (bez zapłaty i napiwku) lub kup 45 sekund za gemy.',actions)}
$('help').onclick=()=>modal('Jak grać?','Łącz 3 identyczne wypieki. Czwórka pozioma daje ↔, pionowa ↕, piątka lub skrzyżowanie — 💥. Zamień dwie sąsiednie potrawy specjalne bez dopasowania koloru: bomba + linia = 3 linie, bomba + bomba = obszar 5×5, dwie linie = krzyż. Zbieraj zamówienie przed upływem czasu; co piąty klient to krytyk (30 ruchów, bez zegara). Gwiazdka daje +10% zarobków. Ostatnie 20 s pozwala użyć raz „Na koszt firmy” — +30 s bez zapłaty klienta i napiwku.',[closeButton()]);
const pages={shop:['Sklep kucharza','Kup pomoce, nowe dania i odbierz niespodziankę.'],recipes:['Menu restauracji','Wybierz danie dnia. Droższe potrawy dają większą nagrodę za zamówienie.'],ranking:['Ranking mistrzów','Punkty są przyznawane za ukończone zamówienia.'],profile:['Profil gracza','Twoja kulinarna przygoda.']};
function switchTab(t){if(!['kitchen',...Object.keys(pages)].includes(t))return;tab=t;document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('kitchen').hidden=t!=='kitchen';$('page').hidden=t==='kitchen';if(t!=='kitchen')renderPage();window.scrollTo({top:0,behavior:'instant'})}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('profileTop').onclick=()=>switchTab('profile');
function recipeGrid(isShop){const grid=el('div','grid');RECIPES.forEach((f,i)=>{const t=i+1,owned=state.recipes.includes(t),canBuy=t>6&&t<=6+state.kitchen,card=el('article','product'+(owned?' owned':' locked'));card.append(dish(t),el('strong','',f[1]),el('small','',owned?'Premia +'+t*5+' monet za zamówienie':canBuy?'Kup przepis':'Wymaga kuchni '+(t-6)));let button;if(owned){button=btn(state.equip===t?'✓ Danie dnia':'Wybierz danie','action',()=>void act('equip',t));button.disabled=busy||state.equip===t}else if(canBuy){button=btn(fmt(70*(t-5))+' ●','action gold',()=>void act('buy_recipe',t));button.disabled=busy||state.coins<70*(t-5)}else{button=btn('Zablokowane','action gold',()=>{});button.disabled=true}card.append(button);grid.append(card)});return grid}
function bonusDialog(){const row=el('div','cloches');for(let i=0;i<3;i++){const c=btn('🍽️','cloche',async()=>{for(const other of row.children)other.disabled=true;const r=await act('bonus',i);if(r){c.textContent=r.message.includes('Złota')?'🏆':'🎁';$('dialogBody').querySelector('p').textContent=r.message;burst(c)}else for(const other of row.children)other.disabled=false});c.setAttribute('aria-label','Taca '+(i+1));row.append(c)}modal('Pod przykrywką','Wybierz jedną z tac i odbierz kulinarną niespodziankę!',[closeButton()],row)}
function renderPage(){
 const p=$('page');if(tab==='kitchen')return;p.replaceChildren(el('span','overline','BISTRO BON APPÉTIT! • MATCH-3'),el('h1','',pages[tab][0]),el('p','',pages[tab][1]));
 if(tab==='shop'){p.append(el('h2','','Pomoce kuchenne'));const box=el('div','boost-shop');BOOSTS.forEach((v,i)=>{const d=el('article','product');d.append(el('span','',v[0]),el('strong','',v[1]+' · '+state.boosts[i]),el('small','',v[2]));const b=btn('Kup · '+v[3]+' ●','action gold',()=>void act('boost_buy',i+1));b.disabled=busy||state.coins<v[3];d.append(b);box.append(d)});p.append(box);const bonus=btn('🎁 Pod przykrywką','action gold',bonusDialog);bonus.id='dailyBonus';p.append(el('h2','','Niespodzianka co minutę'),bonus);updateBonus();p.append(el('h2','','Dania do restauracji'),recipeGrid(true))}
 else if(tab==='recipes')p.append(recipeGrid(false));
 else if(tab==='profile'){p.append(el('div','notice',mode==='cloud'?'👨🏻‍🍳 '+name+' · Postępy online i ranking.':mode==='error'?'Nie udało się połączyć z zapisem konta.':'👨🏻‍🍳 Gość · Zapis lokalny. Ranking wymaga zalogowania.'));const stats=el('div','profile-stats');for(const [label,value] of [['Poziom',state.level],['Punkty',state.score],['Obsłużone zamówienia',state.served],['Gwiazdki kulinarne',state.stars],['Premia cenowa','+'+state.stars*10+'%'],['Kuchnia',state.kitchen+' / 6'],['Dania w menu',state.recipes.length+' / 12']]){const d=el('div');d.append(el('strong','',typeof value==='number'?fmt(value):value),el('small','',label));stats.append(d)}p.append(stats);const actions=el('div','profile-actions');if(mode==='guest'){const l=el('a','action','Zaloguj się na JKT Games');l.href='../../#library';if(embedded)l.onclick=e=>{e.preventDefault();portalBack(true)};actions.append(l)}else if(mode==='error')actions.append(btn('Połącz ponownie','action',()=>void connect()));actions.append(btn(audioOn?'Wycisz dźwięk':'Włącz dźwięk','action',()=>{setAudio(!audioOn);renderPage()}));const old=el('a','action gold','Klasyczna kuchnia — tryb łączenia');old.href='classic.html'+(embedded?'?embedded=1':'');actions.append(old);p.append(actions,el('div','notice','Klasyczna wersja Bistro zachowuje własne postępy. Tryb match-3 to osobna rozgrywka i ranking.'))}
 else if(tab==='ranking'){const dest=el('div');p.append(dest);void ranking(dest)}
}
function updateBonus(){const b=$('dailyBonus');if(b){const s=Math.max(0,Math.ceil((state.bonusAt+60000-Date.now())/1000));b.textContent=s?'🎁 Ponownie za '+s+' s':'🎁 Otwórz tajemniczą tacę';b.disabled=busy||s>0}}
setInterval(updateBonus,1000);setInterval(updateTimer,200);
async function ranking(dest){const n=++rankSeq;if(mode!=='cloud'){dest.append(el('div','notice',mode==='error'?'Ranking niedostępny — połącz ponownie.':'Zaloguj się przez JKT Games, aby rywalizować online.'));return}dest.append(el('p','','Pobieranie rankingu…'));try{const {data,error}=await db.rpc('jkt_bistro_match_ranking',{p_limit:50});if(error)throw error;if(n!==rankSeq||!dest.isConnected)return;dest.replaceChildren();if(!data?.length){dest.append(el('div','notice','Nie ma jeszcze wyników. Ukończ pierwsze zamówienie!'));return}for(const r of data){const row=el('div','rank-row'+(r.is_me?' me':''));row.append(el('span','medal',['🥇','🥈','🥉'][Number(r.place)-1]||String(r.place)));const d=el('div');d.append(el('strong','',r.player_name+(r.is_me?' (Ty)':'')),el('small','',fmt(r.served)+' zamówień · kuchnia '+r.kitchen));row.append(d,el('b','',fmt(r.score)+' pkt'));dest.append(row)}}catch(e){if(n===rankSeq&&dest.isConnected)dest.replaceChildren(el('div','notice','Nie udało się pobrać rankingu.'),btn('Spróbuj ponownie','action',()=>{dest.replaceChildren();void ranking(dest)}))}}
async function session(u){const n=++epoch;user=u;busy=false;loading=true;boardMask='';if($('dialog').open)$('dialog').close();$('loading').hidden=false;selected=-1;boost=0;if(u){try{const r=await rpc('load');if(n!==epoch)return;state=r.state;name=r.name;clockOffset=(r.serverNow||Date.now())-Date.now();mode='cloud'}catch(e){if(n!==epoch)return;state=E.initial();mode='error';toast('Zapis online niedostępny. Spróbuj ponownie.','bad')}}else{state=guestLoad();clockOffset=0;mode='guest';name='Gość';guestSave()}if(n!==epoch)return;loading=false;$('loading').hidden=true;document.body.classList.remove('busy');render();if(mode==='error')switchTab('profile');else if(tab==='ranking')renderPage();else if(state.status==='ready')readyDialog();else if(state.status==='lost')lostDialog()}
async function connect(){try{if(!db){const c=window.JKT_CONFIG;if(!c||!window.supabase?.createClient){await session(null);return}db=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'jkt-auth-v1'}});db.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_OUT'||event==='SIGNED_IN'&&s?.user?.id!==user?.id)setTimeout(()=>void session(s?.user||null),0)})}const {data,error}=await db.auth.getSession();if(error)throw error;await session(data.session?.user||null)}catch(e){mode='error';loading=false;$('loading').hidden=true;switchTab('profile');toast('Nie udało się sprawdzić logowania.','bad')}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateTimer()});
const foodImg=new Image();foodImg.onload=()=>document.body.classList.add('has-food-art');foodImg.src='food.webp';render();void connect();

'use strict';
const E=window.BistroMatch,$=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('pl-PL').format(n),wait=ms=>new Promise(r=>setTimeout(r,ms));
const RECIPES=[['🥖','Chrupiące pieczywo'],['🥪','Kanapka bistro'],['🥗','Sałatka ogrodowa'],['🍲','Zupa pomidorowa'],['🍝','Pasta Bruno'],['🍕','Pizza Margherita'],['🍔','Burger mistrza'],['🍗','Kurczak po szefowsku'],['🥞','Naleśniki z jagodami'],['🧁','Czekoladowa babeczka'],['🍰','Tort truskawkowy'],['🎂','Tort Złotej Gwiazdy']];
const PALETTE=[1,6,3,4,11,2],KITCHENS=['Małe bistro','Przytulna kawiarnia','Rodzinna trattoria','Restauracja mistrza','Bistro premium','Złota restauracja'];
const BOOSTS=[['🥄','Łyżka','Usuń wybraną potrawę',45],['💥','Mikser','Usuń kwadrat 3 × 3',90],['🔄','Mieszaj','Wymieszaj całą planszę',60]];
const KEY='jkt-bistro-match3-guest-v1';
function guestLoad(){try{const s=JSON.parse(localStorage.getItem(KEY));if(E.valid(s))return s}catch{}return E.initial()}
function guestSave(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
let state=guestLoad(),db=null,user=null,mode='guest',name='Gość',selected=-1,boost=0,tab='kitchen',busy=false,loading=true,epoch=0,rankSeq=0,toastTimer,comboTimer,hintTimer,audioOn=false,voice=null,activePointer=null;
let visualBoard=state.board;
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
function burst(target,icons=['✨','⭐','✦'],count=13){if(!target)return;const r=target.getBoundingClientRect();for(let i=0;i<count;i++){const p=el('span','particle',icons[i%icons.length]);p.style.left=r.left+r.width/2+'px';p.style.top=r.top+r.height/2+'px';const a=i/count*Math.PI*2,f=45+Math.random()*65;p.style.setProperty('--dx',Math.cos(a)*f+'px');p.style.setProperty('--dy',Math.sin(a)*f+'px');$('particles').append(p);setTimeout(()=>p.remove(),850)}}
function showCombo(txt){const c=$('combo');c.textContent=txt;c.hidden=false;clearTimeout(comboTimer);comboTimer=setTimeout(()=>c.hidden=true,1050)}
function renderBoard(board=state.board,fall=false){
 visualBoard=board;const wrap=$('board');wrap.replaceChildren();
 for(let i=0;i<49;i++){const t=board[i],f=E.base(t),special=t>=20?'💥':t>=10?'↔':'',cell=el('button','tile'+(selected===i?' selected':'')+(special?' special':'')+(fall?' fall':''));cell.type='button';cell.dataset.cell=i;cell.dataset.food=f;if(special)cell.dataset.special=special;cell.setAttribute('aria-label',RECIPES[PALETTE[f-1]-1][1]+(special?' specjalna':'')+', pole '+(i+1));cell.setAttribute('aria-pressed',String(selected===i));cell.append(dish(PALETTE[f-1]));wrap.append(cell)}
}
function render(){
 for(const k of ['level','coins','gems','score'])$(k).textContent=fmt(state[k]);$('boardLevel').textContent=state.level;$('moves').textContent=state.moves;$('moves').parentElement.classList.toggle('danger',state.moves<=5);$('levelPoints').textContent=fmt(state.levelPoints)+' pkt';
 const initialGoals=E.goals(state.level);$('goals').replaceChildren();for(let i=0;i<6;i++)if(initialGoals[i]){const goal=el('div','goal'+(state.goals[i]===0?' complete':''));goal.append(dish(PALETTE[i]),el('strong','',state.goals[i]===0?'✓':String(state.goals[i])));goal.setAttribute('aria-label',RECIPES[PALETTE[i]-1][1]+': pozostało '+state.goals[i]);$('goals').append(goal)}
 $('orderNum').textContent=state.level;$('orderDish').replaceChildren(dish(state.equip).firstElementChild);$('orderName').textContent=RECIPES[state.equip-1][1];
 const remaining=state.goals.reduce((a,b)=>a+b,0),total=initialGoals.reduce((a,b)=>a+b,0);$('goalProgress').firstElementChild.style.width=(100*(total-remaining)/total)+'%';
 $('orderText').textContent=state.status==='ready'?'Wszystkie składniki gotowe!':state.status==='lost'?'Nie zostały już żadne ruchy.':'Zbierz wymagane składniki na planszy.';
 $('serve').disabled=busy||state.status==='playing';$('serve').classList.toggle('ready',state.status==='ready');$('serve').textContent=state.status==='lost'?'Ponów lub dodaj ruchy':'Podaj zamówienie 🍽️';
 $('rewardPreview').textContent='+'+fmt(100+Math.min(state.level,1000)*22+state.kitchen*10+state.equip*5)+' monet · +'+(1+(state.moves>=5?1:0))+' gem';
 $('kitchenName').textContent=KITCHENS[state.kitchen-1];$('kitchenProgress').style.width=state.kitchen/6*100+'%';$('kitchenInfo').textContent='Kuchnia '+state.kitchen+'/6';$('upgrade').textContent=state.kitchen===6?'Maks. poziom':'Ulepsz · '+fmt(100*state.kitchen)+' ●';$('upgrade').disabled=busy||state.kitchen>=6||state.coins<100*state.kitchen;
 for(let i=1;i<=3;i++){$('boost'+i).textContent=state.boosts[i-1];const b=document.querySelector('[data-boost="'+i+'"]');b.disabled=busy||state.status!=='playing'||state.boosts[i-1]<=0;b.classList.toggle('active',boost===i)}$('hint').disabled=busy||state.status!=='playing';
 $('boardHint').textContent=state.status==='ready'?'Gotowe! Podaj zamówienie.':state.status==='lost'?'Brak ruchów — rozpocznij nową próbę.':boost?'Dotknij wybranej potrawy, aby użyć pomocy.':'Zamień sąsiednie potrawy. Ułóż 3 lub więcej.';
 renderBoard();if(tab==='shop'||tab==='recipes'||tab==='profile')renderPage();
}
async function rpc(action,a=0,b=0){const {data,error}=await db.rpc('jkt_bistro_match_action',{p_action:action,p_a:a,p_b:b});if(error)throw Error(error.message);if(!E.valid(data?.state))throw Error('Niepoprawna odpowiedź serwera');return data}
async function animateSteps(steps,chains,special,opEpoch){
 if(!steps?.length)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let n=0;n<Math.min(steps.length,4);n++){
  if(opEpoch!==epoch)return;
  const step=steps[n];for(const k of step.cleared){const c=$('board').querySelector('[data-cell="'+(k-1)+'"]');c?.classList.add('cleared')}
  if(!reduce){fx('merge');if(n===0&&special)showCombo(special===1?'SUPER LINIA!':'MEGA WYBUCH!');if(n>0)showCombo('COMBO ×'+(n+1));await wait(190)}
  if(opEpoch!==epoch)return;renderBoard(step.board,true);if(!reduce)await wait(180)
 }
 if(chains>1){showCombo('COMBO ×'+chains);cheer(5,'Niesamowita kombinacja ×'+chains+'!')}else if(special){cheer(1,'Specjalna potrawa!')}else if(audioOn&&Math.random()<.3)speak(1)
}
async function act(action,a=0,b=0){
 if(busy||loading||mode==='error')return false;
 if(action==='swap'&&(!E.adjacent(a,b)||!E.find(E.swapped(state.board,a,b)).length)){const cell=$('board').querySelector('[data-cell="'+b+'"]');cell?.classList.add('shake');setTimeout(()=>cell?.classList.remove('shake'),300);fx('error');toast('Ułóż co najmniej trzy takie same potrawy. Ruch nie został zużyty.','bad');selected=-1;setTimeout(()=>{if(!busy)renderBoard()},310);return false}
 busy=true;document.body.classList.add('busy');const opEpoch=epoch;selected=-1;boost=0;
 try{
  if(action==='swap')renderBoard(E.swapped(state.board,a,b));
  const result=mode==='cloud'?await rpc(action,a,b):E.act(state,action,a,b);
  if(opEpoch!==epoch)return false;
  await animateSteps(result.steps,result.chains,result.special,opEpoch);if(opEpoch!==epoch)return false;
  state=result.state;if(result.name)name=result.name;if(mode==='guest'&&!guestSave())toast('Nie można zapisać lokalnego postępu.','bad');
  if(action==='serve'){fx('coin');cheer(2,'Świetnie, następne zamówienie czeka!');burst($('serve'),['⭐','🪙','✨']);winDialog(result)}
  else if(action==='upgrade'){fx('upgrade');cheer(3,result.message);toast(result.message)}
  else if(action==='bonus'){fx('coin');cheer(4,result.message);toast(result.message)}
  else if(!['swap','boost_use'].includes(action)){fx('click');toast(result.message)}
  else if(state.status==='ready'){cheer(4,'Wszystko gotowe! Podajmy klientowi danie.');burst($('goals'));readyDialog()}
  else if(state.status==='lost'){lostDialog()}
  else if(result.chains>1||result.special)toast(result.message);
  return result;
 }catch(e){if(opEpoch===epoch){fx('error');toast(e.message||'Operacja nie powiodła się','bad');if(!navigator.onLine&&mode==='cloud')toast('Brak internetu. Wróć po odzyskaniu połączenia.','bad')}return false}
 finally{if(opEpoch===epoch){busy=false;document.body.classList.remove('busy');render()}}
}
function selectCell(i){if(busy||loading||mode==='error'||i<0||i>=49)return;if(state.status==='ready'){readyDialog();return}if(state.status==='lost'){lostDialog();return}if(boost){void act('boost_use',boost,i);return}if(selected===i){selected=-1;renderBoard();return}if(E.adjacent(selected,i)){void act('swap',selected,i);return}selected=i;fx('click');renderBoard()}
$('board').addEventListener('pointerdown',e=>{const c=e.target.closest('[data-cell]');if(!c||busy)return;activePointer={id:e.pointerId,i:Number(c.dataset.cell),x:e.clientX,y:e.clientY};try{$('board').setPointerCapture(e.pointerId)}catch{}});
$('board').addEventListener('pointerup',e=>{const p=activePointer;activePointer=null;if(!p||p.id!==e.pointerId||busy)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!boost&&state.status==='playing'&&Math.hypot(dx,dy)>10){let dst=p.i+(Math.abs(dx)>Math.abs(dy)?(dx>0?1:-1):(dy>0?7:-7));if(E.adjacent(p.i,dst)){void act('swap',p.i,dst);return}}const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');selectCell(c?Number(c.dataset.cell):p.i)});
$('board').addEventListener('pointercancel',()=>activePointer=null);
$('board').addEventListener('click',e=>{if(e.detail!==0)return;const c=e.target.closest('[data-cell]');if(c)selectCell(Number(c.dataset.cell))});
document.querySelectorAll('[data-boost]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.boost);if(busy||!state.boosts[i-1]||state.status!=='playing')return;if(i===3){void act('boost_use',3,0);return}boost=boost===i?0:i;selected=-1;render()});
$('hint').onclick=()=>{const h=E.hint(state.board);if(!h)return;clearTimeout(hintTimer);for(const i of h)$('board').querySelector('[data-cell="'+i+'"]')?.classList.add('hinted');hintTimer=setTimeout(()=>$('board').querySelectorAll('.hinted').forEach(e=>e.classList.remove('hinted')),2300)};
$('audio').onclick=()=>setAudio(!audioOn);$('voiceBtn').onclick=()=>{if(!audioOn)setAudio(true);else speak(0)};
$('upgrade').onclick=()=>void act('upgrade');$('serve').onclick=()=>state.status==='lost'?lostDialog():void act('serve');
function modal(title,message,actions=[],extra=null){const d=$('dialog');$('dialogBody').replaceChildren(el('h2','',title),el('p','',message));if(extra)$('dialogBody').append(extra);$('dialogActions').replaceChildren(...actions);if(!d.open)d.showModal()}
const closeButton=(text='Wróć do gry')=>btn(text,'action gold',()=>$('dialog').close());
function readyDialog(){modal('Zamówienie gotowe!','Bruno zebrał wszystkie składniki. Podaj klientowi '+RECIPES[state.equip-1][1].toLowerCase()+' i odbierz nagrodę!',[btn('🍽️ Podaj zamówienie','action',()=>void act('serve')),closeButton('Jeszcze nie')],dish(state.equip,'dish order-dish'))}
function winDialog(r){const rewards=el('div','reward-modal');rewards.append(el('span','','🪙 +'+fmt(r.reward)),el('span','','💎 +'+r.rewardGems));modal('Poziom ukończony!','Gość jest zachwycony! Następne wyzwanie: poziom '+state.level+'.',[closeButton('➡️ Graj dalej')],rewards)}
function lostDialog(){const extra=btn('💎 3 gemy — dodaj 5 ruchów','action gold',async()=>{if(await act('extra'))$('dialog').close()});extra.disabled=state.gems<3;modal('Skończyły się ruchy!','Nie martw się, Bruno zawsze ma kolejny plan. Powtórz poziom lub wykorzystaj gemy.',[btn('Spróbuj ponownie — za darmo','action',async()=>{if(await act('retry'))$('dialog').close()}),extra,closeButton('Zamknij')])}
$('help').onclick=()=>modal('Jak grać?','Przeciągnij potrawę na sąsiednią lub kliknij dwie sąsiednie potrawy. Połącz trzy identyczne w poziomie albo pionie. Czwórka tworzy potrawę z poziomą linią, piątka lub większa grupa tworzy bombę 3×3. Zbierz składniki, podaj danie, zarób monety i rozwijaj kuchnię.',[closeButton()]);
const pages={shop:['Sklep kucharza','Kup pomoce, nowe dania i odbierz niespodziankę.'],recipes:['Menu restauracji','Wybierz danie dnia. Droższe potrawy dają większą nagrodę za zamówienie.'],ranking:['Ranking mistrzów','Punkty są przyznawane za ukończone zamówienia.'],profile:['Profil gracza','Twoja kulinarna przygoda.']};
function switchTab(t){if(!['kitchen',...Object.keys(pages)].includes(t))return;tab=t;document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('kitchen').hidden=t!=='kitchen';$('page').hidden=t==='kitchen';if(t!=='kitchen')renderPage();window.scrollTo({top:0,behavior:'instant'})}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('profileTop').onclick=()=>switchTab('profile');
function recipeGrid(isShop){const grid=el('div','grid');RECIPES.forEach((f,i)=>{const t=i+1,owned=state.recipes.includes(t),canBuy=t>6&&t<=6+state.kitchen,card=el('article','product'+(owned?' owned':' locked'));card.append(dish(t),el('strong','',f[1]),el('small','',owned?'Premia +'+t*5+' monet za zamówienie':canBuy?'Kup przepis':'Wymaga kuchni '+(t-6)));let button;if(owned){button=btn(state.equip===t?'✓ Danie dnia':'Wybierz danie','action',()=>void act('equip',t));button.disabled=busy||state.equip===t}else if(canBuy){button=btn(fmt(70*(t-5))+' ●','action gold',()=>void act('buy_recipe',t));button.disabled=busy||state.coins<70*(t-5)}else{button=btn('Zablokowane','action gold',()=>{});button.disabled=true}card.append(button);grid.append(card)});return grid}
function bonusDialog(){const row=el('div','cloches');for(let i=0;i<3;i++){const c=btn('🍽️','cloche',async()=>{for(const other of row.children)other.disabled=true;const r=await act('bonus',i);if(r){c.textContent=r.message.includes('Złota')?'🏆':'🎁';$('dialogBody').querySelector('p').textContent=r.message;burst(c)}else for(const other of row.children)other.disabled=false});c.setAttribute('aria-label','Taca '+(i+1));row.append(c)}modal('Pod przykrywką','Wybierz jedną z tac i odbierz kulinarną niespodziankę!',[closeButton()],row)}
function renderPage(){
 const p=$('page');if(tab==='kitchen')return;p.replaceChildren(el('span','overline','BISTRO BON APPÉTIT! • MATCH-3'),el('h1','',pages[tab][0]),el('p','',pages[tab][1]));
 if(tab==='shop'){p.append(el('h2','','Pomoce kuchenne'));const box=el('div','boost-shop');BOOSTS.forEach((v,i)=>{const d=el('article','product');d.append(el('span','',v[0]),el('strong','',v[1]+' · '+state.boosts[i]),el('small','',v[2]));const b=btn('Kup · '+v[3]+' ●','action gold',()=>void act('boost_buy',i+1));b.disabled=busy||state.coins<v[3];d.append(b);box.append(d)});p.append(box);const bonus=btn('🎁 Pod przykrywką','action gold',bonusDialog);bonus.id='dailyBonus';p.append(el('h2','','Niespodzianka co minutę'),bonus);updateBonus();p.append(el('h2','','Dania do restauracji'),recipeGrid(true))}
 else if(tab==='recipes')p.append(recipeGrid(false));
 else if(tab==='profile'){p.append(el('div','notice',mode==='cloud'?'👨🏻‍🍳 '+name+' · Postępy online i ranking.':mode==='error'?'Nie udało się połączyć z zapisem konta.':'👨🏻‍🍳 Gość · Zapis lokalny. Ranking wymaga zalogowania.'));const stats=el('div','profile-stats');for(const [label,value] of [['Poziom',state.level],['Punkty',state.score],['Obsłużone zamówienia',state.served],['Kuchnia',state.kitchen+' / 6'],['Dania w menu',state.recipes.length+' / 12']]){const d=el('div');d.append(el('strong','',typeof value==='number'?fmt(value):value),el('small','',label));stats.append(d)}p.append(stats);const actions=el('div','profile-actions');if(mode==='guest'){const l=el('a','action','Zaloguj się na JKT Games');l.href='../../#library';actions.append(l)}else if(mode==='error')actions.append(btn('Połącz ponownie','action',()=>void connect()));actions.append(btn(audioOn?'Wycisz dźwięk':'Włącz dźwięk','action',()=>{setAudio(!audioOn);renderPage()}));const old=el('a','action gold','Klasyczna kuchnia — tryb łączenia');old.href='classic.html';actions.append(old);p.append(actions,el('div','notice','Klasyczna wersja Bistro zachowuje własne postępy. Tryb match-3 to osobna rozgrywka i ranking.'))}
 else if(tab==='ranking'){const dest=el('div');p.append(dest);void ranking(dest)}
}
function updateBonus(){const b=$('dailyBonus');if(b){const s=Math.max(0,Math.ceil((state.bonusAt+60000-Date.now())/1000));b.textContent=s?'🎁 Ponownie za '+s+' s':'🎁 Otwórz tajemniczą tacę';b.disabled=busy||s>0}}
setInterval(updateBonus,1000);
async function ranking(dest){const n=++rankSeq;if(mode!=='cloud'){dest.append(el('div','notice',mode==='error'?'Ranking niedostępny — połącz ponownie.':'Zaloguj się przez JKT Games, aby rywalizować online.'));return}dest.append(el('p','','Pobieranie rankingu…'));try{const {data,error}=await db.rpc('jkt_bistro_match_ranking',{p_limit:50});if(error)throw error;if(n!==rankSeq||!dest.isConnected)return;dest.replaceChildren();if(!data?.length){dest.append(el('div','notice','Nie ma jeszcze wyników. Ukończ pierwsze zamówienie!'));return}for(const r of data){const row=el('div','rank-row'+(r.is_me?' me':''));row.append(el('span','medal',['🥇','🥈','🥉'][Number(r.place)-1]||String(r.place)));const d=el('div');d.append(el('strong','',r.player_name+(r.is_me?' (Ty)':'')),el('small','',fmt(r.served)+' zamówień · kuchnia '+r.kitchen));row.append(d,el('b','',fmt(r.score)+' pkt'));dest.append(row)}}catch(e){if(n===rankSeq&&dest.isConnected)dest.replaceChildren(el('div','notice','Nie udało się pobrać rankingu.'),btn('Spróbuj ponownie','action',()=>{dest.replaceChildren();void ranking(dest)}))}}
async function session(u){const n=++epoch;user=u;busy=false;loading=true;$('loading').hidden=false;selected=-1;boost=0;if(u){try{const r=await rpc('load');if(n!==epoch)return;state=r.state;name=r.name;mode='cloud'}catch(e){if(n!==epoch)return;state=E.initial();mode='error';toast('Zapis online niedostępny. Spróbuj ponownie.','bad')}}else{state=guestLoad();mode='guest';name='Gość';guestSave()}if(n!==epoch)return;loading=false;$('loading').hidden=true;document.body.classList.remove('busy');render();if(mode==='error')switchTab('profile');else if(tab==='ranking')renderPage();else if(state.status==='ready')readyDialog();else if(state.status==='lost')lostDialog()}
async function connect(){try{if(!db){const c=window.JKT_CONFIG;if(!c||!window.supabase?.createClient){await session(null);return}db=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'jkt-auth-v1'}});db.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_OUT'||event==='SIGNED_IN'&&s?.user?.id!==user?.id)setTimeout(()=>void session(s?.user||null),0)})}const {data,error}=await db.auth.getSession();if(error)throw error;await session(data.session?.user||null)}catch(e){mode='error';loading=false;$('loading').hidden=true;switchTab('profile');toast('Nie udało się sprawdzić logowania.','bad')}}
const foodImg=new Image();foodImg.onload=()=>document.body.classList.add('has-food-art');foodImg.src='food.webp';render();void connect();

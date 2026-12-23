'use strict';
const classicEmbedded=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
if(classicEmbedded)document.querySelector('.back').href='index.html?embedded=1&v=3';
const $=id=>document.getElementById(id);
const fmt=n=>new Intl.NumberFormat('pl-PL').format(n);
const FOODS=[
 ['🥖','Chrupiące pieczywo','Prosto z pieca.'],['🥪','Kanapka bistro','Świeża, chrupiąca przekąska.'],['🥗','Sałatka ogrodowa','Pełna kolorów i aromatu.'],['🍲','Zupa pomidorowa','Domowy krem z pomidorów.'],['🍝','Pasta Bruno','Sekretny sos szefa kuchni.'],['🍕','Pizza Margherita','Z chrupiącym brzegiem.'],['🍔','Burger mistrza','Soczysta uczta bistro.'],['🍗','Kurczak po szefowsku','Złocisty i aromatyczny.'],['🥞','Naleśniki z jagodami','Owocowe małe święto.'],['🧁','Czekoladowa babeczka','Słodka chwila radości.'],['🍰','Tort truskawkowy','Wyjątkowy deser.'],['🎂','Tort Złotej Gwiazdy','Największe dzieło Bruno!']
];
const KITCHENS=['Małe bistro','Przytulna kawiarnia','Rodzinna trattoria','Restauracja mistrza','Bistro premium','Złota restauracja'];
const KEY='jkt-bistro-guest-v1';
const initial=()=>({board:[1,1,2,1,1,...Array(20).fill(0)],coins:160,gems:8,kitchen:1,score:0,served:0,discovered:2,merges:0,target:2,bonusAt:0,revision:0});
const active=s=>Math.min(25,14+s.kitchen*2), buyCost=t=>10*2**(t-1), sellValue=t=>5*2**(t-1);
const valid=s=>s&&Array.isArray(s.board)&&s.board.length===25&&s.board.every(t=>Number.isInteger(t)&&t>=0&&t<=12)&&['coins','gems','kitchen','score','served','discovered','merges','target','bonusAt','revision'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.kitchen>=1&&s.kitchen<=6&&s.target>=1&&s.target<=12&&s.discovered>=2&&s.discovered<=12;
function guestLoad(){try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))return s;}catch{}return initial()}
function guestSave(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
function guestAct(s,action,a=0,b=0,now=Date.now(),random=Math.random){
 const v=JSON.parse(JSON.stringify(s)), n=active(v);let msg='';
 const fail=t=>{throw Error(t)}, at=i=>Number.isInteger(i)&&i>=0&&i<n;
 if(action==='buy'||action==='gemBuy'){
  if(a<1||a>Math.min(v.discovered,v.kitchen+1,10))fail('Ten przepis jest jeszcze zablokowany');
  const i=v.board.findIndex((t,i)=>!t&&i<n);if(i<0)fail('Brakuje miejsca na blacie');
  if(action==='gemBuy'){if(v.gems<a)fail('Za mało gemów');v.gems-=a}else{const c=buyCost(a);if(v.coins<c)fail('Za mało monet');v.coins-=c}
  v.board[i]=a;msg='Produkt na blacie!';
 }else if(action==='merge'){
  if(!at(a)||!at(b)||a===b)fail('Wybierz dwa pola');
  const t=v.board[a],u=v.board[b];if(!t)fail('Wybierz potrawę');
  if(!u){v.board[a]=0;v.board[b]=t;msg='Przeniesiono'}
  else if(t===u&&t<12){v.board[a]=0;v.board[b]=t+1;v.merges++;v.score+=5*(t+1);if(t+1>v.discovered){v.discovered=t+1;v.gems+=2;msg='Nowy przepis! +2 gemy'}else msg='Połączono!'}
  else fail('Połącz dwie identyczne potrawy');
 }else if(action==='serve'){
  if(!at(a)||v.board[a]!==v.target)fail('To nie jest zamówiona potrawa');
  v.board[a]=0;v.coins+=28+18*v.target*v.target;v.score+=50*v.target;v.served++;if(v.served%3===0)v.gems++;v.target=1+(v.served*7+1)%Math.max(2,Math.min(v.discovered,v.kitchen+2,12));msg='Zamówienie gotowe!';
 }else if(action==='sell'){
  if(!at(a)||!v.board[a])fail('Wybierz potrawę');v.coins+=sellValue(v.board[a]);v.board[a]=0;msg='Sprzedano';
 }else if(action==='upgrade'){
  if(v.kitchen>=6)fail('Kuchnia jest już maksymalna');const c=100*v.kitchen;if(v.coins<c)fail('Za mało monet');v.coins-=c;v.kitchen++;v.score+=100*v.kitchen;v.gems+=2;msg='Ulepszono kuchnię! +2 gemy';
 }else if(action==='bonus'){
  if(a<0||a>2||now<v.bonusAt+60000)fail('Danie niespodzianka jeszcze niegotowe');v.bonusAt=now;
  if(Math.floor(random()*3)===a){v.coins+=75;v.gems+=2;msg='Złota taca! +75 monet i 2 gemy'}else{v.coins+=20;msg='Smakowita nagroda! +20 monet'}
 }else fail('Nieznana akcja');
 v.coins=Math.min(v.coins,100000000);v.gems=Math.min(v.gems,1000000);v.revision++;return {state:v,message:msg};
}
let state=guestLoad(),user=null,db=null,mode='guest',name='Gość',selected=-1,tab='kitchen',busy=false,loading=true,toastTimer,rankSeq=0,sessionSeq=0,animated=-1,audioOn=false,voiceOn=false;
const music=new Audio('music.mp3');music.loop=true;music.volume=.27;music.preload='none';
const voiceClips=['male-welcome.mp3','male-merge.mp3','male-serve.mp3','male-upgrade.mp3','male-bonus.mp3'];
const fxClips={click:'fx-click.mp3',merge:'fx-merge.mp3',coin:'fx-coin.mp3',upgrade:'fx-upgrade.mp3',error:'fx-error.mp3'};
let speechAudio=null; const phrases=['Witaj w moim bistro!','Ale pyszności!','Zamówienie gotowe!','Kuchnia rośnie!','Brawo, mistrzu smaku!'];
function speak(i){if(!audioOn)return;try{speechAudio?.pause();speechAudio=new Audio(voiceClips[i]);speechAudio.volume=.8;speechAudio.play().catch(()=>{if('speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(phrases[i]);u.lang='pl-PL';u.rate=.94;u.pitch=1.05;speechSynthesis.speak(u)}})}catch{}}
function fx(key){if(!audioOn)return;const a=new Audio(fxClips[key]||fxClips.click);a.volume=.35;a.play().catch(()=>{})}
function setAudio(on){audioOn=on;$('audio').textContent=on?'🔊':'🔇';$('audio').setAttribute('aria-label',on?'Wycisz dźwięk':'Włącz dźwięk');try{localStorage.setItem('jkt-bistro-audio',on?'1':'0')}catch{}if(on){music.play().catch(()=>{});speak(0)}else{music.pause();speechAudio?.pause();if('speechSynthesis'in window)speechSynthesis.cancel()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();speechAudio?.pause()}else if(audioOn)music.play().catch(()=>{})});
function cheer(i,message){$('chefSpeech').textContent=message||phrases[i];speak(i);document.querySelector('.hero').classList.add('celebrate');setTimeout(()=>document.querySelector('.hero').classList.remove('celebrate'),650)}
function toast(msg,kind='good'){const el=$('toast');el.textContent=msg;el.className='toast '+kind;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200)}
function burst(el,icons=['✦','✨','⭐']){if(!el)return;const r=el.getBoundingClientRect();for(let i=0;i<13;i++){const p=document.createElement('span');p.className='particle';p.textContent=icons[i%icons.length];p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height/2)+'px';const a=i/13*Math.PI*2;p.style.setProperty('--dx',Math.cos(a)*(45+Math.random()*65)+'px');p.style.setProperty('--dy',Math.sin(a)*(45+Math.random()*65)+'px');$('particles').append(p);setTimeout(()=>p.remove(),950)}}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(text,cls,handler){const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b}
function dishIcon(t,cls='food'){const p=el('div',cls);const s=el('span','dish-art',FOODS[t-1][0]);s.dataset.tier=t;s.style.setProperty('--sx',((t-1)%4)*100/3+'%');s.style.setProperty('--sy',Math.floor((t-1)/4)*50+'%');p.append(s);return p}
function renderBoard(){
 const b=$('board'),n=active(state);b.replaceChildren();
 const selectedTier=state.board[selected]||0;
 for(let i=0;i<25;i++){
  const t=state.board[i],locked=i>=n,cell=el('button','tile'+(locked?' locked':!t?' empty':'')+(selected===i?' selected':'')+(t&&selectedTier===t&&selected!==i&&t<12?' match':'')+(animated===i?' new':''));
  cell.type='button';cell.dataset.cell=i;cell.disabled=locked;cell.setAttribute('aria-label',locked?'Pole zablokowane':t?FOODS[t-1][1]+', poziom '+t:'Puste pole '+(i+1));cell.setAttribute('aria-pressed',String(selected===i));
  if(locked)cell.append(el('span','','🔒'));else if(t){cell.append(dishIcon(t));cell.append(el('small','tier',String(t)))}
  b.append(cell);
 }
 $('boardCount').textContent=state.board.slice(0,n).filter(Boolean).length+' / '+n;
 setTimeout(()=>{animated=-1},550);
}
function render(){
 $('level').textContent=state.kitchen+' / 6';for(const k of ['coins','gems','score'])$(k).textContent=fmt(state[k]);
 $('orderCount').textContent='#'+String(state.served+1).padStart(2,'0');$('orderFood').replaceChildren(dishIcon(state.target,'order-dish'));$('orderName').textContent=FOODS[state.target-1][1];$('orderReward').textContent='+'+fmt(28+18*state.target**2)+' monet · +'+50*state.target+' pkt';
 $('serve').disabled=busy||!state.board.slice(0,active(state)).includes(state.target);
 $('kitchenName').textContent=KITCHENS[state.kitchen-1];$('kitchenProgress').style.width=state.kitchen/6*100+'%';$('upgradeInfo').textContent=state.kitchen===6?'Maksymalny poziom kuchni':'Odblokuj '+Math.min(2,25-active(state))+' pola i nowe zakupy';$('upgrade').textContent=state.kitchen===6?'Maks. poziom':'Ulepsz · '+fmt(100*state.kitchen)+' ●';$('upgrade').disabled=busy||state.kitchen>=6||state.coins<100*state.kitchen;
 $('buy').disabled=busy||state.coins<10||!state.board.slice(0,active(state)).includes(0);
 if(!state.board[selected]||selected>=active(state))selected=-1;
 const t=state.board[selected];$('selectionIcon').textContent=t?FOODS[t-1][0]:'✦';$('selectionName').textContent=t?FOODS[t-1][1]+' · poziom '+t:'Wybierz potrawę';$('selectionHint').textContent=t?'Połącz, przenieś lub sprzedaj za '+fmt(sellValue(t))+' monet.':'Dotknij lub przeciągnij na identyczną potrawę.';$('sell').disabled=busy||!t;
 renderBoard();updateBonus();if(tab==='shop'||tab==='recipes'||tab==='profile')renderPage();
}
function updateBonus(){const secs=Math.max(0,Math.ceil((state.bonusAt+60000-Date.now())/1000));$('bonusTime').textContent=secs?'Ponownie za '+secs+' s':'Wybierz jedną z 3 tac!';$('bonus').disabled=busy||secs>0}
async function rpc(action,a=0,b=0){const {data,error}=await db.rpc('jkt_bistro_action',{p_action:action,p_a:a,p_b:b});if(error)throw Error(error.message);if(!data||!valid(data.state))throw Error('Niepoprawna odpowiedź serwera');return data}
async function act(action,a=0,b=0){
 if(busy||loading||mode==='error')return false;
 busy=true;document.body.classList.add('busy');const epoch=sessionSeq,old=state,before=selected;render();
 try{
  const result=mode==='cloud'?await rpc(action,a,b):guestAct(state,action,a,b);
  if(epoch!==sessionSeq)return false;
  state=result.state;if(mode==='guest'&&!guestSave())toast('Pamięć lokalna niedostępna — zapis nie zostanie zachowany.','bad');
  if(result.name)name=result.name;
  if(action==='merge'){selected=b;animated=b;if(state.merges!==old.merges){fx('merge');cheer(1,result.message);toast(result.message);requestAnimationFrame(()=>burst(document.querySelector('[data-cell="'+b+'"]')))}else fx('click')}
  if(action==='sell'||action==='serve'){selected=-1;fx('coin');toast(result.message);if(action==='serve'){cheer(2,'Brawo! Klient jest zachwycony.');burst($('serve'),['✦','🪙','✨'])}}
  if(action==='buy'||action==='gemBuy'){const idx=state.board.findIndex((t,i)=>t&&!old.board[i]);selected=idx;animated=idx;fx('click');toast(result.message)}
  if(action==='upgrade'){fx('upgrade');cheer(3,result.message);toast(result.message);burst($('upgrade'),['✨','🍴','⭐'])}
  if(action==='bonus'){fx('coin');cheer(4,result.message);toast(result.message);burst($('bonus'),['🎉','🪙','✨'])}
  return result;
 }catch(e){if(epoch===sessionSeq){selected=before;fx('error');toast(e.message||'Operacja nie powiodła się','bad');if(!navigator.onLine&&mode==='cloud')toast('Brak internetu. Wróć po odzyskaniu połączenia.','bad')}return false}
 finally{if(epoch===sessionSeq){busy=false;document.body.classList.remove('busy');render()}}
}
function selectCell(i){if(busy||loading||i>=active(state)||mode==='error')return;if(selected===i){selected=-1;render();return}if(selected>=0&&state.board[selected]&&(!state.board[i]||state.board[i]===state.board[selected])){void act('merge',selected,i);return}if(state.board[i]){selected=i;fx('click');render()}else{selected=-1;render()}}
let pointer=null;
$('board').addEventListener('pointerdown',e=>{const cell=e.target.closest('[data-cell]');if(!cell||cell.disabled||busy)return;pointer={id:e.pointerId,i:Number(cell.dataset.cell),x:e.clientX,y:e.clientY};try{$('board').setPointerCapture(e.pointerId)}catch{}});
$('board').addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const p=pointer;pointer=null;const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]'),i=cell?Number(cell.dataset.cell):-1;if(i<0||i>=active(state))return;if(i!==p.i&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>8&&state.board[p.i]){selected=p.i;void act('merge',p.i,i)}else selectCell(i)});
$('board').addEventListener('pointercancel',()=>pointer=null);
$('board').addEventListener('click',e=>{if(e.detail!==0)return;const c=e.target.closest('[data-cell]');if(c&&!c.disabled)selectCell(Number(c.dataset.cell))});
$('buy').onclick=()=>void act('buy',1);$('serve').onclick=()=>{const i=selected>=0&&state.board[selected]===state.target?selected:state.board.findIndex((t,i)=>i<active(state)&&t===state.target);if(i>=0)void act('serve',i)};$('sell').onclick=()=>{if(selected>=0)void act('sell',selected)};$('upgrade').onclick=()=>void act('upgrade');$('audio').onclick=()=>setAudio(!audioOn);$('voiceBtn').onclick=()=>{if(!audioOn)setAudio(true);else speak(0)};
function modal(title,message){$('dialogBody').replaceChildren(el('h2','',title),el('p','',message));if(!$('dialog').open)$('dialog').showModal()}
$('dialogClose').onclick=()=>$('dialog').close();
$('help').onclick=()=>modal('Jak grać?','Kliknij potrawę, a potem drugą identyczną, lub przeciągnij ją na drugą. W ten sposób tworzysz kolejny przepis. Kupuj składniki, podawaj zamówienia i zarabiaj monety. Ulepszaj lokal, aby otwierać nowe pola. Co minutę możesz wybrać tajemniczą tacę. Zalogowani gracze zapisują postęp na serwerze i rywalizują w rankingu.');
$('bonus').onclick=()=>{modal('Pod przykrywką','Pod jedną z trzech tac ukrywa się złota niespodzianka! Wybierz dowolną.');const row=el('div','cloches');for(let i=0;i<3;i++){const c=button('🍽️','cloche',async()=>{for(const x of row.children)x.disabled=true;const r=await act('bonus',i);if(r){c.textContent=r.message.includes('Złota')?'🏆':'🎁';$('dialogBody').querySelector('p').textContent=r.message;burst(c)}else for(const x of row.children)x.disabled=false});c.setAttribute('aria-label','Taca '+(i+1));row.append(c)}$('dialogBody').append(row)};
const pages={shop:['Sklep kucharza','Kup odblokowane potrawy za monety lub gemy.'],recipes:['Księga przepisów','Odkrywaj coraz lepsze dania, łącząc identyczne potrawy.'],ranking:['Ranking mistrzów','Najwięcej punktów zdobywają najlepsi szefowie kuchni.'],profile:['Profil gracza','Twoja kulinarna podróż.']};
function switchTab(t){if(!['kitchen',...Object.keys(pages)].includes(t))return;tab=t;document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('kitchen').hidden=t!=='kitchen';$('page').hidden=t==='kitchen';if(t!=='kitchen')renderPage();window.scrollTo({top:0,behavior:'instant'})}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));$('profileTop').onclick=()=>switchTab('profile');
function renderPage(){
 const p=$('page');if(tab==='kitchen')return;p.replaceChildren(el('span','eyebrow','BISTRO BON APPÉTIT!'),el('h1','',pages[tab][0]),el('p','',pages[tab][1]));
 if(tab==='shop'||tab==='recipes'){
  if(tab==='shop')p.append(el('div','notice','Dania można kupować po odkryciu przepisu i osiągnięciu odpowiedniego poziomu kuchni. Gemy zdobywasz wyłącznie w grze.'));
  const grid=el('div','product-grid');FOODS.forEach((f,i)=>{const t=i+1,known=t<=state.discovered,buyable=t<=Math.min(state.discovered,state.kitchen+1,10),card=el('article','product'+(known?'':' locked'));card.append(known?dishIcon(t,'dish'):el('div','dish','🔒'),el('strong','',known?f[1]:'Nieodkryta potrawa'),el('small','','Poziom '+t+(tab==='recipes'&&known?' • '+f[2]:'')));
   if(tab==='shop'){if(buyable){const options=el('div','buy-options'),coins=button(fmt(buyCost(t))+' ●','btn',()=>void act('buy',t)),gems=button(t+' ◆','btn gem-btn',()=>void act('gemBuy',t));coins.disabled=busy||state.coins<buyCost(t)||!state.board.slice(0,active(state)).includes(0);gems.disabled=busy||state.gems<t||!state.board.slice(0,active(state)).includes(0);options.append(coins,gems);card.append(options)}else card.append(el('small','',known?'Wymaga wyższej kuchni':'Połącz potrawy, aby odkryć'))}
   grid.append(card)
  });p.append(grid);
 }else if(tab==='profile'){
  p.append(el('div','notice',mode==='cloud'?'👨🏻‍🍳 '+name+' · Zalogowano przez JKT Games. Ranking i postęp na serwerze.':mode==='error'?'Nie udało się połączyć z zapisem konta. Spróbuj ponownie.':'👨🏻‍🍳 Gość · Zapis lokalny na tym urządzeniu. Ranking wymaga logowania.'));
  const stats=el('div','profile-stats');for(const [label,value] of [['Punkty',state.score],['Obsłużone zamówienia',state.served],['Połączone potrawy',state.merges],['Odkryte przepisy',state.discovered+' / 12'],['Poziom kuchni',state.kitchen+' / 6']]){const d=el('div');d.append(el('strong','',typeof value==='number'?fmt(value):value),el('small','',label));stats.append(d)}p.append(stats);
  const a=el('div','profile-actions');if(mode==='guest'){const l=el('a','btn','Zaloguj się na JKT Games');l.href='../../#library';if(classicEmbedded)l.onclick=e=>{e.preventDefault();parent.postMessage({type:'jkt-bistro-login'},location.origin)};a.append(l)}else if(mode==='error')a.append(button('Połącz ponownie','btn',()=>void connect()));a.append(button(audioOn?'Wycisz dźwięk':'Włącz dźwięk','btn',()=>{setAudio(!audioOn);renderPage()}));p.append(a);
 }else if(tab==='ranking'){
  const dest=el('div');dest.id='rankList';p.append(dest);void ranking(dest);
 }
}
async function ranking(dest){const seq=++rankSeq;
 if(mode!=='cloud'){dest.append(el('div','notice',mode==='error'?'Ranking niedostępny — połącz się ponownie.':'Zaloguj się przez JKT Games, aby rywalizować w rankingu online.'));return}
 dest.append(el('p','','Pobieranie rankingu…'));
 try{const{data,error}=await db.rpc('jkt_bistro_ranking',{p_limit:50});if(error)throw error;if(seq!==rankSeq||tab!=='ranking'||!dest.isConnected)return;dest.replaceChildren();if(!data?.length){dest.append(el('div','notice','Nie ma jeszcze wyników. Zdobądź pierwsze punkty!'));return}
 for(const r of data){const row=el('div','rank-row'+(r.is_me?' me':''));row.append(el('span','rank-medal',['🥇','🥈','🥉'][Number(r.place)-1]||String(r.place)));const d=el('div');d.append(el('strong','',r.player_name+(r.is_me?' (Ty)':'')),el('small','',fmt(r.served)+' zamówień · kuchnia '+r.kitchen));row.append(d,el('b','',fmt(r.score)+' pkt'));dest.append(row)}
 }catch(e){if(seq===rankSeq&&dest.isConnected){dest.replaceChildren(el('div','notice','Nie udało się pobrać rankingu.'),button('Spróbuj ponownie','btn',()=>{dest.replaceChildren();void ranking(dest)}))}}
}
async function session(u){
 const seq=++sessionSeq;user=u;busy=false;loading=true;$('loading').hidden=false;selected=-1;
 if(u){try{const result=await rpc('load');if(seq!==sessionSeq)return;state=result.state;name=result.name;mode='cloud'}catch(e){if(seq!==sessionSeq)return;mode='error';state=initial();toast('Zapis online niedostępny. Spróbuj ponownie w profilu.','bad')}}else{state=guestLoad();mode='guest';name='Gość'}
 if(seq!==sessionSeq)return;loading=false;$('loading').hidden=true;document.body.classList.remove('busy');render();if(mode==='error')switchTab('profile');else if(tab==='ranking')renderPage();
}
async function connect(){try{if(!db){const c=window.JKT_CONFIG;if(!c||!window.supabase?.createClient){await session(null);return}db=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'jkt-auth-v1'}});db.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_OUT'||event==='SIGNED_IN'&&s?.user?.id!==user?.id)setTimeout(()=>void session(s?.user||null),0)})}
 const{data,error}=await db.auth.getSession();if(error)throw error;await session(data.session?.user||null);
 }catch(e){mode='error';loading=false;$('loading').hidden=true;switchTab('profile');toast('Nie udało się sprawdzić logowania.','bad')}}
const img=new Image();img.onload=()=>document.querySelector('.hero').classList.add('has-art');img.src='chef.webp';
const foodImg=new Image();foodImg.onload=()=>document.body.classList.add('has-food-art');foodImg.src='food.webp';
setInterval(updateBonus,1000);render();void connect();
// Exported pure reducer for local tests, not used by the online ranking.
if(typeof module!=='undefined')module.exports={initial,guestAct,valid};

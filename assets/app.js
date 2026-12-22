'use strict';
const $=id=>document.getElementById(id);
const lang={
pl:{manageAccess:'Zarządzaj dostępem',accessInfo:'Konta pojawią się po pierwszym zalogowaniu przez Google. Wybierz poziom dostępu i zapisz zmiany.',accessRefresh:'Odśwież',accessRole:'Poziom dostępu',accessAdmin:'Administrator',accessMember:'Członek rodziny',accessNone:'Brak dostępu',accessSelf:'To Twoje konto. Nie możesz zmienić własnych uprawnień.',accessLast:'Ostatnie logowanie',accessEmpty:'Nie ma jeszcze zarejestrowanych kont.',accessSaved:'Zapisano zmianę uprawnień.',accessError:'Nie udało się pobrać lub zapisać uprawnień. Odśwież i spróbuj ponownie.',accessDenied:'Nie masz już uprawnień administratora.',accessConfirm:'Zmienić poziom dostępu dla',accessAdminConfirm:'Administrator będzie mógł zarządzać grami i dostępem pozostałych kont.',accessRevokeConfirm:'Konto utraci dostęp do prywatnych gier. Nie spowoduje to usunięcia konta Google.',skip:'Przejdź do biblioteki',home:'Start',library:'Biblioteka',family:'Strefa rodzinna',login:'Zaloguj',logout:'Wyloguj',studio:'NIEZALEŻNE STUDIO RODZINNE',heroTitle:'<span class="hero-line">Pomysły.<span class="glitch-copy" data-text="Pomysły." aria-hidden="true"></span></span><span class="hero-line hero-accent">Gry.<span class="glitch-copy" data-text="Gry." aria-hidden="true"></span></span><span class="hero-line">Przygody.<span class="glitch-copy" data-text="Przygody." aria-hidden="true"></span></span>',heroText:'Tworzymy gry i projekty razem, od pierwszej linijki kodu po ostatni poziom. Odkrywaj nasz cyfrowy świat.',explore:'Odkryj gry ↗',familyLink:'Strefa rodzinna →',browser:'Gry przeglądarkowe',projects:'Projekty',project:'Projekt',available:'Dostępne pozycje',htmlGames:'Gry HTML',ourLibrary:'NASZ KATALOG',libraryTitle:'Gry i projekty',libraryDesc:'Wybierz platformę i rozpocznij przygodę.',addItem:'Dodaj pozycję',all:'Wszystko',private:'Prywatne',public:'Publiczne',familyBadge:'STREFA PRYWATNA',familyTitle:'Tylko dla naszych.',familyText:'Prywatne gry, wczesne wersje i rodzinne eksperymenty. Dostęp wyłącznie dla zatwierdzonych kont.',familyEnter:'Wejdź do strefy rodzinnej →',footer:'Stworzone z pasją, razem Jakub, Kacper i Tomasz Chwalczuk :)',authTitle:'Zaloguj się',fullscreen:'Pełny ekran',titlePl:'Tytuł (PL)',titleEn:'Tytuł (EN)',descPl:'Opis (PL)',descEn:'Opis (EN)',author:'Autor (opcjonalnie)',type:'Typ',visibility:'Widoczność',cover:'Okładka (opcjonalnie)',file:'Plik (do 50 MB)',fileHint:'HTML musi być samodzielnym plikiem z osadzonym kodem i zasobami.',apkHint:'Wybierz pakiet Android APK (do 50 MB). Sprawdzimy jego zawartość i dopiszemy .apk, jeśli brakuje rozszerzenia.',projectHint:'Wybierz obsługiwany plik projektu (ZIP, PDF, TXT, HTML, obraz lub MP4).',badApk:'Wybrany plik nie wygląda na prawidłowy pakiet Android APK. Sprawdź, czy to gotowy plik instalacyjny.',emptyFile:'Wybrany plik jest pusty.',selectedFile:'Wybrany plik:',save:'Zapisz',delete:'Usuń pozycję',search:'Szukaj w katalogu…',play:'Zagraj ↗',download:'Pobierz ↓',edit:'Edytuj',noResults:'Brak wyników',emptyHint:'Zmień filtr lub wróć do całego katalogu.',privateEmpty:'Brak prywatnych pozycji',privateEmptyHint:'Tutaj pojawią się rodzinne gry i projekty.',pleaseLogin:'Zaloguj się do strefy rodzinnej',privateHint:'Prywatne pozycje są widoczne wyłącznie po zatwierdzeniu konta.',authPending:'Logowanie rodzinne jest w trakcie konfiguracji. Katalog publiczny działa niezależnie.',backendOff:'Strefa prywatna nie jest jeszcze połączona z usługą logowania. Katalog publiczny działa niezależnie.',signinInfo:'Zaloguj się kontem Google lub inną włączoną metodą. Dostęp przyznaje administrator rodziny.',pending:'Twoje konto nie ma jeszcze dostępu. Poproś administratora o zatwierdzenie.',welcome:'Masz dostęp do strefy rodzinnej.',adminWelcome:'Masz dostęp administratora. Możesz dodawać i edytować pozycje.',privateBrowse:'Pokaż prywatne gry →',demo:'DEMO',loading:'Ładowanie…',saved:'Zapisano pozycję.',deleted:'Usunięto pozycję.',deleteConfirm:'Czy na pewno usunąć tę pozycję i jej pliki?',editItem:'Edytuj pozycję',requiredFile:'Wybierz plik.',badFile:'Wybierz plik o właściwym rozszerzeniu.',badSize:'Plik przekracza 50 MB.',badCover:'Okładka powinna być JPG/JFIF, PNG lub WebP i mieć maks. 5 MB.',loadError:'Nie udało się połączyć z katalogiem online. Spróbuj ponownie później.',operationError:'Nie udało się wykonać operacji.',htmlSupported:'HTML • Przeglądarka',apkSupported:'APK • Android',projectSupported:'Projekt • Plik',downloadStart:'Pobieranie pliku…',close:'Zamknij',demoOnly:'Podgląd demonstracyjny',noAuth:'Brak uprawnień.'},
en:{manageAccess:'Manage access',accessInfo:'Accounts appear after their first Google sign-in. Choose an access level and save your changes.',accessRefresh:'Refresh',accessRole:'Access level',accessAdmin:'Administrator',accessMember:'Family member',accessNone:'No access',accessSelf:'This is your account. You cannot change your own access.',accessLast:'Last sign-in',accessEmpty:'No registered accounts yet.',accessSaved:'Access updated.',accessError:'Could not load or update access. Refresh and try again.',accessDenied:'You no longer have administrator access.',accessConfirm:'Change access level for',accessAdminConfirm:'Administrators can manage games and other accounts’ access.',accessRevokeConfirm:'This account will lose access to private games. Its Google account will not be deleted.',skip:'Skip to library',home:'Home',library:'Library',family:'Family zone',login:'Sign in',logout:'Sign out',studio:'INDEPENDENT FAMILY STUDIO',heroTitle:'<span class="hero-line">Ideas.<span class="glitch-copy" data-text="Ideas." aria-hidden="true"></span></span><span class="hero-line hero-accent">Games.<span class="glitch-copy" data-text="Games." aria-hidden="true"></span></span><span class="hero-line">Adventures.<span class="glitch-copy" data-text="Adventures." aria-hidden="true"></span></span>',heroText:'We create games and projects together, from the first line of code to the final level. Discover our digital world.',explore:'Explore games ↗',familyLink:'Family zone →',browser:'Browser games',projects:'Projects',project:'Project',available:'Available items',htmlGames:'HTML games',ourLibrary:'OUR LIBRARY',libraryTitle:'Games & projects',libraryDesc:'Choose your platform and start an adventure.',addItem:'Add item',all:'All',private:'Private',public:'Public',familyBadge:'PRIVATE ZONE',familyTitle:'Just for us.',familyText:'Private games, early builds and family experiments. Access is limited to approved accounts.',familyEnter:'Enter family zone →',footer:'Made with passion, together by Jakub, Kacper and Tomasz Chwalczuk :)',authTitle:'Sign in',fullscreen:'Full screen',titlePl:'Title (PL)',titleEn:'Title (EN)',descPl:'Description (PL)',descEn:'Description (EN)',author:'Author (optional)',type:'Type',visibility:'Visibility',cover:'Cover (optional)',file:'File (up to 50 MB)',fileHint:'HTML must be self-contained with embedded code and assets.',apkHint:'Choose an Android APK package (up to 50 MB). We check its contents and add .apk if missing.',projectHint:'Choose a supported project file (ZIP, PDF, TXT, HTML, image or MP4).',badApk:'The selected file does not look like a valid Android APK package. Please choose a built installer.',emptyFile:'The selected file is empty.',selectedFile:'Selected file:',save:'Save',delete:'Delete item',search:'Search the library…',play:'Play ↗',download:'Download ↓',edit:'Edit',noResults:'No results',emptyHint:'Change the filter or return to the full library.',privateEmpty:'No private items',privateEmptyHint:'Family games and projects will appear here.',pleaseLogin:'Sign in to the family zone',privateHint:'Private items are visible only to approved accounts.',authPending:'Family sign-in is being configured. The public library works independently.',backendOff:'The private zone is not connected to the sign-in service yet. The public library works independently.',signinInfo:'Sign in with Google or another enabled provider. Access is granted by the family administrator.',pending:'Your account has not been approved yet. Ask an administrator to grant access.',welcome:'You have access to the family zone.',adminWelcome:'You have administrator access. You can add and edit items.',privateBrowse:'Show private games →',demo:'DEMO',loading:'Loading…',saved:'Item saved.',deleted:'Item deleted.',deleteConfirm:'Permanently delete this item and its files?',editItem:'Edit item',requiredFile:'Choose a file.',badFile:'Choose a file with the correct extension.',badSize:'File exceeds 50 MB.',badCover:'Choose a JPG/JFIF, PNG or WebP cover no larger than 5 MB.',loadError:'Unable to connect to the online library. Try again later.',operationError:'This operation could not be completed.',htmlSupported:'HTML • Browser',apkSupported:'APK • Android',projectSupported:'Project • File',downloadStart:'Downloading file…',close:'Close',demoOnly:'Demo preview',noAuth:'Access denied.'}};
let locale='pl';try{locale=localStorage.getItem('jkt-language')==='en'?'en':'pl';}catch{}
Object.assign(lang.pl,{replaceFile:'Nowa wersja pliku (opcjonalnie, do 50 MB)',currentFile:'Aktualny plik:',keepFile:'Jeśli nie wybierzesz nowego pliku, obecna wersja pozostanie bez zmian.',replaceSelected:'Nowa wersja:',savedVersion:'Nowa wersja została zapisana.',builtinNotice:'Pierwotna wersja tej gry jest publicznie dostępna w repozytorium. Zapis przeniesie pozycję do panelu; widoczność prywatna obejmie tylko plik zapisany w Supabase.',builtinDelete:'Usunąć grę z katalogu? Pierwotny plik pozostanie publiczny w repozytorium.',editConflict:'Pozycja została zmieniona w innej sesji. Odśwież katalog i spróbuj ponownie.'});
Object.assign(lang.en,{replaceFile:'New file version (optional, up to 50 MB)',currentFile:'Current file:',keepFile:'If no new file is selected, the current version will be kept.',replaceSelected:'New version:',savedVersion:'New version saved.',builtinNotice:'The original game is publicly available in the repository. Saving moves the entry into the admin catalog; private visibility applies only to the file stored in Supabase.',builtinDelete:'Remove this game from the catalog? Its original file will remain public in the repository.',editConflict:'This entry was changed in another session. Refresh the catalog and try again.'});
const t=k=>lang[locale][k]??k;
// Public homepage score carousel uses the same signed-in access rules as game rankings.
Object.assign(lang.pl,{leaderboardTitle:'Tablica wyników',leaderboardTop:'TOP 3',leaderboardLogin:'Zaloguj się, aby zobaczyć najlepszych graczy.',leaderboardEmpty:'Nie zapisano jeszcze żadnych wyników.',leaderboardError:'Nie udało się pobrać wyników. Spróbuj ponownie.',leaderboardNoScore:'Brak wyniku',leaderboardPoints:'pkt',leaderboardPrev:'Poprzednia gra',leaderboardNext:'Następna gra',leaderboardPause:'Wstrzymaj slajdy',leaderboardResume:'Wznów slajdy',leaderboardYou:'Ty',leaderboardRetry:'Odśwież'});
Object.assign(lang.en,{leaderboardTitle:'Leaderboard',leaderboardTop:'TOP 3',leaderboardLogin:'Sign in to see the best players.',leaderboardEmpty:'No scores have been recorded yet.',leaderboardError:'Could not load scores. Please try again.',leaderboardNoScore:'No score yet',leaderboardPoints:'pts',leaderboardPrev:'Previous game',leaderboardNext:'Next game',leaderboardPause:'Pause slides',leaderboardResume:'Resume slides',leaderboardYou:'You',leaderboardRetry:'Refresh'});
let leaderboardRows=[],leaderboardOwner=null,leaderboardStatus='idle',leaderboardGame=null,leaderboardSeq=0,leaderboardTimer=null,leaderboardAnimating=null;
let leaderboardAuto=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function leaderboardGames(){
 if(!user||leaderboardOwner!==user.id||!catalogReady)return [];
 const byGame=new Map();
 for(const r of leaderboardRows){
  const pos=Number(r.place),score=Number(r.score);
  if(!Number.isInteger(pos)||pos<1||pos>3||!Number.isSafeInteger(score)||score<0)continue;
  if(!byGame.has(r.game_id))byGame.set(r.game_id,new Map());
  byGame.get(r.game_id).set(pos,{...r,score});
 }
 return items().filter(x=>x.remote&&x.kind==='html'&&byGame.has(x.id)).map(x=>({game:x,places:byGame.get(x.id)}));
}
function leaderboardSchedule(){
 clearTimeout(leaderboardTimer);
 if(!leaderboardAuto||leaderboardGames().length<2)return;
 leaderboardTimer=setTimeout(()=>{
  const section=$('homeLeaderboard');
  if(!document.hidden&&!section.matches(':hover')&&!section.contains(document.activeElement)&&!$('playerDialog').open)leaderboardStep(1);
  else leaderboardSchedule();
 },6500);
}
function leaderboardMessage(message,action,handler){
 const box=element('div','leaderboard-message');
 box.append(element('span','',message));if(action)box.append(button(action,'button outline small',handler));
 return box;
}
function leaderboardSlide(entry){
 const slide=element('article','leaderboard-slide');
 const game=element('div','leaderboard-game');
 game.append(element('small','',t('leaderboardTop')),element('h3','',title(entry.game)));slide.append(game);
 for(let pos=1;pos<=3;pos++){
  const r=entry.places.get(pos);
  const card=element('div','leaderboard-score '+['first','second','third'][pos-1]+(r?.is_me?' is-me':'')+(r?'':' empty-slot'));
  const name=r?String(r.player_name||'').trim()||'—':t('leaderboardNoScore');
  const label=element('span','leaderboard-player',name+(r?.is_me?' ('+t('leaderboardYou')+')':''));label.title=label.textContent;
  const scoreText=r?new Intl.NumberFormat(locale==='pl'?'pl-PL':'en-US').format(r.score):'—';
  const score=element('strong','leaderboard-points',scoreText);
  if(r)score.append(element('small','',' '+t('leaderboardPoints')));
  card.append(element('span','leaderboard-medal',String(pos)),label,score);
  card.setAttribute('aria-label',pos+'. '+label.textContent+', '+scoreText+(r?' '+t('leaderboardPoints'):''));
  slide.append(card);
 }
 return slide;
}
function renderLeaderboard(direction=0){
 if(!$('homeLeaderboard'))return;
 const viewport=$('leaderboardViewport'),controls=$('leaderboardControls'),games=leaderboardGames();
 clearTimeout(leaderboardAnimating);
 // Remove any outgoing panel before a new update or a rapid manual click.
 for(const node of viewport.querySelectorAll('.exit-right,.exit-left'))node.remove();
 const outgoing=viewport.querySelector('.leaderboard-slide');
 const labels=[['leaderPrev','leaderboardPrev'],['leaderNext','leaderboardNext'],['leaderToggle',leaderboardAuto?'leaderboardPause':'leaderboardResume']];
 for(const [id,key] of labels){$(id).setAttribute('aria-label',t(key));$(id).title=t(key)}
 $('leaderToggle').textContent=leaderboardAuto?'Ⅱ':'▶';
 controls.hidden=games.length<2;
 if(!games.length){
  leaderboardGame=null;
  let msg;
  if(loadFailed||leaderboardStatus==='error')msg=leaderboardMessage(t('leaderboardError'),user?t('leaderboardRetry'):null,()=>void refresh());
  else if((backendReady&&!catalogReady)||leaderboardStatus==='loading')msg=leaderboardMessage(t('loading'));
  else if(!user)msg=leaderboardMessage(t('leaderboardLogin'),t('login'),openAuth);
  else msg=leaderboardMessage(t('leaderboardEmpty'));
  viewport.replaceChildren(msg);leaderboardSchedule();return;
 }
 let at=games.findIndex(x=>x.game.id===leaderboardGame);
 if(at<0)at=0;
 leaderboardGame=games[at].game.id;
 $('leaderCounter').textContent=(at+1)+' / '+games.length;
 const next=leaderboardSlide(games[at]);
 if(direction&&outgoing&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  outgoing.classList.remove('enter-right','enter-left');
  outgoing.classList.add(direction>0?'exit-right':'exit-left');
  outgoing.setAttribute('aria-hidden','true');
  next.classList.add(direction>0?'enter-right':'enter-left');
  viewport.replaceChildren(outgoing,next);
  leaderboardAnimating=setTimeout(()=>{outgoing.remove();next.classList.remove('enter-right','enter-left')},500);
 }else viewport.replaceChildren(next);
 leaderboardSchedule();
}
function leaderboardStep(direction){
 const games=leaderboardGames();if(games.length<2)return;
 let index=games.findIndex(x=>x.game.id===leaderboardGame);
 if(index<0)index=0;
 leaderboardGame=games[(index+direction+games.length)%games.length].game.id;renderLeaderboard(direction);
}
function resetLeaderboard(){
 ++leaderboardSeq;leaderboardRows=[];leaderboardOwner=null;leaderboardStatus='idle';leaderboardGame=null;
 renderLeaderboard();
}
async function loadLeaderboard(){
 if(!$('homeLeaderboard'))return;
 const owner=user?.id;
 if(!db||!owner||!catalogReady){resetLeaderboard();return}
 const seq=++leaderboardSeq;
 if(leaderboardOwner!==owner){leaderboardOwner=owner;leaderboardRows=[];leaderboardGame=null;leaderboardStatus='loading'}
 else if(!leaderboardRows.length)leaderboardStatus='loading';
 // Update accessible catalog immediately even when a score request is pending.
 renderLeaderboard();
 try{
  const {data,error}=await db.rpc('jkt_home_leaderboard');if(error)throw error;
  if(seq!==leaderboardSeq||user?.id!==owner||!catalogReady)return;
  leaderboardRows=Array.isArray(data)?data:[];leaderboardStatus='ready';renderLeaderboard();
 }catch(err){
  if(seq!==leaderboardSeq||user?.id!==owner)return;
  console.error('Leaderboard:',err?.message);leaderboardRows=[];leaderboardStatus='error';renderLeaderboard();
 }
}

const config=window.JKT_CONFIG||{};const backendReady=typeof config.supabaseUrl==='string'&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.supabaseUrl)&&typeof config.supabasePublishableKey==='string'&&config.supabasePublishableKey.length>20;
const signInReady=backendReady&&config.authEnabled===true;
let db=null,role=null,user=null,remote=[],filter='all',busy=false,editing=null,loadFailed=false,renderVersion=0,playerRequest=0,playerHtml=null,toastId=0;
const publicItems=(window.JKT_PUBLIC_CATALOG||[]).filter(x=>x.visibility==='public');
const builtinById=new Map(publicItems.map(x=>[x.id,x]));
const bucket='jkt-files';
let retiredBuiltins=new Set(), catalogReady=false;
const member=()=>role==='member'||role==='admin';const admin=()=>role==='admin';
const SPLAT_ID='66a8f4cb-a680-4671-a33c-3af81a5c9b76';
const items=()=>{
  const existing=new Set(remote.map(x=>x.id));
  const live=remote.filter(x=>x.id!==SPLAT_ID&&(x.visibility==='public'||member())).map(x=>{
    const legacy=builtinById.get(x.id);
    return {...x,remote:true,art:legacy?.art,demo:legacy?.demo};
  });
  const fallback=(!backendReady||catalogReady)?publicItems.filter(x=>!retiredBuiltins.has(x.id)&&!existing.has(x.id)):[];
  const stored=remote.find(x=>x.id===SPLAT_ID);const splat=[{id:SPLAT_ID,title_pl:'GUM SPLAT! — Paintball Arena',title_en:'GUM SPLAT! — Paintball Arena',description_pl:'Zabawna strzelanka FPS 3D: walcz z botami, graj drużynowo i zdobywaj flagi. Kupuj bronie, skiny, czapki i moce. Pokoje online dla zalogowanych członków.',description_en:'Funny 3D paintball FPS: battle bots, play teams and capture flags. Unlock weapons, skins, hats and powers. Online rooms for signed-in members.',author:'JKT Games',created_at:'2026-12-21T19:00:00Z',...stored,kind:'html',visibility:'public',splat:true,art:'splat',path:'games/gum-splat/index.html',remote:!!stored}];return [...live,...fallback,...splat].sort((a,b)=>{
    const byDate=Date.parse(b.created_at)-Date.parse(a.created_at);
    if(byDate)return byDate;
    const ai=publicItems.findIndex(x=>x.id===a.id),bi=publicItems.findIndex(x=>x.id===b.id);
    return ai>=0&&bi>=0?ai-bi:0;
  });
};
const title=x=>x[`title_${locale}`]||x.title_pl||x.title_en||'';
const description=x=>x[`description_${locale}`]||x.description_pl||x.description_en||'';
function element(name,cls,str){const el=document.createElement(name);if(cls)el.className=cls;if(str!==undefined)el.textContent=str;return el;}
function button(str,cls,fn){const b=element('button',cls,str);b.type='button';b.addEventListener('click',fn);return b;}
function toast(str){clearTimeout(toastId);$('toast').textContent=str;$('toast').hidden=false;toastId=setTimeout(()=>$('toast').hidden=true,4200);}
function fail(err){console.error('JKT:',err?.message||err);toast(t('operationError'));}
function setLanguage(l){locale=l;try{localStorage.setItem('jkt-language',l);}catch{}document.documentElement.lang=l;document.title=l==='pl'?'JKT Games — Gry & projekty':'JKT Games — Games & projects';document.querySelectorAll('[data-i18n]').forEach(x=>x.textContent=t(x.dataset.i18n));document.querySelectorAll('[data-i18n-html]').forEach(x=>x.innerHTML=t(x.dataset.i18nHtml));document.querySelectorAll('[data-close]').forEach(x=>x.setAttribute('aria-label',t('close')));for(const l of ['pl','en']){$(l).classList.toggle('selected',l===locale);$(l).setAttribute('aria-pressed',String(l===locale));}$('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));syncUploadType();updateUI();render();renderLeaderboard();if($('accessDialog').open)renderAccessList();}
function updateUI(){const authText=$('authButton').querySelector('[data-i18n]');authText.textContent=t(user?'logout':'login');authText.dataset.i18n=user?'logout':'login';$('adminButton').hidden=!admin();$('manageAccessButton').hidden=!admin();if(!admin())clearAccessPanel();$('familyButton').textContent=t(member()?'privateBrowse':'familyEnter');$('familyStatus').textContent=member()?t(admin()?'adminWelcome':'welcome'):user?t('pending'):(!signInReady?t(backendReady?'authPending':'backendOff'):'');$('catalogStatus').textContent=loadFailed?t('loadError'):'';$('catalogStatus').hidden=!loadFailed;$('authMessage').textContent=t(signInReady?'signinInfo':backendReady?'authPending':'backendOff');$('googleLogin').hidden=!signInReady||!(config.authProviders||[]).includes('google');$('githubLogin').hidden=!signInReady||!(config.authProviders||[]).includes('github');}
function setFilter(f){filter=f;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x.dataset.filter===f);x.setAttribute('aria-pressed',String(x.dataset.filter===f));});render();}
let covers=[];function revokeCovers(){for(const url of covers)URL.revokeObjectURL(url);covers=[];}
function render(){const version=++renderVersion;revokeCovers();const all=items(),q=$('search').value.toLocaleLowerCase(locale).trim();const shown=all.filter(x=>(filter==='all'||(filter==='private'?x.visibility==='private':x.kind===filter))&&(!q||[title(x),description(x),x.author,x.kind].filter(Boolean).join(' ').toLocaleLowerCase(locale).includes(q)));for(const [id,count] of [['statAll',all.length],['statHtml',all.filter(x=>x.kind==='html').length],['statApk',all.filter(x=>x.kind==='apk').length],['statProjects',all.filter(x=>x.kind==='project').length]])$(id).textContent=String(count).padStart(2,'0');$('cards').replaceChildren();if(!shown.length){const empty=element('div','empty');const key=filter==='private'&&!member()?'pleaseLogin':filter==='private'?'privateEmpty':'noResults';empty.append(element('strong','',t(key)),element('p','',t(key==='pleaseLogin'?'privateHint':key==='privateEmpty'?'privateEmptyHint':'emptyHint')));if(key==='pleaseLogin')empty.append(button(t('login'),'button primary small',()=>openAuth()));else if(filter!=='private')empty.append(button(t('all'),'button outline small',()=>{$('search').value='';setFilter('all');}));$('cards').append(empty);return;}for(const x of shown){const card=element('article','game-card');const visual=element('div','card-visual');visual.dataset.kind=x.kind;visual.dataset.art=x.art||'';const symbol=element('div','art-symbol',x.art==='splat'?'💥':x.art==='forest'?'🌲':x.kind==='html'?'◈':x.kind==='apk'?'APK':'{ }');symbol.append(element('small','',x.art==='splat'?'GUM SPLAT!':x.art==='forest'?(locale==='pl'?'LEŚNA CHATA':'FOREST CABIN'):x.demo?'NEON PULSE':x.kind.toUpperCase()));visual.append(symbol);const badges=element('div','badges');badges.append(element('span','badge',x.demo?t('demo'):x.kind.toUpperCase()),element('span',`badge ${x.visibility}`,t(x.visibility)));visual.append(badges);if(x.remote&&x.cover_path&&db){db.storage.from(bucket).download(x.cover_path).then(({data,error})=>{if(error||version!==renderVersion||!data)return;const url=URL.createObjectURL(data);covers.push(url);const img=element('img','cover-image');img.src=url;img.alt='';visual.prepend(img);symbol.hidden=true;}).catch(()=>{});}else if(x.cover){const img=element('img','cover-image');img.src=x.cover;img.alt='';visual.prepend(img);symbol.hidden=true;}
const body=element('div','card-body');body.append(element('h3','card-title',title(x)),element('p','card-description',description(x)),element('div','card-meta',`${t(x.kind==='html'?'htmlSupported':x.kind==='apk'?'apkSupported':'projectSupported')}${x.author?'  ·  '+x.author:''}`));const actions=element('div','card-actions');actions.append(button(t(x.kind==='html'?'play':'download'),'button primary small',()=>x.kind==='html'?play(x):download(x)));if(admin())actions.append(button(t('edit'),'button outline small edit-button',()=>openAdmin(x)));body.append(actions);card.append(visual,body);$('cards').append(card);}}
function openAuth(){if(user){if(member()){setFilter('private');$('library').scrollIntoView();}else toast(t('pending'));return;}$('authError').textContent='';updateUI();$('authDialog').showModal();}
async function signin(provider){if(!db||!signInReady){$('authError').textContent=t(backendReady?'authPending':'backendOff');return;}try{const url=new URL(location.href);url.search='';url.hash='';const {error}=await db.auth.signInWithOAuth({provider,options:{redirectTo:url.href}});if(error)throw error;}catch(e){$('authError').textContent=t('operationError');console.error(e.message);}}
async function loadCatalog(){
  const {data,error}=await db.from('jkt_items').select('id,title_pl,title_en,description_pl,description_en,author,kind,visibility,file_path,file_name,cover_path,created_at').order('created_at',{ascending:false});
  if(error)throw error;
  // Read only immutable, public IDs, not private game metadata.
  const markers=await db.from('jkt_catalog_imports').select('item_id');
  if(markers.error)throw markers.error;
  return {rows:data||[],markers:new Set((markers.data||[]).map(x=>x.item_id))};
}
let refreshSeq=0;async function refresh(){const seq=++refreshSeq;try{const {data:sessionData,error:sessionError}=await db.auth.getSession();if(sessionError)throw sessionError;const currentUser=sessionData.session?.user||null;let currentRole=null;if(currentUser){const {data,error}=await db.from('jkt_members').select('role').eq('user_id',currentUser.id).maybeSingle();if(error)throw error;currentRole=data?.role||null;}if(seq!==refreshSeq)return;const catalog=await loadCatalog();if(seq!==refreshSeq)return;user=currentUser;role=currentRole;remote=catalog.rows;retiredBuiltins=catalog.markers;catalogReady=true;loadFailed=false;}catch(e){if(seq!==refreshSeq)return;console.error('Catalog:',e.message);loadFailed=true;catalogReady=false;remote=[];role=null;}updateUI();render();void loadLeaderboard();}
async function initBackend(){if(!backendReady)return;try{await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1';s.onload=resolve;s.onerror=()=>reject(new Error('Supabase SDK unavailable'));document.head.append(s);});if(!window.supabase?.createClient)throw Error('SDK unavailable');db=window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'jkt-auth-v1'}});db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){++refreshSeq;user=null;role=null;remote=remote.filter(x=>x.visibility==='public');if($('playerDialog').open)$('playerDialog').close();if($('adminDialog').open)$('adminDialog').close();editing=null;resetLeaderboard();updateUI();render();}setTimeout(refresh,0);});await refresh();}catch(e){loadFailed=true;updateUI();render();renderLeaderboard();console.error(e.message);}}
async function signOut(){if(!db)return;const {error}=await db.auth.signOut();if(error)fail(error);}
// The isolated player cannot access network/storage or the portal's login token.
// Only the exact reviewed Stalowa Twierdza build receives the narrow message bridge.
const TANK_BUILD_SHA256=new Set(['ab3079b0da922e6b7d5cdf33bef17ed5d224336de9c4b71c8189e865de2245aa','d09381c078a1af6e86eb858bb186e378a46e2aa5f77d1dbff227f1cc8531f341']);
const TANK_ONLINE_SHA256='99f3447905f2fb9b4f999af6b1ccdb0fd4ad73f87de7ba0ec4c99547f00e29c3';
// Reviewed Stalowa Twierdza realism build. Upgrade only the exact existing online build
// associated with its permanent catalog ID; preserve storage object, saves and results.
const TANK_REALISM_ID='d22e2a54-c5bb-4769-821b-16937d175917';
const TANK_REALISM_SHA256='4a7083ab50a213d279855c3cf08ccb44053a3314d17834e5cf5780698d081427';
const TANK_REALISM_PATCH=[["</style>","\n.coop-upgrade{border-color:#e0b66a;background:linear-gradient(145deg,#293b3f,#18262f);box-shadow:0 0 16px #e0b66a25}.coop-upgrade[hidden]{display:none}.coop-upgrade .upgrade{display:grid;grid-template-columns:1fr 1fr;gap:6px}.coop-upgrade .upgrade button{text-align:left;padding:8px;font-size:12px;line-height:1.25}.coop-upgrade .upgrade button span{display:block;color:#a9c5cc;font-size:10px;margin-top:3px}.super-readout{font-size:10px;color:#edc36a;margin-top:5px;font-weight:700;letter-spacing:.25px}.super-readout[hidden]{display:none}\n</style>"],["<aside class=\"sidebar\">","<aside class=\"sidebar\"><section class=\"panel coop-upgrade\" id=\"coopUpgrade\" hidden></section>"],["Nalot: wybierz punkt na mapie.","Superstrzał: od poz. 5 przytrzymaj ogień 1 s (od poz. 10 trzy pociski). Odnowienie 3 s. Nalot: wybierz punkt na mapie."],["function checkLevel(p){if(p.xp<p.next||state==='over')return; p.xp-=p.next;p.level++;p.next=Math.floor(p.next*1.25+15);levelQueue.push(p);if(p.xp>=p.next)checkLevel(p);if(state==='playing')showUpgrade()}","function upgrading(p){return mode===2&&!!p&&levelQueue.includes(p)}\nfunction checkLevel(p){if(p.xp<p.next||state==='over')return;while(p.xp>=p.next){p.xp-=p.next;p.level++;p.next=Math.floor(p.next*1.25+15);levelQueue.push(p)}\n if(state==='playing'||state==='upgrade')showUpgrade()\n}"],["function applyUpgrade(u){if(state!=='upgrade'||!levelQueue.length||!NET_UPGRADES.has(u))return;const p=levelQueue[0];if(u==='speed')p.speed=Math.min(255,p.speed*1.12);if(u==='damage')p.damage++;if(u==='reload')p.reload=Math.max(.12,p.reload*.85);if(u==='armor'){p.maxHP++;p.hp=p.maxHP;p.armor++}levelQueue.shift();sfx('pickup');updateUI(true);showUpgrade()}","function applyUpgrade(u,playerIndex=levelQueue[0]?.i){\n if(!NET_UPGRADES.has(u)||!['playing','upgrade'].includes(state))return;\n const ix=levelQueue.findIndex(p=>p.i===playerIndex);if(ix<0)return;const p=levelQueue[ix];\n if(u==='speed')p.speed=Math.min(255,p.speed*1.12);if(u==='damage')p.damage++;if(u==='reload')p.reload=Math.max(.12,p.reload*.85);if(u==='armor'){p.maxHP++;p.hp=p.maxHP;p.armor++}\n levelQueue.splice(ix,1);sfx('pickup');updateUI(true);showUpgrade()\n}\nlet coopPanelKey='';\nfunction updateCoopPanel(){\n const panel=$('coopUpgrade');const p=mode===2&&state==='playing'?(onlineNet?levelQueue.find(x=>x.i===netOwnPlayer()):levelQueue[0]):null;\n const count=p?levelQueue.filter(x=>x===p).length:0,key=p?[runId,p.i,p.level,count,onlineNet?.role].join(':'):'';\n if(!p){panel.hidden=true;panel.replaceChildren();coopPanelKey='';return}\n panel.hidden=false;if(coopPanelKey===key)return;coopPanelKey=key;\n panel.innerHTML='<div class=\"panel-title\">UPGRADE · Gracz '+(p.i+1)+' · poziom '+p.level+'</div><p style=\"font-size:11px;color:#b9c9cc;margin:7px 0\">Twój pojazd jest tymczasowo poza walką. Drugi gracz nadal walczy.</p>'+upgradeButtons;\n panel.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{if(netIsGuest()){netQueue('upgrade',b.dataset.u);panel.querySelectorAll('button').forEach(x=>x.disabled=true)}else applyUpgrade(b.dataset.u,p.i)})\n}"],["function showUpgrade(){if(!levelQueue.length){state='playing';$('overlay').hidden=true;refreshSaveControls();return}const p=levelQueue[0];state='upgrade';targeting=null;if(onlineNet)onlineNet.remoteTarget=false;$('arena').classList.remove('target');keys.clear();$('overlay').hidden=false;if(onlineNet?.role==='host'&&p.i===1){$('dialog').innerHTML='<div class=\"eyebrow\">Gracz 2 · poziom '+p.level+'</div><h2>Awans załogi!</h2><p>Drugi gracz wybiera ulepszenie na swoim komputerze.</p><button class=\"secondary\" id=\"netUpgradeExit\">Zapisz i opuść pokój</button>';$('netUpgradeExit').onclick=()=>netLeave(true);return}$('dialog').innerHTML='<div class=\"eyebrow\">Gracz '+(p.i+1)+' · poziom '+p.level+'</div><h2>Awans załogi!</h2><p>Wybierz jeden parametr do ulepszenia. Gra wznowi się po wyborze.</p>'+upgradeButtons;document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>applyUpgrade(b.dataset.u))}","function showUpgrade(){\n if(mode===2){if(targeting&&upgrading(targeting)){targeting=null;$('arena').classList.remove('target')}if(onlineNet&&upgrading(players[1]))onlineNet.remoteTarget=false;for(const p of levelQueue){p.charge=0}if(state==='upgrade')state='playing';updateCoopPanel();refreshSaveControls();return}\n if(!levelQueue.length){state='playing';$('overlay').hidden=true;refreshSaveControls();return}const p=levelQueue[0];state='upgrade';targeting=null;$('arena').classList.remove('target');keys.clear();p.charge=0;$('overlay').hidden=false;\n $('dialog').innerHTML='<div class=\"eyebrow\">Gracz '+(p.i+1)+' · poziom '+p.level+'</div><h2>Awans załogi!</h2><p>Wybierz jeden parametr do ulepszenia. Gra wznowi się po wyborze.</p>'+upgradeButtons;document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>applyUpgrade(b.dataset.u))\n}"],["t!==who&&!t.dead&&(!t.spawnInv","t!==who&&!t.dead&&!upgrading(t)&&(!t.spawnInv"],["const live=players.filter(p=>!p.dead);","const live=players.filter(p=>!p.dead&&!upgrading(p));"],["if(state!=='playing'||!p||p.dead)return;","if(state!=='playing'||!p||p.dead||upgrading(p))return;"],["if(!targeting||state!=='playing')return;","if(!targeting||state!=='playing'||upgrading(targeting))return;"],["function shoot(t,owner){if(t.cool>0||t.dead)return;t.cool=t.reload;const [dx,dy]=dir[t.angle];bullets.push({x:t.x+dx*19,y:t.y+dy*19,dx,dy,speed:owner?420:275,damage:owner?owner.damage:1,owner,enemy:!owner,life:2.8});burst(t.x+dx*20,t.y+dy*20,'#ffde8a',5,52);sfx(owner?'fire':'enemy')}","function turretAngle(t){return Number.isFinite(t.turret)?t.turret:t.angle*Math.PI/2}\nfunction syncTank(t,dt){const goal=t.angle*Math.PI/2,cur=turretAngle(t),delta=Math.atan2(Math.sin(goal-cur),Math.cos(goal-cur));t.turret=cur+delta*(1-Math.exp(-dt*11));t.turret=(t.turret+TAU)%TAU;t.recoil=Math.max(0,(t.recoil||0)-dt*34);t.flash=Math.max(0,(t.flash||0)-dt);\n if(!t.dead&&!upgrading(t)&&t.hp/t.maxHP<=.34){t.smokeIn=(t.smokeIn||0)-dt;if(t.smokeIn<=0){t.smokeIn=.17;smokePuff(t.x+rand(-6,6),t.y+rand(-6,6),2,8,1.15,'#34393b')}}else t.smokeIn=0\n}\nfunction smokePuff(x,y,n=3,r=6,life=.9,color='#55595a',dx=0,dy=0){for(let i=0;i<n;i++)particles.push({x:x+rand(-3,3),y:y+rand(-3,3),vx:dx+rand(-12,12),vy:dy+rand(-19,-5),max:rand(life*.65,life*1.3),life:0,r:rand(r*.6,r*1.2),color,smoke:true})}\nfunction debris(x,y,n,speed,color){for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(speed*.3,speed);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(.8,1.65),life:0,r:rand(1.4,3.8),color,debris:true,z:rand(3,10),vz:rand(22,70),spin:rand(-9,9),rot:rand(0,TAU)})}}\nfunction impact(x,y,dx=0,dy=0,stone=false){particles.push({x,y,vx:0,vy:0,max:.19,life:0,r:stone?11:16,color:'#fff6b8',flash:true});burst(x,y,'#ffd7a0',stone?7:10,stone?80:105);smokePuff(x,y,stone?3:4,stone?5:7,.75,stone?'#777671':'#4c5051',dx*8,dy*8);debris(x,y,stone?5:7,stone?68:95,stone?'#999386':'#8d9291')}\nfunction knockback(t,dx,dy,power=5){let mag=Math.hypot(dx,dy);if(!mag)return;dx/=mag;dy/=mag;for(let i=0;i<power;i++){let x=t.x+dx,y=t.y+dy;if(!canMove(x,y,t.r||14,t))break;t.x=x;t.y=y}}\nfunction shoot(t,owner,superShot=false){\n if((t.cool>0&&!superShot)||t.dead||upgrading(t))return;\n t.cool=t.reload;const angle=owner?turretAngle(t):t.angle*Math.PI/2,dx=Math.sin(angle),dy=-Math.cos(angle),count=superShot?(t.level>=10?3:2):1;\n const muzzle=(t.type==='elite'?29:t.type==='heavy'?26:25),amount=(owner?owner.damage:1)+(superShot?1:0);\n for(let i=0;i<count;i++){const offset=(i-(count-1)/2)*8,x=t.x+dx*19-dy*offset,y=t.y+dy*19+dx*offset;bullets.push({x,y,dx,dy,speed:owner?420:275,damage:amount,owner,enemy:!owner,life:2.8,power:superShot})}\n t.recoil=superShot?8:5.5;\n const x=t.x+dx*muzzle,y=t.y+dy*muzzle;\n particles.push({x,y,vx:dx*28,vy:dy*28,max:.11,life:0,r:superShot?23:14,color:'#fff6b8',flash:true,muzzle:true,angle});\n burst(x,y,'#ffde8a',superShot?12:5,85);smokePuff(x,y,superShot?5:3,superShot?7:4,.64,'#777b79',dx*24,dy*24);if(superShot)screenShake=Math.max(screenShake,3);sfx(owner?'fire':'enemy')\n}\nfunction playerFire(p,held,dt){p.superCD=Math.max(0,(p.superCD||0)-dt);if(!held){p.charge=0;return}if(p.level>=5){p.charge=Math.min(1,(p.charge||0)+dt);if(p.charge>=.999&&p.superCD<=0){p.superCD=3;p.charge=0;shoot(p,p,true);return}}shoot(p,p)}"],["function hitTile(t,x,y,b){if(t.type==='brick'){t.hp-=b.damage;burst(x,y,'#b58668',8,65);if(t.hp<=0){t.type='ground';marks.push({x,y,r:15,color:'#47392a77'});sfx('crack')}}else if(t.type==='steel'){burst(x,y,'#e3eace',6,85);if(b.owner&&b.damage>=3){t.hp-=b.damage-1;if(t.hp<=0){t.type='ground';marks.push({x,y,r:13,color:'#27352f99'});sfx('crack')}}}else burst(x,y,'#c7c7a8',3,45)}","function hitTile(t,x,y,b){impact(x,y,-b.dx,-b.dy,true);if(t.type==='brick'){t.hp-=b.damage;if(t.hp<=0){t.type='ground';marks.push({x,y,r:15,color:'#47392a77'});sfx('crack')}}else if(t.type==='steel'&&b.owner&&b.damage>=3){t.hp-=b.damage-1;if(t.hp<=0){t.type='ground';marks.push({x,y,r:13,color:'#27352f99'});sfx('crack')}}else sfx('hit');if(marks.length>160)marks.splice(0,marks.length-160)}"],["function playerDamage(p,amount=1){if(p.inv>0||p.dead)return;p.hp-=amount;p.inv=.8;burst(p.x,p.y,'#fbd185',9,95);sfx('hit');if(p.hp<=0){explode(p.x,p.y,28);p.lives--;p.dead=true;p.respawn=2.2;if(players.every(x=>x.lives<=0))gameOver('Załoga pokonana')}}","function playerDamage(p,amount=1,dx=0,dy=0,x=p.x,y=p.y){if(p.inv>0||p.dead||upgrading(p))return;p.hp-=amount;p.inv=.8;p.flash=.15;knockback(p,dx,dy,5);impact(x,y,dx,dy);sfx('hit');if(p.hp<=0){explode(p.x,p.y,34);p.lives--;p.dead=true;p.respawn=2.2;p.recoil=0;p.charge=0;if(players.every(x=>x.lives<=0))gameOver('Załoga pokonana')}}"],["function damageEnemy(e,amount,p){if(e.dead||e.spawnInv>0)return;e.hp-=amount;e.flash=.14;burst(e.x,e.y,'#ffd7a0',7,70);if(e.hp<=0)killEnemy(e,p);else sfx('hit')}","function damageEnemy(e,amount,p,dx=0,dy=0,x=e.x,y=e.y){if(e.dead||e.spawnInv>0)return;e.hp-=amount;e.flash=.14;knockback(e,dx,dy,5);impact(x,y,dx,dy);if(e.hp<=0)killEnemy(e,p);else sfx('hit')}"],["explode(e.x,e.y,e.type==='elite'?42:26)","explode(e.x,e.y,e.type==='elite'?48:34)"],["function explode(x,y,r){screenShake=Math.min(12,screenShake+r*.15);marks.push({x,y,r:r*.65,color:'#2a261c88'});if(marks.length>160)marks.shift();for(let i=0;i<Math.floor(r*.7);i++){let a=rand(0,TAU),v=rand(15,r*4);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(.35,.8),life:0,r:rand(2,7),color:['#ffd17c','#ff9e4f','#e55e31'][i%3],smoke:false})}for(let i=0;i<7;i++)particles.push({x:x+rand(-10,10),y:y+rand(-10,10),vx:rand(-18,18),vy:rand(-30,-6),max:rand(.8,1.4),life:0,r:rand(10,18),color:'#3c3b33',smoke:true});particles.push({x,y,vx:0,vy:0,max:.23,life:0,r:r,color:'#fff6b8',flash:true});sfx('boom')}","function explode(x,y,r){screenShake=Math.min(12,screenShake+r*.15);marks.push({x,y,r:r*.65,color:'#2a261c88'});if(marks.length>160)marks.shift();for(let i=0;i<Math.floor(r*.6);i++){let a=rand(0,TAU),v=rand(15,r*4);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(.35,.8),life:0,r:rand(2,7),color:['#ffd17c','#ff9e4f','#e55e31'][i%3],smoke:false})}particles.push({x,y,vx:0,vy:0,max:.32,life:0,r,color:'#fff6b8',flash:true});smokePuff(x,y,Math.ceil(r*.4),r*.30,1.7,'#343735');debris(x,y,Math.ceil(r*.46),r*3.1,'#92938a');sfx('boom')}\nfunction advanceParticles(dt){for(const p of particles){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const damp=Math.max(0,1-dt*(p.debris?2.8:1.9));p.vx*=damp;p.vy*=damp;if(p.debris){p.z=Math.max(0,(p.z||0)+(p.vz||0)*dt);p.vz=(p.vz||0)-170*dt;if(p.z<=0){p.vz=0;p.vx*=.8;p.vy*=.8}p.rot=(p.rot||0)+(p.spin||0)*dt}}particles=particles.filter(p=>p.life<p.max).slice(-360)}"],["damageEnemy(e,4,m.owner)","damageEnemy(e,4,m.owner,e.x-m.x,e.y-m.y)"],["playerDamage(p,2);if(distance(m,core)","playerDamage(p,2,p.x-m.x,p.y-m.y);if(distance(m,core)"],["damageEnemy(e,8,s.owner)","damageEnemy(e,8,s.owner,e.x-s.x,e.y-s.y)"],["playerDamage(p,2);if(distance(s,core)","playerDamage(p,2,p.x-s.x,p.y-s.y);if(distance(s,core)"],["if(p.stun>0)continue;if(onlineNet?.role","if(upgrading(p)||p.stun>0){p.charge=0;syncTank(p,dt);continue}if(onlineNet?.role"],["if(mask&16)shoot(p,p)","syncTank(p,dt);playerFire(p,!!(mask&16),dt)"],["if(keys.has(p.i?'Enter':'Space'))shoot(p,p)","syncTank(p,dt);playerFire(p,keys.has(p.i?'Enter':'Space'),dt)"],["if(loc){p.x=loc.x;p.y=loc.y;p.hp=p.maxHP;p.inv=2.5;p.dead=false}","if(loc){p.x=loc.x;p.y=loc.y;p.hp=p.maxHP;p.inv=2.5;p.dead=false;p.turret=p.angle*Math.PI/2;p.recoil=0;p.charge=0}"],["for(const e of enemies)if(!e.dead)enemyAI(e,dt)}","for(const e of enemies)if(!e.dead){enemyAI(e,dt);syncTank(e,dt)}}else for(const e of enemies)if(!e.dead)syncTank(e,dt)"],["players.find(p=>!p.dead&&distance(b,p)<15)","players.find(p=>!p.dead&&!upgrading(p)&&distance(b,p)<15)"],["playerDamage(p);b.life=0","playerDamage(p,1,b.dx,b.dy,b.x,b.y);b.life=0"],["damageEnemy(e,b.damage,b.owner)","damageEnemy(e,b.damage,b.owner,b.dx,b.dy,b.x,b.y)"],["p!==b.owner&&!p.dead&&distance(b,p)<14","p!==b.owner&&!p.dead&&!upgrading(p)&&distance(b,p)<14"],["p.stun=1.5;burst(p.x,p.y,'#9bdef0',5,45)","p.stun=1.5;impact(b.x,b.y,b.dx,b.dy);knockback(p,b.dx,b.dy,3)"],["players.filter(p=>!p.dead&&(p!==m.owner||m.ownerClear))","players.filter(p=>!p.dead&&!upgrading(p)&&(p!==m.owner||m.ownerClear))"],["players.find(p=>!p.dead&&distance(p,d)<25)","players.find(p=>!p.dead&&!upgrading(p)&&distance(p,d)<25)"],["for(const p of particles){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*1.9;p.vy*=1-dt*1.9}","advanceParticles(dt);"],["levelQueue.splice(ix,1);sfx","levelQueue.splice(ix,1);if(mode===2&&!upgrading(p)&&!canMove(p.x,p.y,p.r||14,p)){let found=false;for(let r=16;r<=160&&!found;r+=8)for(let a=0;a<TAU;a+=Math.PI/8){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(canMove(x,y,p.r||14,p)){p.x=x;p.y=y;found=true;break}}p.inv=Math.max(p.inv,.8)}sfx"],["function drawTank(t,p=false){","function drawArmoredModel(t,id,size){\n const sx=(id%4)*ART_CELL,sy=Math.floor(id/4)*ART_CELL,k=size/ART_CELL,a=t.angle*Math.PI/2,angle=t.i===undefined?a:turretAngle(t),recoil=t.recoil||0;\n ctx.save();ctx.rotate(a);\n // Main tracked chassis: retain original artwork, omit the forward barrel strip.\n ctx.drawImage(atlas,sx,sy+74,384,310,-size/2,(74-192)*k,size,310*k);\n // Replace the baked shaft over the front deck with a matching piece of armor.\n ctx.drawImage(atlas,sx+139,sy+75,39,45,(173-192)*k,(75-192)*k,39*k,45*k);\n ctx.restore();ctx.save();ctx.rotate(angle);\n // A separately rotating cannon and its original breech, recoiling into the turret.\n ctx.drawImage(atlas,sx+174,sy,36,123,(174-192)*k,(0-192)*k+recoil,36*k,123*k);\n ctx.restore()\n}\nfunction drawTank(t,p=false){"],["if(t.dead)return;if(!artReady){legacyDrawTank(t,p);return}","if(t.dead)return;const inUpgrade=upgrading(t);if(!artReady){ctx.save();if(inUpgrade)ctx.filter=\"grayscale(1)\";legacyDrawTank(t,p);ctx.restore();if(inUpgrade)drawUpgradeTag(t);return}"],["ctx.translate(t.x,t.y);ctx.rotate(t.angle*Math.PI/2);","ctx.translate(t.x,t.y);"],["artAt(ctx,id,0,0,size);ctx.restore();","if(inUpgrade){ctx.filter=\"grayscale(1)\";ctx.globalAlpha=.72}drawArmoredModel(t,id,size);ctx.restore();if(inUpgrade)drawUpgradeTag(t);"],["ctx.fillText('P'+(t.i+1)+' · '+t.level,t.x,t.y-r-15)","if(!inUpgrade)ctx.fillText('P'+(t.i+1)+' · '+t.level,t.x,t.y-r-15)"],["function drawDrop(d){","function drawUpgradeTag(t){ctx.save();ctx.textAlign='center';ctx.font='800 10px system-ui';round(t.x-27,t.y-39,54,14,3,'#151c24e8','#a6b0b4');ctx.fillStyle='#e2e8e8';ctx.fillText('UPGRADE',t.x,t.y-29);ctx.restore()}\nfunction drawDrop(d){"],["round(-3,-r-10,6,20,2,'#344738','#131f17');round(-2,-r-10,4,15,1,color);round(-5,-r-11,10,4,1,'#36443a','#adbfa177');","ctx.save();ctx.rotate((p?turretAngle(t):t.angle*Math.PI/2)-t.angle*Math.PI/2);ctx.translate(0,t.recoil||0);round(-3,-r-10,6,20,2,'#344738','#131f17');round(-2,-r-10,4,15,1,color);round(-5,-r-11,10,4,1,'#36443a','#adbfa177');ctx.restore();"],[" for(const b of bullets){const col=b.enemy?'#ff8d65':'#fce5a2';ctx.save();ctx.shadowColor=col;ctx.shadowBlur=10;line(b.x-b.dx*16,b.y-b.dy*16,b.x,b.y,col+'55',4);line(b.x-b.dx*11,b.y-b.dy*11,b.x,b.y,col,2);circle(b.x,b.y,2.5,'#fff7dd');ctx.restore()}"," for(const b of bullets){const col=b.enemy?'#ff8d65':b.power?'#ffd36a':'#fce5a2';ctx.save();ctx.shadowColor=col;ctx.shadowBlur=b.power?15:10;line(b.x-b.dx*16,b.y-b.dy*16,b.x,b.y,col+'55',b.power?5:4);line(b.x-b.dx*11,b.y-b.dy*11,b.x,b.y,col,b.power?3:2);circle(b.x,b.y,b.power?3:2.5,'#fff7dd');ctx.restore()}"],["  ctx.save();if(p.smoke){ctx.globalAlpha=(1-k)*.64;const r=p.r*(1+k*1.5);softGlow(p.x,p.y,r,'#22282bbb','#323a3e00')}","  ctx.save();if(p.smoke){ctx.globalAlpha=Math.min(1,k*9+.18)*(1-k)*.85;const r=p.r*(.75+k*1.8);softGlow(p.x,p.y,r,p.color+'cc',p.color+'00')}\n  else if(p.debris){ctx.globalAlpha=Math.min(1,(1-k)*2);const z=Math.max(0,p.z||0);ctx.fillStyle='#10141499';ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*1.3);ctx.translate(p.x,p.y-z);ctx.rotate(p.rot||0);ctx.fillStyle=p.color;ctx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);ctx.fillStyle='#ffe2a76e';ctx.fillRect(-p.r,-p.r*.6,p.r*1.8,.7)}\n  else if(p.muzzle){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.translate(p.x,p.y);ctx.rotate(p.angle);softGlow(0,0,p.r,'#ffd37dbb');ctx.fillStyle='#fff2bf';ctx.beginPath();ctx.moveTo(-2,3);ctx.lineTo(-p.r*.43,-p.r*.4);ctx.lineTo(-2,-p.r*1.4);ctx.lineTo(p.r*.43,-p.r*.4);ctx.lineTo(3,3);ctx.closePath();ctx.fill()}"],["Og./s <b id=\"re'+p.i+'\">2.2</b></span><span>Pancerz <b id=\"arm'+p.i+'\">0</b></span></div></div>","Og./s <b id=\"re'+p.i+'\">2.2</b></span><span>Pancerz <b id=\"arm'+p.i+'\">0</b></span></div><div class=\"super-readout\" id=\"super'+p.i+'\" hidden></div></div>"],["b.disabled=p.dead||!p.unlocked[a.id]","b.disabled=p.dead||upgrading(p)||!p.unlocked[a.id]"],["if(!$('lv'+i))continue;$('lv'+i)","if(!$('lv'+i))continue;const su=$('super'+i);if(su){su.hidden=p.level<5;su.textContent=(p.level>=10?'POTRÓJNY':'PODWÓJNY')+' STRZAŁ · '+(p.superCD>0?'odnowienie '+p.superCD.toFixed(1)+' s':p.charge>0?'ładowanie '+Math.round(p.charge*100)+'%':'gotowy · przytrzymaj ogień')} $('lv'+i)"],["syncAudio();render();requestAnimationFrame(frame)","if(state==='over'||(netIsGuest()&&state==='playing'))advanceParticles(dt);updateCoopPanel();syncAudio();render();requestAnimationFrame(frame)"],["state='paused';keys.clear();targeting=null;","state='paused';keys.clear();for(const p of players)p.charge=0;targeting=null;"],["if(cmd.type==='upgrade'&&state==='upgrade'&&levelQueue[0]?.i===1&&NET_UPGRADES.has(cmd.value)){applyUpgrade(cmd.value);return}","if(cmd.type==='upgrade'&&state==='playing'&&upgrading(p)&&NET_UPGRADES.has(cmd.value)){applyUpgrade(cmd.value,1);return}"],["if(state!=='playing'||p.dead)return;","if(state!=='playing'||p.dead||upgrading(p))return;"],["state==='playing'&&p.unlocked[id]&&!p.dead&&p.cd[id]<=0","state==='playing'&&!upgrading(p)&&p.unlocked[id]&&!p.dead&&p.cd[id]<=0"],["fx:particles.slice(-100)","fx:particles.slice(-180)"],["v.fx.slice(0,100)","v.fx.slice(0,180)"],["typeof p.color==='string'&&/^#[0-9a-f]{6}$/i.test(p.color)","typeof p.color==='string'&&/^#[0-9a-f]{6}$/i.test(p.color)&&p.r>=0&&p.r<=100&&p.max>0&&['z','vz','spin','rot','angle'].every(k=>p[k]===undefined||Number.isFinite(p[k]))"],["state=v.phase;targeting=state==='playing'&&v.aim?players[1]:null;","state=v.phase==='upgrade'?'playing':v.phase;targeting=state==='playing'&&v.aim&&!upgrading(players[1])?players[1]:null;"],["if(!s.enemies.every(e=>pos(e)","if(![...s.players,...s.enemies].every(t=>['turret','recoil','flash','smokeIn','superCD','charge'].every(k=>t[k]===undefined||finite(t[k]))))return false;\n if(!s.enemies.every(e=>pos(e)"],["updateUI(true);refreshSaveControls();netControls();","updateUI(true);refreshSaveControls();netControls();updateCoopPanel();"],["players=s.players;enemies=s.enemies;const restoreOwner","players=s.players;enemies=s.enemies;for(const p of players)p.charge=0;const restoreOwner"],["angle:0,hp:3,maxHP:3","angle:0,turret:0,recoil:0,charge:0,superCD:0,hp:3,maxHP:3"],["if(!p){panel.hidden=true;panel.replaceChildren();coopPanelKey='';return}","if(!p){if(!panel.hidden||coopPanelKey){panel.hidden=true;panel.replaceChildren();coopPanelKey=''}return}"],["if(upgrading(p)||p.stun>0){p.charge=0;syncTank(p,dt);continue}","if(upgrading(p)||p.stun>0){p.charge=0;p.superCD=Math.max(0,(p.superCD||0)-dt);syncTank(p,dt);continue}"],["if(p){ctx.save();ctx.globalAlpha=.38;const beam=","if(p&&!inUpgrade){ctx.save();ctx.rotate(turretAngle(t));ctx.globalAlpha=.38;const beam="],["function gameOver(why){if(state==='over')return;state='over';","let overRevealAt=0;\nfunction gameOver(why){if(state==='over')return;state='over';overRevealAt=performance.now()+850;"],["$('pauseBtn').disabled=true;$('overlay').hidden=false;$('dialog').innerHTML='<div class=\"eyebrow\">Koniec operacji","$('pauseBtn').disabled=true;$('overlay').hidden=true;$('dialog').innerHTML='<div class=\"eyebrow\">Koniec operacji"],["if(state==='over'||(netIsGuest()&&state==='playing'))advanceParticles(dt);","if(state==='over'||(netIsGuest()&&state==='playing'))advanceParticles(dt);if(state==='over'&&now>=overRevealAt)$('overlay').hidden=false;"],["else if(state==='over'){$('dialog').innerHTML='<div class=\"eyebrow\">Koniec wspólnej","else if(state==='over'){overRevealAt=performance.now()+850;$('overlay').hidden=true;$('dialog').innerHTML='<div class=\"eyebrow\">Koniec wspólnej"]];
function tankRealismHtml(html){for(const [before,after] of TANK_REALISM_PATCH){const at=html.indexOf(before);if(at<0||html.indexOf(before,at+before.length)>=0)throw Error('Tank realism patch mismatch');html=html.slice(0,at)+after+html.slice(at+before.length)}return html}

// Głębia Oceanu is approved only for its existing catalog entry and reviewed file.
const OCEAN_BUILD_SHA256='bf772c39ef754ef6535b9381d2ed27368915301e16dff2bf66c1dc5be045158c';
const OCEAN_GAME_ID='a929d21d-68fb-4611-8050-09daaf86fb80';
const FOREST_BUILD_SHA256='b7fb8e24968162980face459ad4a76ed7bc41e801265f901145019e9514bc728';
const FOREST_GAME_ID='763b65ed-e0a1-4ef1-8934-5c388980f715';
let tankBridge=null;
// Only the approved build can use these authenticated, room-scoped channels.
// The untrusted game iframe never sees JWTs or the SDK.
function tankNetEvent(b,event,payload){
 if(tankBridge===b&&$('playerDialog').open)$('player').contentWindow.postMessage({type:'jkt-tank-bridge-event',key:b.key,event,payload},'*');
}
function tankNetDispose(b,close=false){
 if(!b?.net)return;const n=b.net;b.net=null;n.closed=true;
 for(const ch of n.channels||[])void db.removeChannel(ch).catch(()=>{});
 if(close&&n.role==='host')void db.rpc('jkt_tank_close_room',{p_game_id:b.gameId,p_room_id:n.id});
}
async function tankNetOpen(b,code){
 if(b.net)throw Error('Room already open');
 await db.realtime.setAuth(); 
 const {data,error}=await db.rpc('jkt_tank_open_room',{p_game_id:b.gameId,p_code:code});if(error)throw error;
 if(!data||!tankRun(data.id)||!['host','guest'].includes(data.role)||!/^[0-9A-F]{12}$/.test(data.code))throw Error('Invalid room');
 if(tankBridge!==b||!$('playerDialog').open){if(data.role==='host')void db.rpc('jkt_tank_close_room',{p_game_id:b.gameId,p_room_id:data.id});throw Error('Game closed')}
 const n={...data,channels:[],ready:new Set(),closed:false,windowStart:performance.now(),count:0};b.net=n;
 const mine=n.role,other=mine==='host'?'guest':'host';
 function connect(role){
  const ch=db.channel('jkt-tank:'+n.id+':'+role,{config:{private:true,broadcast:{ack:false,self:false}}});
  n.channels.push(ch);if(role===mine)n.out=ch;
  if(role===other)ch.on('broadcast',{event:'tank'},({payload})=>{
   if(b.net!==n||n.closed||typeof payload!=='object'||payload===null)return;
   try{if(JSON.stringify(payload).length>(other==='host'?100000:5000))return}catch{return}
   tankNetEvent(b,'packet',payload)
  });
  return new Promise((resolve,reject)=>{
   let first=true;const timer=setTimeout(()=>{if(first){first=false;reject(Error('Room connection timeout'))}},10000);
   ch.subscribe(status=>{
    if(n.closed||b.net!==n){clearTimeout(timer);if(first){first=false;reject(Error('Room closed'))}return}
    if(status==='SUBSCRIBED'){n.ready.add(role);if(first){first=false;clearTimeout(timer);resolve()}}
    else{n.ready.delete(role);if(first&&['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)){first=false;clearTimeout(timer);reject(Error('Room connection failed'))}}
    tankNetEvent(b,'status',{connected:n.ready.size===2});
   })
  })
 }
 try{await Promise.all([connect(mine),connect(other)]);if(b.net!==n||n.closed)throw Error('Room closed');return {id:n.id,code:n.code,role:n.role}}catch(e){tankNetDispose(b,true);throw e}
}
function tankNetSend(e){
 const b=tankBridge,m=e.data,n=b?.net;
 if(!n||n.closed||!b.onlineBuild||e.source!==$('player').contentWindow||m.key!==b.key||!$('playerDialog').open||n.ready.size!==2||!m.payload||typeof m.payload!=='object')return;
 const now=performance.now();if(now-n.windowStart>=1000){n.windowStart=now;n.count=0}if(++n.count>20)return;
 const p=m.payload;if(n.role==='host'){
  if(!['lobby','snapshot','closed'].includes(p.kind)||typeof p.seq!=='number'||(p.kind==='snapshot'&&(typeof p.data!=='string'||p.data.length>95000||!['gzip','json'].includes(p.codec))))return;
 }else if(p.kind!=='input'||!tankInt(p.mask,0,31)||!Array.isArray(p.commands)||p.commands.length>20||!Number.isSafeInteger(p.seq))return;
 try{if(JSON.stringify(p).length>(n.role==='host'?100000:5000))return;void n.out.send({type:'broadcast',event:'tank',payload:p}).catch(()=>{})}catch{}
}

async function tankBuildMatches(html){
 try{const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(html));const hex=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');return TANK_BUILD_SHA256.has(hex)||hex===TANK_ONLINE_SHA256||hex===TANK_REALISM_SHA256||hex===OCEAN_BUILD_SHA256||hex===FOREST_BUILD_SHA256?hex:null}catch{return null}
}
function tankName(u){
 const m=u.user_metadata||{},first=String(m.given_name||m.full_name||m.name||'').trim().split(/\s+/)[0].replace(/[\x00-\x1f\x7f]/g,'').slice(0,27);
 return ((first&&!first.includes('@'))?first:'Gracz')+' · '+u.id.slice(0,4).toUpperCase();
}
function tankInt(v,min,max){return Number.isInteger(v)&&v>=min&&v<=max}
function tankRun(v){return typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v)}
async function handleTankMessage(e){
 const b=tankBridge,m=e.data;
 if(!b||e.source!==$('player').contentWindow||m?.type!=='jkt-tank-bridge'||m.key!==b.key||!$('playerDialog').open||typeof m.id!=='string'||m.id.length>96)return;
 if(!['context','checkpoint','ranking','netOpen','netClose','guestResult'].includes(m.action))return;
 if(['netOpen','netClose','guestResult'].includes(m.action)&&!b.onlineBuild)return;
 const respond=(ok,data,error)=>{if(tankBridge===b&&$('playerDialog').open)e.source.postMessage({type:'jkt-tank-bridge-response',key:b.key,id:m.id,ok,data,error},'*')};
 if(b.pending>=3){respond(false,null,'Zbyt wiele operacji. Spróbuj za chwilę.');return}
 b.pending++;
 try{
  if(!db){respond(true,{available:false,reason:'Portal nie jest połączony z bazą. Zaloguj się i spróbuj ponownie.'});return}
  const {data:sessionData,error:sessionError}=await db.auth.getSession();if(sessionError)throw sessionError;
  const u=sessionData.session?.user;
  if(!u||!b.userId||u.id!==b.userId){if(m.action==='context'){respond(true,{available:false,reason:'Zaloguj się na JKT Games i otwórz grę ponownie, aby zapisywać postęp i wyniki.'});return}throw Error('Sesja logowania zmieniła się. Otwórz grę ponownie.')}
  if(m.action==='context'){
   const {data:game,error:accessError}=await db.from('jkt_items').select('id').eq('id',b.gameId).maybeSingle();if(accessError)throw accessError;if(!game)throw Error('Brak dostępu do tej gry.');
   if(b.forestBuild){
    const {data,error}=await db.from('jkt_forest_saves').select('state,updated_at').eq('game_id',b.gameId).eq('user_id',u.id).maybeSingle();
    if(error)throw error;respond(true,{available:true,name:tankName(u),slot:data||null});return;
   }
   if(b.oceanBuild){
    const [slot,record]=await Promise.all([
     db.from('jkt_ocean_saves').select('state,updated_at').eq('game_id',b.gameId).eq('user_id',u.id).maybeSingle(),
     db.from('jkt_ocean_results').select('score').eq('game_id',b.gameId).eq('user_id',u.id).order('score',{ascending:false}).limit(1).maybeSingle()
    ]);
    if(slot.error)throw slot.error;if(record.error)throw record.error;respond(true,{available:true,name:tankName(u),slot:slot.data||null,best:record.data?.score||0});return;
   }
   const {data,error}=await db.from('jkt_tank_saves').select('mode,state,updated_at').eq('game_id',b.gameId).eq('user_id',u.id);if(error)throw error;
   respond(true,{available:true,name:tankName(u),slots:data||[],online:!!b.onlineBuild});return;
  }
  const p=m.payload;
  if(b.forestBuild){
   if(m.action==='checkpoint'){
    if(!p||!tankRun(p.runId)||!tankInt(p.score,0,10000000)||!tankInt(p.kills,0,10000)||!tankInt(p.waves,0,100)||!tankInt(p.seconds,0,1e8)||typeof p.finished!=='boolean'||(!p.finished&&(!p.state||p.state.version!==1||p.state.runId!==p.runId||p.state.score!==p.score||p.state.totalKills!==p.kills||p.state.clearedWaves!==p.waves||Math.floor(p.state.elapsed)!==p.seconds||JSON.stringify(p.state).length>180000))){respond(false,null,'Nieprawidłowy zapis.');return}
    const {data,error}=await db.rpc('jkt_forest_checkpoint',{p_game_id:b.gameId,p_run_id:p.runId,p_player_name:tankName(u),p_score:p.score,p_waves:p.waves,p_kills:p.kills,p_seconds:p.seconds,p_finished:p.finished,p_state:p.finished?null:p.state});
    if(error)throw error;respond(true,data);return;
   }
   if(m.action==='ranking'){
    const [rank,history]=await Promise.all([
     db.rpc('jkt_forest_leaderboard',{p_game_id:b.gameId}),
     db.from('jkt_forest_results').select('score,waves,kills,seconds,finished,updated_at').eq('game_id',b.gameId).eq('user_id',u.id).order('updated_at',{ascending:false}).limit(10)
    ]);
    if(rank.error)throw rank.error;if(history.error)throw history.error;respond(true,{leaderboard:rank.data||[],history:history.data||[]});return;
   }
   return;
  }
  if(b.oceanBuild){
   if(m.action==='checkpoint'){
    if(!p||!tankRun(p.runId)||!tankInt(p.score,0,Number.MAX_SAFE_INTEGER)||!tankInt(p.peak,1,1e15)||!tankInt(p.eaten,0,1e8)||!tankInt(p.seconds,0,1e8)||typeof p.finished!=='boolean'||(!p.finished&&(!p.state||p.state.version!==1||p.state.runId!==p.runId||p.state.score!==p.score||p.state.eaten!==p.eaten||Math.floor(p.state.peak)!==p.peak||Math.floor(p.state.clock)!==p.seconds||JSON.stringify(p.state).length>180000))){respond(false,null,'Nieprawidłowy zapis.');return}
    const {data,error}=await db.rpc('jkt_ocean_checkpoint',{p_game_id:b.gameId,p_run_id:p.runId,p_player_name:tankName(u),p_score:p.score,p_peak_power:p.peak,p_eaten:p.eaten,p_seconds:p.seconds,p_finished:p.finished,p_state:p.finished?null:p.state});
    if(error)throw error;respond(true,data);return;
   }
   if(m.action==='ranking'){
    const [rank,history]=await Promise.all([
     db.rpc('jkt_ocean_leaderboard',{p_game_id:b.gameId}),
     db.from('jkt_ocean_results').select('score,peak_power,eaten,seconds,finished,updated_at').eq('game_id',b.gameId).eq('user_id',u.id).order('updated_at',{ascending:false}).limit(10)
    ]);
    if(rank.error)throw rank.error;if(history.error)throw history.error;respond(true,{leaderboard:rank.data||[],history:history.data||[]});return;
   }
   return;
  }
  if(m.action==='netOpen'){const code=p?.code??null;if(code!==null&&(typeof code!=='string'||!/^[0-9A-F]{12}$/.test(code)))throw Error('Nieprawidłowy kod');try{respond(true,await tankNetOpen(b,code))}catch(err){console.warn('Tank room:',err?.message);respond(false,null,'Nie można utworzyć lub dołączyć do pokoju. Sprawdź kod, konto i połączenie.')}return}
  if(m.action==='netClose'){tankNetDispose(b,true);respond(true,{closed:true});return}
  if(m.action==='guestResult'){if(b.net?.role!=='guest'||!p||!tankRun(p.runId)||!tankInt(p.score,0,3600000)||!tankInt(p.wave,1,100000)||!tankInt(p.maxLevel,1,100000)||!tankInt(p.seconds,0,100000000)||typeof p.finished!=='boolean')throw Error('Invalid guest result');const {data,error}=await db.rpc('jkt_tank_guest_result',{p_game_id:b.gameId,p_room_id:b.net.id,p_run_id:p.runId,p_player_name:tankName(u),p_score:p.score,p_wave:p.wave,p_max_level:p.maxLevel,p_seconds:p.seconds,p_finished:p.finished});if(error)throw error;respond(true,data);return}
  if(!p||typeof p!=='object'||!tankInt(p.mode,1,2)){respond(false,null,'Nieprawidłowe dane gry.');return}
  if(m.action==='checkpoint'){
   if(!tankRun(p.runId)||!tankInt(p.score,0,3600000)||!tankInt(p.wave,1,100000)||!tankInt(p.maxLevel,1,100000)||!tankInt(p.seconds,0,100000000)||typeof p.finished!=='boolean'||(!p.finished&&(!p.state||p.state.runId!==p.runId||p.state.mode!==p.mode||JSON.stringify(p.state).length>180000))){respond(false,null,'Nieprawidłowy zapis.');return}
   const {data,error}=await db.rpc('jkt_tank_checkpoint',{p_game_id:b.gameId,p_run_id:p.runId,p_mode:p.mode,p_player_name:tankName(u),p_score:p.score,p_wave:p.wave,p_max_level:p.maxLevel,p_seconds:p.seconds,p_finished:p.finished,p_state:p.finished?null:p.state});
   if(error)throw error;respond(true,data);return
  }
  if(m.action==='ranking'){
   const [rank,history]=await Promise.all([
    db.rpc('jkt_tank_leaderboard',{p_game_id:b.gameId,p_mode:p.mode}),
    db.from('jkt_tank_results').select('score,wave,max_level,seconds,finished,updated_at').eq('game_id',b.gameId).eq('user_id',u.id).eq('mode',p.mode).order('updated_at',{ascending:false}).limit(10)
   ]);
   if(rank.error)throw rank.error;if(history.error)throw history.error;respond(true,{leaderboard:rank.data||[],history:history.data||[]});
  }
 }catch(err){console.error('Tank bridge:',err?.message);respond(false,null,'Nie udało się wykonać operacji na koncie. Sprawdź połączenie i spróbuj ponownie.')}
 finally{b.pending--}
}

function cleanupPlayer(){++playerRequest;playerHtml=null;tankNetDispose(tankBridge,true);tankBridge=null;$('player').hidden=true;$('player').removeAttribute('src');$('playerStatus').textContent='';}
window.addEventListener('message',e=>{if(e.source!==$('player').contentWindow||!$('playerDialog').open)return;if(e.data?.type==='jkt-tank-bridge-send'){tankNetSend(e);return}if(e.data?.type==='jkt-tank-bridge'){void handleTankMessage(e);return}if(e.data?.type!=='jkt-player-ready'||!playerHtml)return;e.source.postMessage({type:'jkt-game',html:playerHtml,tankKey:tankBridge?.key||null},'*');playerHtml=null;});
async function play(x){if(x.splat){location.assign(x.path);return}cleanupPlayer();const req=playerRequest;$('playerTitle').textContent=title(x);$('playerStatus').textContent=t('loading');$('playerDialog').showModal();try{let html;if(x.remote){if(!db)throw Error('Not connected');const {data,error}=await db.storage.from(bucket).download(x.file_path);if(error)throw error;html=await data.text();}else{const response=await fetch(x.path);if(!response.ok)throw Error('File not found');html=await response.text();}if(req!==playerRequest)return;let allowTank=x.remote&&x.kind==='html'&&await tankBuildMatches(html);if(req!==playerRequest)return;if(x.id===TANK_REALISM_ID&&allowTank===TANK_ONLINE_SHA256){html=tankRealismHtml(html);allowTank=await tankBuildMatches(html);if(allowTank!==TANK_REALISM_SHA256)throw Error('Tank realism hash mismatch');if(req!==playerRequest)return}if(allowTank&&(allowTank!==TANK_REALISM_SHA256||x.id===TANK_REALISM_ID)&&(allowTank!==OCEAN_BUILD_SHA256||x.id===OCEAN_GAME_ID)&&(allowTank!==FOREST_BUILD_SHA256||x.id===FOREST_GAME_ID))tankBridge={gameId:x.id,key:crypto.randomUUID(),userId:user?.id||null,pending:0,onlineBuild:allowTank===TANK_ONLINE_SHA256||allowTank===TANK_REALISM_SHA256,oceanBuild:allowTank===OCEAN_BUILD_SHA256,forestBuild:allowTank===FOREST_BUILD_SHA256,net:null};playerHtml=html;$('player').src='player-shell.html?v=20261221-tank2';$('player').hidden=false;$('playerStatus').textContent='';}catch(e){if(req===playerRequest)$('playerStatus').textContent=t('operationError');console.error(e.message);}}
function downloadFile(url,name){const a=element('a');a.href=url;a.download=name;a.rel='noopener';document.body.append(a);a.click();a.remove();}
async function download(x){try{toast(t('downloadStart'));if(!x.remote){downloadFile(x.path,x.file_name||x.path.split('/').pop());return;}const {data,error}=await db.storage.from(bucket).download(x.file_path);if(error)throw error;let downloadData=data,downloadName=x.file_name||'jkt-file';if(x.id===TANK_REALISM_ID){const original=await data.text();if(await tankBuildMatches(original)===TANK_ONLINE_SHA256){const html=tankRealismHtml(original);if(await tankBuildMatches(html)!==TANK_REALISM_SHA256)throw Error('Tank realism hash mismatch');downloadData=new Blob([html],{type:'text/html;charset=utf-8'});downloadName='Stalowa_Twierdza_Realizm.html'}}const url=URL.createObjectURL(downloadData);downloadFile(url,downloadName);setTimeout(()=>URL.revokeObjectURL(url),60000);}catch(e){fail(e);}}
// Account management uses only the guarded RPCs; no service key lives in the browser.
let accessAccounts=[],accessSeq=0,accessLoading=false,accessSaving=false;
const accessRoles=['none','member','admin'];
const accessRoleLabel=r=>t(r==='admin'?'accessAdmin':r==='member'?'accessMember':'accessNone');
function accessStatus(message,error=false){
  const node=$('accessStatus');node.textContent=message;node.classList.toggle('error',error);
}
function clearAccessPanel(){
  ++accessSeq;accessAccounts=[];accessLoading=false;accessSaving=false;
  $('accessList').replaceChildren();$('refreshAccounts').disabled=false;accessStatus('');
  if($('accessDialog').open)$('accessDialog').close();
}
function renderAccessList(){
  const list=$('accessList');list.replaceChildren();
  const locked=accessLoading||accessSaving;
  $('refreshAccounts').disabled=locked;
  if(!admin()||!$('accessDialog').open)return;
  if(!accessAccounts.length&&!accessLoading){
    if(!$('accessStatus').classList.contains('error'))list.append(element('p','access-empty',t('accessEmpty')));return;
  }
  for(const account of accessAccounts){
    const row=element('article','access-row'),identity=element('div','access-identity');
    const email=element('strong','access-email',account.email);
    const roleChip=element('span','access-role-chip access-role-'+account.access_role,accessRoleLabel(account.access_role));
    const meta=element('div','access-meta');meta.append(roleChip);
    if(account.last_sign_in_at){
      const date=new Date(account.last_sign_in_at);
      if(!Number.isNaN(date.getTime()))meta.append(element('span','access-last',t('accessLast')+': '+date.toLocaleString(locale==='pl'?'pl-PL':'en-GB',{dateStyle:'short',timeStyle:'short'})));
    }
    identity.append(email,meta);row.append(identity);
    const self=account.is_self||account.user_id===user?.id;
    if(self){
      row.append(element('p','access-self',t('accessSelf')));
    }else{
      const controls=element('div','access-controls'),select=element('select','access-select');
      select.setAttribute('aria-label',t('accessRole')+' — '+account.email);
      for(const value of accessRoles){
        const option=element('option','',accessRoleLabel(value));option.value=value;select.append(option);
      }
      select.value=account.access_role;select.disabled=locked;
      const save=button(t('save'),'button primary small access-save',()=>saveAccountRole(account,select.value));
      save.disabled=true;
      select.addEventListener('change',()=>{save.disabled=locked||select.value===account.access_role;});
      controls.append(select,save);row.append(controls);
    }
    list.append(row);
  }
}
async function loadAccessAccounts(){
  if(!admin()||!db||accessLoading||accessSaving||!$('accessDialog').open)return;
  const seq=++accessSeq;accessLoading=true;accessAccounts=[];accessStatus(t('loading'));renderAccessList();
  try{
    const {data,error}=await db.rpc('jkt_admin_accounts');
    if(error)throw error;
    if(seq!==accessSeq||!admin()||!$('accessDialog').open)return;
    accessAccounts=(Array.isArray(data)?data:[]).filter(a=>typeof a.email==='string'&&typeof a.user_id==='string'&&accessRoles.includes(a.access_role));
    accessStatus('');
  }catch(error){
    if(seq!==accessSeq)return;
    accessAccounts=[];accessStatus(t(error?.code==='42501'?'accessDenied':'accessError'),true);
    if(error?.code==='42501'){await refresh();}
  }finally{
    if(seq===accessSeq){accessLoading=false;renderAccessList();}
  }
}
function openAccess(){
  if(!admin()||!db)return;
  if(!$('accessDialog').open)$('accessDialog').showModal();
  loadAccessAccounts();
}
async function saveAccountRole(account,nextRole){
  if(!admin()||!db||accessLoading||accessSaving||!$('accessDialog').open||account.is_self||account.user_id===user?.id||!accessRoles.includes(nextRole)||nextRole===account.access_role)return;
  let message=t('accessConfirm')+' '+account.email+' → '+accessRoleLabel(nextRole)+'?';
  if(nextRole==='admin')message+='\n\n'+t('accessAdminConfirm');
  if(nextRole==='none')message+='\n\n'+t('accessRevokeConfirm');
  if(!window.confirm(message))return;
  const seq=++accessSeq;accessSaving=true;accessStatus(t('loading'));renderAccessList();
  try{
    const {data,error}=await db.rpc('jkt_admin_set_access',{p_user_id:account.user_id,p_role:nextRole});
    if(error)throw error;
    if(data!==nextRole)throw Error('Unexpected access update response');
    if(seq!==accessSeq||!admin()||!$('accessDialog').open)return;
    account.access_role=data;
    accessStatus(t('accessSaved'));
  }catch(error){
    if(seq!==accessSeq)return;
    accessStatus(t(error?.code==='42501'?'accessDenied':'accessError'),true);
    if(error?.code==='42501'){accessAccounts=[];await refresh();}
  }finally{
    if(seq===accessSeq){accessSaving=false;renderAccessList();}
  }
}
function openAdmin(x=null){if(!admin())return;editing=x;$('itemForm').reset();$('adminTitle').textContent=t(x?'editItem':'addItem');$('deleteItem').hidden=!x||!!x.splat;$('itemForm').file.required=!x;$('itemForm').file.disabled=!!x?.splat;$('itemForm').visibility.disabled=!!x?.splat;$('itemForm').kind.disabled=!!x;$('adminStatus').textContent='';if(x){for(const key of ['title_pl','title_en','description_pl','description_en','author','kind','visibility'])$('itemForm').elements[key].value=x[key]||'';}syncUploadType();$('adminDialog').showModal();}
const maxFile=50*1024*1024;
function syncUploadType(){
  const form=$('itemForm'), kind=form.elements.kind.value;
  form.elements.file.accept=kind==='apk'?'.apk,application/vnd.android.package-archive,application/zip,application/octet-stream':kind==='html'?'.html,.htm,text/html':'.zip,.pdf,.txt,.html,.htm,.png,.jpg,.jpeg,.webp,.mp4';
  $('fileLabel').textContent=t(editing?'replaceFile':'file');
  $('currentFile').hidden=!editing;
  $('currentFile').textContent=editing?t('currentFile')+' '+(editing.file_name||editing.path?.split('/').pop()||''):'';
  $('fileHint').textContent=(editing?t('keepFile')+' ':'')+t(kind==='apk'?'apkHint':kind==='project'?'projectHint':'fileHint');
  $('builtinNotice').hidden=!(editing&&builtinById.has(editing.id));
  $('builtinNotice').textContent=editing&&builtinById.has(editing.id)?t('builtinNotice'):'';if(editing?.splat){$('builtinNotice').hidden=false;$('builtinNotice').textContent=locale==='pl'?'GUM SPLAT jest grą publiczną. Możesz edytować opis, nazwę, autora i okładkę; pliki gry są aktualizowane osobno.':'GUM SPLAT is public. Edit the title, description, author and cover; game files are updated separately.';}
}
function validFile(file,kind){const ext=/\.([^.]+)$/.exec(file.name.trim())?.[1]?.toLowerCase();return kind==='html'?['html','htm'].includes(ext):['zip','pdf','txt','html','htm','png','jpg','jpeg','webp','mp4'].includes(ext);}
// APKs are ZIP archives with an AndroidManifest.xml entry in the root. This is a
// format check, not a signature, malware or installability check.
async function isApk(file){
  if(file.size<22||file.size>maxFile)return false;
  const start=new DataView(await file.slice(0,4).arrayBuffer());
  if(start.byteLength!==4||start.getUint32(0,true)!==0x04034b50)return false;
  const tailOffset=Math.max(0,file.size-65557),tail=new DataView(await file.slice(tailOffset).arrayBuffer());
  let end=-1;
  for(let i=tail.byteLength-22;i>=0;i--){
    if(tail.getUint32(i,true)===0x06054b50 && i+22+tail.getUint16(i+20,true)===tail.byteLength){end=i;break;}
  }
  if(end<0||tail.getUint16(end+4,true)!==0||tail.getUint16(end+6,true)!==0)return false;
  const entries=tail.getUint16(end+10,true),dirSize=tail.getUint32(end+12,true),dirOffset=tail.getUint32(end+16,true);
  if(!entries||entries===65535||tail.getUint16(end+8,true)!==entries||dirSize<46||dirOffset+dirSize>tailOffset+end)return false;
  const dir=new DataView(await file.slice(dirOffset,dirOffset+dirSize).arrayBuffer());
  const manifest='AndroidManifest.xml';
  for(let p=0,n=0;n<entries;n++){
    if(p+46>dir.byteLength||dir.getUint32(p,true)!==0x02014b50)return false;
    const nameLen=dir.getUint16(p+28,true),extraLen=dir.getUint16(p+30,true),commentLen=dir.getUint16(p+32,true),next=p+46+nameLen+extraLen+commentLen;
    if(next>dir.byteLength)return false;
    if(nameLen===manifest.length){
      let match=true;for(let i=0;i<nameLen;i++)if(dir.getUint8(p+46+i)!==manifest.charCodeAt(i)){match=false;break;}
      if(match)return true;
    }
    p=next;
  }
  return false;
}
function apkFilename(name){const clean=name.trim()||'game';return /\.apk$/i.test(clean)?clean:clean.replace(/\.zip$/i,'')+'.apk';}
async function coverMime(file){
  const b=new Uint8Array(await file.slice(0,12).arrayBuffer());
  if(b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255)return 'image/jpeg';
  if(b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return 'image/png';
  if(b.length>=12&&String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP')return 'image/webp';
  return null;
}
function safeName(name){return name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'file';}
async function removeObjects(paths){if(paths.length){const {error}=await db.storage.from(bucket).remove(paths);if(error)console.warn('Object cleanup:',error.message);}}
function matchVersion(query,x){
  // Protect replacement and deletion from another administrator's simultaneous changes.
  query=query.eq('id',x.id).eq('file_path',x.file_path);
  return x.cover_path?query.eq('cover_path',x.cover_path):query.is('cover_path',null);
}
async function cleanupFailedUpload(id,paths){
  if(!paths.length)return;
  // A lost response might mean the database committed successfully. Never delete
  // a new object already referenced by the game. If we cannot verify, keep it.
  try{
    const {data,error}=await db.from('jkt_items').select('file_path,cover_path').eq('id',id).maybeSingle();
    if(!error)await removeObjects(paths.filter(p=>p!==data?.file_path&&p!==data?.cover_path));
  }catch(err){console.warn('Object cleanup deferred:',err.message);}
}
async function saveItem(e){
  e.preventDefault();
  if(busy||!admin()||!db)return;
  const x=editing, f=e.currentTarget,fields=f.elements;
  const existing=Boolean(x?.remote), importing=Boolean(x&&!x.remote);
  const data={title_pl:fields.title_pl.value.trim(),title_en:fields.title_en.value.trim(),description_pl:fields.description_pl.value.trim(),description_en:fields.description_en.value.trim(),author:fields.author.value.trim(),kind:x?.kind||fields.kind.value,visibility:fields.visibility.value};
  let file=fields.file.files[0];
  const replacing=Boolean(x&&file),cover=fields.cover.files[0],status=$('adminStatus');
  if(!x&&!file){status.textContent=t('requiredFile');return;}
  if(file&&file.size===0){status.textContent=t('emptyFile');return;}
  if(file&&file.size>maxFile){status.textContent=t('badSize');return;}
  if(file&&data.kind!=='apk'&&!validFile(file,data.kind)){status.textContent=t('badFile');return;}
  if(cover&&cover.size>5*1024*1024){status.textContent=t('badCover');return;}
  if(Object.values(data).some((v,i)=>i<4&&!v)){status.textContent=t('requiredFile');return;}
  busy=true;$('saveItem').disabled=true;$('deleteItem').disabled=true;status.textContent=t('loading');
  const id=x?.id||crypto.randomUUID(),uploaded=[],old=[];
  try{
    if(x?.splat){data.visibility='public';data.kind='html';if(!existing){data.file_path=id+'/gum-splat-managed';data.file_name='GUM SPLAT! (gra wieloplikowa)';}}else if(importing&&!file){
      if(!builtinById.has(id))throw Error('Unknown built-in game');
      const response=await fetch(x.path,{cache:'no-store'});
      if(!response.ok)throw Error('Original game file not found');
      const blob=await response.blob();
      if(!blob.size||blob.size>maxFile)throw Error('Invalid original game file');
      file=new File([blob],x.path.split('/').pop(),{type:'text/html'});
    }
    if(file&&data.kind==='apk'&&!(await isApk(file))){status.textContent=t('badApk')+' ('+file.name+')';return;}
    const coverType=cover?await coverMime(cover):null;
    if(cover&&!coverType){status.textContent=t('badCover');return;}
    if(file){
      const fileName=data.kind==='apk'?apkFilename(file.name):file.name;
      data.file_path=`${id}/${crypto.randomUUID()}-${safeName(fileName)}`;
      data.file_name=fileName;
      const {error}=await db.storage.from(bucket).upload(data.file_path,file,{contentType:'application/octet-stream',upsert:false});
      if(error)throw error;
      uploaded.push(data.file_path);
      if(existing&&x.file_path)old.push(x.file_path);
    }
    if(cover){
      data.cover_path=`${id}/${crypto.randomUUID()}-${safeName(cover.name)}`;
      const {error}=await db.storage.from(bucket).upload(data.cover_path,cover,{contentType:coverType,upsert:false});
      if(error)throw error;
      uploaded.push(data.cover_path);
      if(existing&&x.cover_path)old.push(x.cover_path);
    }
    if(importing)data.created_at=x.created_at;
    const result=existing
      ?await matchVersion(db.from('jkt_items').update(data),x).select('id').single()
      :await db.from('jkt_items').insert({...data,id}).select('id').single();
    if(result.error)throw result.error;
    uploaded.length=0;
    await removeObjects(old);
    $('adminDialog').close();
    toast(t(replacing?'savedVersion':'saved'));
    await refresh();
  }catch(err){
    await cleanupFailedUpload(id,uploaded);
    status.textContent=t(err?.code==='23505'||err?.code==='PGRST116'?'editConflict':'operationError');
    console.error(err.message);
  }finally{busy=false;$('saveItem').disabled=false;$('deleteItem').disabled=false;}
}
async function deleteItem(){
  if(!editing||editing.splat||busy||!admin())return;
  const x=editing;
  if(!confirm(t(x.remote?'deleteConfirm':'builtinDelete')))return;
  busy=true;$('saveItem').disabled=true;$('deleteItem').disabled=true;
  try{
    if(x.remote){
      const {error}=await matchVersion(db.from('jkt_items').delete(),x).select('id').single();
      if(error)throw error;
      await removeObjects([x.file_path,x.cover_path].filter(Boolean));
    }else{
      const {error}=await db.from('jkt_catalog_imports').insert({item_id:x.id});
      if(error)throw error;
    }
    $('adminDialog').close();toast(t('deleted'));await refresh();
  }catch(err){fail(err);}finally{busy=false;$('saveItem').disabled=false;$('deleteItem').disabled=false;}
}
$('year').textContent=new Date().getFullYear();$('pl').onclick=()=>setLanguage('pl');$('en').onclick=()=>setLanguage('en');$('authButton').onclick=()=>user?signOut():openAuth();$('familyButton').onclick=openAuth;$('googleLogin').onclick=()=>signin('google');$('githubLogin').onclick=()=>signin('github');$('search').oninput=render;document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));$('adminButton').onclick=()=>openAdmin();$('manageAccessButton').onclick=openAccess;$('refreshAccounts').onclick=loadAccessAccounts;$('accessDialog').addEventListener('close',()=>{if(!$('accessDialog').open)clearAccessPanel();});$('accessDialog').addEventListener('cancel',e=>{if(accessSaving)e.preventDefault();});window.addEventListener('focus',()=>{if(db&&user&&!busy&&!accessSaving)refresh();});$('itemForm').elements.kind.addEventListener('change',()=>{syncUploadType();$('adminStatus').textContent='';});$('itemForm').elements.file.addEventListener('change',()=>{const f=$('itemForm').elements.file.files[0];$('adminStatus').textContent=f?t(editing?'replaceSelected':'selectedFile')+' '+f.name+' ('+(f.size/1048576).toFixed(2)+' MB)':'';});$('itemForm').addEventListener('submit',saveItem);$('deleteItem').onclick=deleteItem;document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{if(b.dataset.close==='adminDialog'&&busy||b.dataset.close==='accessDialog'&&accessSaving)return;$(b.dataset.close).close();});$('adminDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault();});$('playerDialog').addEventListener('close',()=>{cleanupPlayer();void loadLeaderboard()});$('fullscreen').onclick=()=>{if(!$('player').hidden)$('player').requestFullscreen?.().catch(fail);};if($('homeLeaderboard')){$('leaderPrev').onclick=()=>leaderboardStep(-1);$('leaderNext').onclick=()=>leaderboardStep(1);$('leaderToggle').onclick=()=>{leaderboardAuto=!leaderboardAuto;renderLeaderboard()};$('homeLeaderboard').addEventListener('mouseleave',leaderboardSchedule);$('homeLeaderboard').addEventListener('focusout',leaderboardSchedule);setInterval(()=>{if(!document.hidden&&db&&user&&catalogReady&&!$('playerDialog').open)void loadLeaderboard()},30000);}setLanguage(locale);initBackend();

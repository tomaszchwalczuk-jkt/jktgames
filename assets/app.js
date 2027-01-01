'use strict';
const $=id=>document.getElementById(id);
const lang={
pl:{manageAccess:'Zarządzaj dostępem',accessInfo:'Konta pojawią się po pierwszym zalogowaniu przez Google. Wybierz poziom dostępu i zapisz zmiany.',accessRefresh:'Odśwież',accessRole:'Poziom dostępu',accessAdmin:'Administrator',accessMember:'Członek rodziny',accessNone:'Brak dostępu',accessSelf:'To Twoje konto. Nie możesz zmienić własnych uprawnień.',accessLast:'Ostatnie logowanie',accessEmpty:'Nie ma jeszcze zarejestrowanych kont.',accessSaved:'Zapisano zmianę uprawnień.',accessError:'Nie udało się pobrać lub zapisać uprawnień. Odśwież i spróbuj ponownie.',accessDenied:'Nie masz już uprawnień administratora.',accessConfirm:'Zmienić poziom dostępu dla',accessAdminConfirm:'Administrator będzie mógł zarządzać grami i dostępem pozostałych kont.',accessRevokeConfirm:'Konto utraci dostęp do prywatnych gier. Nie spowoduje to usunięcia konta Google.',skip:'Przejdź do biblioteki',home:'Start',library:'Biblioteka',family:'Strefa rodzinna',login:'Zaloguj',logout:'Wyloguj',studio:'NIEZALEŻNE STUDIO RODZINNE',heroTitle:'<span class="hero-line">Pomysły.<span class="glitch-copy" data-text="Pomysły." aria-hidden="true"></span></span><span class="hero-line hero-accent">Gry.<span class="glitch-copy" data-text="Gry." aria-hidden="true"></span></span><span class="hero-line">Przygody.<span class="glitch-copy" data-text="Przygody." aria-hidden="true"></span></span>',heroText:'Tworzymy gry i projekty razem, od pierwszej linijki kodu po ostatni poziom. Odkrywaj nasz cyfrowy świat.',explore:'Odkryj gry ↗',familyLink:'Strefa rodzinna →',browser:'Gry przeglądarkowe',projects:'Projekty',project:'Projekt',available:'Dostępne pozycje',htmlGames:'Gry HTML',ourLibrary:'NASZ KATALOG',libraryTitle:'Gry i projekty',libraryDesc:'Wybierz platformę i rozpocznij przygodę.',addItem:'Dodaj pozycję',all:'Wszystko',private:'Prywatne',public:'Publiczne',familyBadge:'STREFA PRYWATNA',familyTitle:'Tylko dla naszych.',familyText:'Prywatne gry, wczesne wersje i rodzinne eksperymenty. Dostęp wyłącznie dla zatwierdzonych kont.',familyEnter:'Wejdź do strefy rodzinnej →',footer:'Stworzone z pasją, razem Jakub, Kacper i Tomasz Chwalczuk :)',authTitle:'Zaloguj się',fullscreen:'Pełny ekran',titlePl:'Tytuł (PL)',titleEn:'Tytuł (EN)',descPl:'Opis (PL)',descEn:'Opis (EN)',author:'Autor (opcjonalnie)',type:'Typ',visibility:'Widoczność',cover:'Okładka (opcjonalnie)',file:'Plik (do 50 MB)',fileHint:'HTML musi być samodzielnym plikiem z osadzonym kodem i zasobami.',apkHint:'Wybierz pakiet Android APK (do 50 MB). Sprawdzimy jego zawartość i dopiszemy .apk, jeśli brakuje rozszerzenia.',projectHint:'Wybierz obsługiwany plik projektu (ZIP, PDF, TXT, HTML, obraz lub MP4).',badApk:'Wybrany plik nie wygląda na prawidłowy pakiet Android APK. Sprawdź, czy to gotowy plik instalacyjny.',emptyFile:'Wybrany plik jest pusty.',selectedFile:'Wybrany plik:',save:'Zapisz',delete:'Usuń pozycję',search:'Szukaj w katalogu…',play:'Zagraj ↗',download:'Pobierz ↓',edit:'Edytuj',noResults:'Brak wyników',emptyHint:'Zmień filtr lub wróć do całego katalogu.',privateEmpty:'Brak prywatnych pozycji',privateEmptyHint:'Tutaj pojawią się rodzinne gry i projekty.',pleaseLogin:'Zaloguj się do strefy rodzinnej',privateHint:'Prywatne pozycje są widoczne wyłącznie po zatwierdzeniu konta.',authPending:'Logowanie rodzinne jest w trakcie konfiguracji. Katalog publiczny działa niezależnie.',backendOff:'Strefa prywatna nie jest jeszcze połączona z usługą logowania. Katalog publiczny działa niezależnie.',signinInfo:'Zaloguj się kontem Google lub inną włączoną metodą. Dostęp przyznaje administrator rodziny.',pending:'Twoje konto nie ma jeszcze dostępu. Poproś administratora o zatwierdzenie.',welcome:'Masz dostęp do strefy rodzinnej.',adminWelcome:'Masz dostęp administratora. Możesz dodawać i edytować pozycje.',privateBrowse:'Pokaż prywatne gry →',demo:'DEMO',loading:'Ładowanie…',saved:'Zapisano pozycję.',deleted:'Usunięto pozycję.',deleteConfirm:'Czy na pewno usunąć tę pozycję i jej pliki?',editItem:'Edytuj pozycję',requiredFile:'Wybierz plik.',badFile:'Wybierz plik o właściwym rozszerzeniu.',badSize:'Plik przekracza 50 MB.',badCover:'Okładka powinna być JPG/JFIF, PNG lub WebP i mieć maks. 5 MB.',loadError:'Nie udało się połączyć z katalogiem online. Spróbuj ponownie później.',operationError:'Nie udało się wykonać operacji.',htmlSupported:'HTML • Przeglądarka',apkSupported:'APK • Android',projectSupported:'Projekt • Plik',downloadStart:'Pobieranie pliku…',close:'Zamknij',demoOnly:'Podgląd demonstracyjny',noAuth:'Brak uprawnień.'},
en:{manageAccess:'Manage access',accessInfo:'Accounts appear after their first Google sign-in. Choose an access level and save your changes.',accessRefresh:'Refresh',accessRole:'Access level',accessAdmin:'Administrator',accessMember:'Family member',accessNone:'No access',accessSelf:'This is your account. You cannot change your own access.',accessLast:'Last sign-in',accessEmpty:'No registered accounts yet.',accessSaved:'Access updated.',accessError:'Could not load or update access. Refresh and try again.',accessDenied:'You no longer have administrator access.',accessConfirm:'Change access level for',accessAdminConfirm:'Administrators can manage games and other accounts’ access.',accessRevokeConfirm:'This account will lose access to private games. Its Google account will not be deleted.',skip:'Skip to library',home:'Home',library:'Library',family:'Family zone',login:'Sign in',logout:'Sign out',studio:'INDEPENDENT FAMILY STUDIO',heroTitle:'<span class="hero-line">Ideas.<span class="glitch-copy" data-text="Ideas." aria-hidden="true"></span></span><span class="hero-line hero-accent">Games.<span class="glitch-copy" data-text="Games." aria-hidden="true"></span></span><span class="hero-line">Adventures.<span class="glitch-copy" data-text="Adventures." aria-hidden="true"></span></span>',heroText:'We create games and projects together, from the first line of code to the final level. Discover our digital world.',explore:'Explore games ↗',familyLink:'Family zone →',browser:'Browser games',projects:'Projects',project:'Project',available:'Available items',htmlGames:'HTML games',ourLibrary:'OUR LIBRARY',libraryTitle:'Games & projects',libraryDesc:'Choose your platform and start an adventure.',addItem:'Add item',all:'All',private:'Private',public:'Public',familyBadge:'PRIVATE ZONE',familyTitle:'Just for us.',familyText:'Private games, early builds and family experiments. Access is limited to approved accounts.',familyEnter:'Enter family zone →',footer:'Made with passion, together by Jakub, Kacper and Tomasz Chwalczuk :)',authTitle:'Sign in',fullscreen:'Full screen',titlePl:'Title (PL)',titleEn:'Title (EN)',descPl:'Description (PL)',descEn:'Description (EN)',author:'Author (optional)',type:'Type',visibility:'Visibility',cover:'Cover (optional)',file:'File (up to 50 MB)',fileHint:'HTML must be self-contained with embedded code and assets.',apkHint:'Choose an Android APK package (up to 50 MB). We check its contents and add .apk if missing.',projectHint:'Choose a supported project file (ZIP, PDF, TXT, HTML, image or MP4).',badApk:'The selected file does not look like a valid Android APK package. Please choose a built installer.',emptyFile:'The selected file is empty.',selectedFile:'Selected file:',save:'Save',delete:'Delete item',search:'Search the library…',play:'Play ↗',download:'Download ↓',edit:'Edit',noResults:'No results',emptyHint:'Change the filter or return to the full library.',privateEmpty:'No private items',privateEmptyHint:'Family games and projects will appear here.',pleaseLogin:'Sign in to the family zone',privateHint:'Private items are visible only to approved accounts.',authPending:'Family sign-in is being configured. The public library works independently.',backendOff:'The private zone is not connected to the sign-in service yet. The public library works independently.',signinInfo:'Sign in with Google or another enabled provider. Access is granted by the family administrator.',pending:'Your account has not been approved yet. Ask an administrator to grant access.',welcome:'You have access to the family zone.',adminWelcome:'You have administrator access. You can add and edit items.',privateBrowse:'Show private games →',demo:'DEMO',loading:'Loading…',saved:'Item saved.',deleted:'Item deleted.',deleteConfirm:'Permanently delete this item and its files?',editItem:'Edit item',requiredFile:'Choose a file.',badFile:'Choose a file with the correct extension.',badSize:'File exceeds 50 MB.',badCover:'Choose a JPG/JFIF, PNG or WebP cover no larger than 5 MB.',loadError:'Unable to connect to the online library. Try again later.',operationError:'This operation could not be completed.',htmlSupported:'HTML • Browser',apkSupported:'APK • Android',projectSupported:'Project • File',downloadStart:'Downloading file…',close:'Close',demoOnly:'Demo preview',noAuth:'Access denied.'}};
let locale='pl';try{locale=localStorage.getItem('jkt-language')==='en'?'en':'pl';}catch{}
Object.assign(lang.pl,{replaceFile:'Nowa wersja pliku (opcjonalnie, do 50 MB)',currentFile:'Aktualny plik:',keepFile:'Jeśli nie wybierzesz nowego pliku, obecna wersja pozostanie bez zmian.',replaceSelected:'Nowa wersja:',savedVersion:'Nowa wersja została zapisana.',builtinNotice:'Pierwotna wersja tej gry jest publicznie dostępna w repozytorium. Zapis przeniesie pozycję do panelu; widoczność prywatna obejmie tylko plik zapisany w Supabase.',builtinDelete:'Usunąć grę z katalogu? Pierwotny plik pozostanie publiczny w repozytorium.',editConflict:'Pozycja została zmieniona w innej sesji. Odśwież katalog i spróbuj ponownie.'});
Object.assign(lang.en,{replaceFile:'New file version (optional, up to 50 MB)',currentFile:'Current file:',keepFile:'If no new file is selected, the current version will be kept.',replaceSelected:'New version:',savedVersion:'New version saved.',builtinNotice:'The original game is publicly available in the repository. Saving moves the entry into the admin catalog; private visibility applies only to the file stored in Supabase.',builtinDelete:'Remove this game from the catalog? Its original file will remain public in the repository.',editConflict:'This entry was changed in another session. Refresh the catalog and try again.'});
Object.assign(lang.pl,{exportCurrent:'Eksportuj aktualną wersję ↓',exportWorking:'Eksportowanie gry…',exportReady:'Przygotowano aktualną wersję gry do pobrania.',exportError:'Nie udało się wyeksportować gry. Odśwież katalog i spróbuj ponownie.',exportZipHint:'Pobierz kompletną wersję gry w ZIP. Aktualizację plików wykonuje się w repozytorium.'});
Object.assign(lang.en,{exportCurrent:'Export current version ↓',exportWorking:'Exporting game…',exportReady:'Current game version prepared for download.',exportError:'Could not export the game. Refresh the catalog and try again.',exportZipHint:'Download the complete game as ZIP. Game files are updated in the repository.'});
const t=k=>lang[locale][k]??k;
// Public homepage score carousel uses the same signed-in access rules as game rankings.
Object.assign(lang.pl,{leaderboardTitle:'Tablica wyników',leaderboardTop:'TOP 3',leaderboardLogin:'Zaloguj się, aby zobaczyć najlepszych graczy.',leaderboardEmpty:'Nie zapisano jeszcze żadnych wyników.',leaderboardError:'Nie udało się pobrać wyników. Spróbuj ponownie.',leaderboardNoScore:'Brak wyniku',leaderboardPoints:'pkt',leaderboardPrev:'Poprzednia gra',leaderboardNext:'Następna gra',leaderboardPause:'Wstrzymaj slajdy',leaderboardResume:'Wznów slajdy',leaderboardYou:'Ty',leaderboardRetry:'Odśwież'});
Object.assign(lang.en,{leaderboardTitle:'Leaderboard',leaderboardTop:'TOP 3',leaderboardLogin:'Sign in to see the best players.',leaderboardEmpty:'No scores have been recorded yet.',leaderboardError:'Could not load scores. Please try again.',leaderboardNoScore:'No score yet',leaderboardPoints:'pts',leaderboardPrev:'Previous game',leaderboardNext:'Next game',leaderboardPause:'Pause slides',leaderboardResume:'Resume slides',leaderboardYou:'You',leaderboardRetry:'Refresh'});
let leaderboardRows=[],leaderboardOwner=null,leaderboardStatus='idle',leaderboardGame=null,leaderboardSeq=0,leaderboardTimer=null,leaderboardAnimating=null;
let leaderboardAuto=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function leaderboardGames(){
 if(!user||leaderboardOwner!==user.id||!catalogReady||leaderboardStatus!=='ready')return [];
 const byGame=new Map();
 for(const r of leaderboardRows){
  const pos=Number(r.place),score=Number(r.score);
  if(!Number.isInteger(pos)||pos<1||pos>3||!Number.isSafeInteger(score)||score<0)continue;
  if(!byGame.has(r.game_id))byGame.set(r.game_id,new Map());
  byGame.get(r.game_id).set(pos,{...r,score});
 }
 return items().filter(x=>x.remote&&x.kind==='html'&&(byGame.has(x.id)||x.id===SLIME_GAME_ID||x.id===SPLAT_ID||x.id===BISTRO_ID)).map(x=>({game:x,places:byGame.get(x.id)||new Map()}));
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
  if(r)score.append(element('small','',' '+communityUnit(entry.game.id)));
  card.append(element('span','leaderboard-medal',String(pos)),label,score);
  card.setAttribute('aria-label',pos+'. '+label.textContent+', '+scoreText+(r?' '+communityUnit(entry.game.id):''));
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
  const chefRank=await db.rpc('jkt_bistro_match_ranking',{p_limit:3});if(seq!==leaderboardSeq||user?.id!==owner||!catalogReady)return;leaderboardRows=[...(Array.isArray(data)?data:[]),...(!chefRank.error&&Array.isArray(chefRank.data)?chefRank.data.map(r=>({...r,game_id:BISTRO_ID})):[])];leaderboardStatus='ready';renderLeaderboard();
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
const BISTRO_ID='e02a5818-cab3-4d22-9d37-5b3e310d3f59';
const NIGHT_WATCH_ID='dc92e601-56bc-439b-8086-b4acfd76b3eb';
const DARK_HUNTER_ID='8edc61e7-9e3f-4e8d-92fa-d0b87c8efb72';
const SPLAT_ID='66a8f4cb-a680-4671-a33c-3af81a5c9b76';
const items=()=>{
  const existing=new Set(remote.map(x=>x.id));
  const live=remote.filter(x=>x.id!==SPLAT_ID&&x.id!==BISTRO_ID&&x.id!==NIGHT_WATCH_ID&&x.id!==DARK_HUNTER_ID&&(x.visibility==='public'||member())).map(x=>{
    const legacy=builtinById.get(x.id);
    return {...x,remote:true,art:legacy?.art,demo:legacy?.demo};
  });
  const fallback=(!backendReady||catalogReady)?publicItems.filter(x=>!retiredBuiltins.has(x.id)&&!existing.has(x.id)):[];
  const stored=remote.find(x=>x.id===SPLAT_ID);const splat=[{id:SPLAT_ID,title_pl:'GUM SPLAT! — Paintball Arena',title_en:'GUM SPLAT! — Paintball Arena',description_pl:'Zabawna strzelanka FPS 3D: walcz z botami, graj drużynowo i zdobywaj flagi. Kupuj bronie, skiny, czapki i moce. Pokoje online dla zalogowanych członków.',description_en:'Funny 3D paintball FPS: battle bots, play teams and capture flags. Unlock weapons, skins, hats and powers. Online rooms for signed-in members.',author:'JKT Games',created_at:'2026-12-21T19:00:00Z',...stored,kind:'html',visibility:'public',splat:true,art:'splat',path:'games/gum-splat/index.html',remote:!!stored}];const managed=remote.find(x=>x.id===BISTRO_ID);const bistro={id:BISTRO_ID,title_pl:'Bistro Bon Appétit!',title_en:'Bistro Bon Appétit!',description_pl:'Kolorowe match-3! Układaj potrawy w trójki, realizuj zamówienia z Bruno, rozwijaj kuchnię i rywalizuj w rankingu.',description_en:'Colorful match-3! Match delicious dishes, serve orders with Chef Bruno, upgrade your kitchen and climb the leaderboard.',author:'JKT Games',created_at:'2026-12-23T16:30:00Z',...managed,kind:'html',visibility:'public',bistro:true,art:'bistro',path:'games/bistro/index.html',cover:'games/bistro/chef.webp',remote:!!managed};const managedDark=remote.find(x=>x.id===DARK_HUNTER_ID);const darkHunter={id:DARK_HUNTER_ID,title_pl:'Łowca Ciemności',title_en:'Darkness Hunter',description_pl:'Przygodowa gra akcji RPG. Wyrusz szlakiem 200 plansz, pokonuj bossów, zdobywaj niezwykłe przedmioty, rozwijaj postać, ulepszaj i zaklinaj ekwipunek. Mody i zapis postępów.',description_en:'Fantasy action RPG. Journey through 200 stages, defeat bosses, collect rare loot, level up and enchant your equipment. Mods and saved progress.',author:'JKT Games',created_at:'2026-12-24T18:00:00Z',...managedDark,kind:'html',visibility:'public',darkHunter:true,art:'dark-hunter',path:'games/lowca-ciemnosci/index.html?v=11',cover:'games/lowca-ciemnosci/cover.webp',remote:!!managedDark};
  const managedNight=remote.find(x=>x.id===NIGHT_WATCH_ID);
  const nightWatch={id:NIGHT_WATCH_ID,title_pl:'Nocna Warta',title_en:'Night Watch',
    description_pl:'Przetrwaj sześć fal zombie na starej farmie i pokonaj Olbrzyma. Zbieraj kryształy, rozwijaj broń i unikaj szarży. Steruj palcem lub klawiszami WASD.',
    description_en:'Survive six waves of zombies on an old farm and defeat the Giant. Collect crystals and upgrade your weapons. Touch or WASD controls. Game in Polish.',
    author:'JKT Games',created_at:'2027-01-01T14:00:00Z',...managedNight,kind:'html',visibility:'public',nightWatch:true,
    path:'games/nocna-warta/index.html',cover:'games/nocna-warta/cover.webp',remote:!!managedNight};
  return [...live,...fallback,...splat,bistro,darkHunter,nightWatch].sort((a,b)=>{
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
Object.assign(lang.pl,{"seoLabel":"POZNAJ NASZE GRY","seoTitle":"Darmowe gry w przeglądarce od JKT Games","seoIntro":"JKT Games to polskie, rodzinne studio niezależne. Tworzymy własne gry logiczne, przygodowe i zręcznościowe. Poniżej poznasz wybrane publiczne gry, do których możesz przejść bez instalacji.","seoName0":"Bistro Bon Appétit!","seoGenre0":"Gra logiczna match-3","seoDesc0":"Układaj potrawy w trójki, pomagaj szefowi Bruno w realizacji zamówień i rozwijaj własną kuchnię. Zagraj w przeglądarce.","seoName1":"GUM SPLAT!","seoGenre1":"Gra paintballowa 3D","seoDesc1":"Kolorowa arena paintballowa z botami, rozgrywką drużynową i trybem zdobywania flag. Odkrywaj skórki, czapki i moce w GUM SPLAT!.","seoName2":"Łowca Ciemności","seoGenre2":"Przygodowa gra akcji RPG","seoDesc2":"Wyrusz na wyprawę przez 200 plansz, pokonuj bossów, zbieraj ekwipunek i rozwijaj bohatera w grze RPG Łowca Ciemności."});
Object.assign(lang.en,{"seoLabel":"DISCOVER OUR GAMES","seoTitle":"Free browser games by JKT Games","seoIntro":"JKT Games is an independent family game studio from Poland. We create our own puzzle, adventure and arcade games. Discover selected public games that you can play without installation.","seoName0":"Bistro Bon Appétit!","seoGenre0":"Match-3 puzzle game","seoDesc0":"Match dishes in groups of three, help Chef Bruno complete orders and upgrade your kitchen. Play in your browser.","seoName1":"GUM SPLAT!","seoGenre1":"3D paintball game","seoDesc1":"A colorful 3D paintball arena with bots, team play and capture the flag. Discover skins, hats and powers in GUM SPLAT!.","seoName2":"Darkness Hunter","seoGenre2":"Action RPG adventure","seoDesc2":"Journey through 200 stages, defeat bosses, collect equipment and develop your hero in the Darkness Hunter action RPG."});
Object.assign(lang.pl,{"seoName3":"Leśna Chata: Obrona Nocy","seoGenre3":"Obrona wieży i łączenie jednostek","seoDesc3":"Broń chaty przed nocnymi falami potworów. Łącz obrońców, odblokowuj pola i zatrzymaj wrogów zaklęciem mrozu.","seoName4":"Stalowa Twierdza","seoGenre4":"Czołgi dla jednego lub dwóch graczy","seoDesc4":"Broń bazy czołgiem w widoku z góry. Graj solo lub we dwójkę, zdobywaj doświadczenie i odpieraj ataki przy pomocy min i nalotów.","seoName5":"Głębia Oceanu","seoGenre5":"Gra zręcznościowa o rybach","seoDesc5":"Zacznij jako mała rybka. Zjadaj mniejsze ryby, unikaj większych drapieżników i rośnij, aż przejmiesz kontrolę nad oceanem.","seoName6":"Imperium glutków","seoGenre6":"Strategia z łączeniem glutków","seoDesc6":"Łącz glutki, rozwijaj drużynę i walcz z zombie. Zdobywaj monety w bitwach i wybieraj zaklęcia dla swoich wojowników.","seoName7":"Neon Pulse","seoGenre7":"Gra na refleks · demo","seoDesc7":"Steruj neonowym statkiem, zbieraj turkusowe kryształy i omijaj różowe przeszkody w krótkiej grze zręcznościowej.","seoName8":"Trener Szachowy","seoGenre8":"Nauka szachów na Androidzie","seoDesc8":"Ćwicz szachy z przeciwnikami o różnej sile gry. Ustaw poziom Elo i sprawdzaj ocenę każdego ruchu w aplikacji na Androida.","seoTitle":"Gry przeglądarkowe i aplikacje JKT Games","seoIntro":"Tworzymy gry rodzinnie w Polsce. Graj w przeglądarce lub pobierz Trenera Szachowego na Androida."});
Object.assign(lang.en,{"seoName3":"Forest Cabin: Defense of the Night","seoGenre3":"Merge tower defense","seoDesc3":"Defend a cabin against waves of monsters. Merge defenders, open up space and cast a freeze spell to stop enemies on the path.","seoName4":"Steel Fortress","seoGenre4":"Tank defense for one or two players","seoDesc4":"Protect your base in a top-down tank game. Play solo or team up, earn experience and use mines and air strikes to repel attackers.","seoName5":"Ocean Depths","seoGenre5":"Fish survival arcade game","seoDesc5":"Start as a tiny fish in a sea of predators. Eat smaller fish, dodge larger ones and grow until you can hunt the creatures that once chased you.","seoName6":"Imperium of Slime","seoGenre6":"Slime merging strategy game","seoDesc6":"Merge slimes, build a squad and fight zombies. Win coins in battle and choose spells for individual members of your team.","seoName7":"Neon Pulse","seoGenre7":"Reflex arcade demo","seoDesc7":"Steer a neon ship through falling obstacles. Collect turquoise crystals and dodge pink hazards in this quick browser arcade demo.","seoName8":"Chess Coach","seoGenre8":"Chess training for Android","seoDesc8":"Practice chess against opponents of different strengths. Adjust the Elo setting and review each move in this Android training app.","seoTitle":"Browser games and apps by JKT Games","seoIntro":"We are a family studio in Poland. Play in your browser or download Chess Coach for Android."});
let pendingGameAnchor=location.hash.slice(1);
function revealCatalogGame(){
 const card=document.getElementById(pendingGameAnchor);
 if(!card?.classList.contains('game-card'))return;
 pendingGameAnchor='';
 card.scrollIntoView({block:'center'});
 card.focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>{pendingGameAnchor=location.hash.slice(1);revealCatalogGame()});
function setLanguage(l){locale=l;try{localStorage.setItem('jkt-language',l);}catch{}document.documentElement.lang=l;document.title=l==='pl'?"JKT Games – darmowe gry przeglądarkowe i projekty":'JKT Games – Free browser games & projects';document.querySelectorAll('[data-seo-pl]').forEach(x=>x.href=l==='pl'?x.dataset.seoPl:x.dataset.seoEn);document.querySelectorAll('[data-i18n]').forEach(x=>x.textContent=t(x.dataset.i18n));document.querySelectorAll('[data-i18n-html]').forEach(x=>x.innerHTML=t(x.dataset.i18nHtml));document.querySelectorAll('[data-close]').forEach(x=>x.setAttribute('aria-label',t('close')));for(const l of ['pl','en']){$(l).classList.toggle('selected',l===locale);$(l).setAttribute('aria-pressed',String(l===locale));}$('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));syncUploadType();updateUI();render();renderLeaderboard();if($('accessDialog').open)renderAccessList();if($('chatDialog').open){communityRooms();$('chatInput').placeholder=t('communityPlaceholder');}}
function updateUI(){const authText=$('authButton').querySelector('[data-i18n]');authText.textContent=t(user?'logout':'login');authText.dataset.i18n=user?'logout':'login';$('adminButton').hidden=!admin();$('manageAccessButton').hidden=!admin();if(!admin())clearAccessPanel();$('exportItem').hidden=!admin()||!editing;$('familyButton').textContent=t(member()?'privateBrowse':'familyEnter');$('familyStatus').textContent=member()?t(admin()?'adminWelcome':'welcome'):user?t('pending'):(!signInReady?t(backendReady?'authPending':'backendOff'):'');$('catalogStatus').textContent=loadFailed?t('loadError'):'';$('catalogStatus').hidden=!loadFailed;$('authMessage').textContent=t(signInReady?'signinInfo':backendReady?'authPending':'backendOff');$('googleLogin').hidden=!signInReady||!(config.authProviders||[]).includes('google');$('githubLogin').hidden=!signInReady||!(config.authProviders||[]).includes('github');}
function setFilter(f){filter=f;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x.dataset.filter===f);x.setAttribute('aria-pressed',String(x.dataset.filter===f));});render();}
let covers=[];function revokeCovers(){for(const url of covers)URL.revokeObjectURL(url);covers=[];}
function render(){const version=++renderVersion;revokeCovers();const all=[...items()],q=$('search').value.toLocaleLowerCase(locale).trim();if(member())all.unshift({kind:"project",visibility:"private",title_pl:"JKT Sell",description_pl:"Prywatny magazyn, zdjęcia i szkice ogłoszeń.",description_en:"Private inventory, photos and listing drafts.",sellApp:true});const shown=all.filter(x=>(filter==='all'||(filter==='private'?x.visibility==='private':x.kind===filter))&&(!q||[title(x),description(x),x.author,x.kind].filter(Boolean).join(' ').toLocaleLowerCase(locale).includes(q)));for(const [id,count] of [['statAll',all.length],['statHtml',all.filter(x=>x.kind==='html').length],['statApk',all.filter(x=>x.kind==='apk').length],['statProjects',all.filter(x=>x.kind==='project').length]])$(id).textContent=String(count).padStart(2,'0');$('cards').replaceChildren();if(!shown.length){const empty=element('div','empty');const key=filter==='private'&&!member()?'pleaseLogin':filter==='private'?'privateEmpty':'noResults';empty.append(element('strong','',t(key)),element('p','',t(key==='pleaseLogin'?'privateHint':key==='privateEmpty'?'privateEmptyHint':'emptyHint')));if(key==='pleaseLogin')empty.append(button(t('login'),'button primary small',()=>openAuth()));else if(filter!=='private')empty.append(button(t('all'),'button outline small',()=>{$('search').value='';setFilter('all');}));$('cards').append(empty);return;}for(const x of shown){const card=element('article','game-card');card.id='game-'+x.id;card.tabIndex=-1;const visual=element('div','card-visual');visual.dataset.kind=x.kind;visual.dataset.art=x.art||'';const symbol=element('div','art-symbol',x.art==='splat'?'💥':x.art==='forest'?'🌲':x.kind==='html'?'◈':x.kind==='apk'?'APK':'{ }');symbol.append(element('small','',x.art==='splat'?'GUM SPLAT!':x.art==='forest'?(locale==='pl'?'LEŚNA CHATA':'FOREST CABIN'):x.demo?'NEON PULSE':x.kind.toUpperCase()));visual.append(symbol);const badges=element('div','badges');badges.append(element('span','badge',x.demo?t('demo'):x.kind.toUpperCase()),element('span',`badge ${x.visibility}`,t(x.visibility)));visual.append(badges);if(x.remote&&x.cover_path&&db){db.storage.from(bucket).download(x.cover_path).then(({data,error})=>{if(error||version!==renderVersion||!data)return;const url=URL.createObjectURL(data);covers.push(url);const img=element('img','cover-image');img.src=url;img.alt='';visual.prepend(img);symbol.hidden=true;}).catch(()=>{});}else if(x.cover){const img=element('img','cover-image');img.src=x.cover;img.alt='';visual.prepend(img);symbol.hidden=true;}
const body=element('div','card-body');body.append(element('h3','card-title',title(x)),element('p','card-description',description(x)),element('div','card-meta',`${t(x.kind==='html'?'htmlSupported':x.kind==='apk'?'apkSupported':'projectSupported')}${x.author?'  ·  '+x.author:''}`));const actions=element('div','card-actions');if(x.sellApp){symbol.textContent='SELL';actions.append(button(locale==='pl'?'Otwórz':'Open','button primary small',()=>location.assign('/sell.html')))}else actions.append(button(t(x.kind==='html'?'play':'download'),'button primary small',()=>x.kind==='html'?play(x):download(x)));if(!x.sellApp&&admin())actions.append(button(t('edit'),'button outline small edit-button',()=>openAdmin(x)));body.append(actions);if(!x.sellApp&&communityEligible(x))body.append(communityCard(x));card.append(visual,body);$('cards').append(card);}if(pendingGameAnchor.startsWith('game-'))requestAnimationFrame(revealCatalogGame);}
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
let refreshSeq=0;async function refresh(){const seq=++refreshSeq;try{const {data:sessionData,error:sessionError}=await db.auth.getSession();if(sessionError)throw sessionError;const currentUser=sessionData.session?.user||null;let currentRole=null;if(currentUser){const {data,error}=await db.from('jkt_members').select('role').eq('user_id',currentUser.id).maybeSingle();if(error)throw error;currentRole=data?.role||null;}if(seq!==refreshSeq)return;const catalog=await loadCatalog();if(seq!==refreshSeq)return;user=currentUser;role=currentRole;remote=catalog.rows;retiredBuiltins=catalog.markers;catalogReady=true;loadFailed=false;}catch(e){if(seq!==refreshSeq)return;console.error('Catalog:',e.message);loadFailed=true;catalogReady=false;remote=[];role=null;}updateUI();render();void loadLeaderboard();void communityLoad();}
async function initBackend(){if(!backendReady)return;try{await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1';s.onload=resolve;s.onerror=()=>reject(new Error('Supabase SDK unavailable'));document.head.append(s);});if(!window.supabase?.createClient)throw Error('SDK unavailable');db=window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'jkt-auth-v1'}});db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){++refreshSeq;user=null;role=null;remote=remote.filter(x=>x.visibility==='public');if($('chatDialog').open)$('chatDialog').close();communityOwner=null;++communitySeq;communityApplyLikes([]);if($('playerDialog').open)$('playerDialog').close();if($('adminDialog').open)$('adminDialog').close();editing=null;resetLeaderboard();updateUI();render();}setTimeout(refresh,0);});await refresh();}catch(e){loadFailed=true;updateUI();render();renderLeaderboard();console.error(e.message);}}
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
// Reviewed, catalog-bound slime build. Keep the Storage original intact and
// only substitute it if its hash matches the version actually reviewed.
const SLIME_GAME_ID='efde5e90-2b3c-4da7-a664-d69347b29fd5';
const SLIME_ORIGINAL_SHA256='a2ec5033aebc8767ef901f8229859807b487b7364f219e569dd0dad107494d78';
const SLIME_PREVIOUS_SHA256='21dfb69bc853c77dbfced1cd710aded74c5e2d9df10a86530b88e5f4fdf22136';
const SLIME_BUY2_SHA256='8170543442b307b02199f6c9f65ea657cdebcf7bf66347909e99c2aec067029b';
const SLIME_COMMUNITY_SHA256='b8bfa4994012439d7a3da6a72bd0f8d6f28d90f988cc0f2d2831a81201cc165d';
const SLIME_JELLY_SHA256='130e117096845f7d9dfa56f1f8b9d3279a6696ae098528da791fd8c2145fe1b9';
const SLIME_ECONOMY_SHA256='40ebaddf38f22a19118deb6477a863bc057e64b7c577bb23960a7c0e9dae4484';
const SLIME_BUILD_SHA256='45bf12e212253c74fb1c8a07e82fd9539e69dd1734ef4b09dcf8e646e7131954';
const SLIME_BUILD_PATH='games/imperium-glutkow.html?v=20261223-economy-spells2';
async function slimeHash(html){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(html));
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
}
async function slimeBuild(html){
 const hash=await slimeHash(html);
 if(hash===SLIME_BUILD_SHA256)return html;
 if(hash!==SLIME_ORIGINAL_SHA256&&hash!==SLIME_PREVIOUS_SHA256&&hash!==SLIME_BUY2_SHA256&&hash!==SLIME_COMMUNITY_SHA256&&hash!==SLIME_JELLY_SHA256&&hash!==SLIME_ECONOMY_SHA256)return null;
 const response=await fetch(SLIME_BUILD_PATH);
 if(!response.ok)throw Error('Slime build unavailable');
 const next=await response.text();
 if(await slimeHash(next)!==SLIME_BUILD_SHA256)throw Error('Slime build integrity mismatch');
 return next;
}
function slimeValid(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.sl)&&s.sl.length===24
  &&Number.isFinite(s.c)&&s.c>=0&&Number.isFinite(s.s)&&s.s>=0
  &&s.up&&typeof s.up==='object'&&!Array.isArray(s.up)&&Array.isArray(s.disc)
  &&Number.isFinite(s.t)&&s.t>0&&JSON.stringify(s).length<=450000;
}
function slimeLocalKey(userId){return 'jkt-slime-save-v1:'+SLIME_GAME_ID+':'+(userId||'guest')}
function slimeReadLocal(userId){try{
 const record=JSON.parse(localStorage.getItem(slimeLocalKey(userId))||'null');
 return slimeValid(record?.state)?record:null;
 }catch{return null}}
function slimeWriteLocal(userId,state,pending){
 try{localStorage.setItem(slimeLocalKey(userId),JSON.stringify({state,pending}));return true}catch{return false}
}
function slimeMobileView(html){
 // Applied only to the verified build, before injecting player data.
 return html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]+>/,'')
  .replace('<div id="grain"></div>','')
  .replace('for(let i=0;i<70;i++){const x=r()*1600','for(let i=0;i<12;i++){const x=r()*1600')
  .replace('setTimeout(()=>it.classList.add("ready"),6300)','setTimeout(()=>it.classList.add("ready"),1200)')
  .replace('</head>',`<style>
#intro,#intro *,.cl,.sm,.spin,.belt,.fl,.slot:not(.sel) svg,.eyes,.make,#rot span,.cd:not(.tg) svg{animation:none!important}
#intro{transition:none}
#intro:not(.ready)>:not(.ilg),#intro .tw{display:none}
#iz{transform:translate(-50%,-50%);filter:none}
.slot svg,.bk svg{filter:none}
.jelly-jewel{isolation:auto}
body:has(#intro:not(.out)) #stage{visibility:hidden}
@media(orientation:portrait){#stage{visibility:hidden}#rot{z-index:110}}
</style></head>`);
}
async function slimeBootstrap(html,x){
 if($('playerDialog').classList.contains("slime-mobile"))html=slimeMobileView(html);
 const {data,error}=await db.auth.getSession();if(error)throw error;
 const userId=data.session?.user?.id||null,local=slimeReadLocal(userId);
 let state=local?.state||null;
 if(userId){
  const {data:slot,error:readError}=await db.from('jkt_slime_saves').select('state,updated_at').eq('game_id',x.id).eq('user_id',userId).maybeSingle();
  if(readError)throw readError;
  if(slot&&!slimeValid(slot.state))throw Error('Invalid cloud slime save');
  if(slot&&(!local?.pending||slot.state.t>=local.state.t))state=slot.state;
 }
 const boot=JSON.stringify({state,account:!!userId}).replace(/</g,'\\u003c');
 return {html:html.replace('<script>',()=>'<script>window.__JKT_SLIME_BOOT__='+boot+';</script><script>'),
  bridge:{gameId:x.id,key:crypto.randomUUID(),userId,slimeBuild:true,ready:false,pending:0,net:null,tail:Promise.resolve()}};
}
async function slimeCheckpoint(b,state){
 if(!slimeValid(state))throw Error('Invalid slime save');
 const {data,error}=await db.auth.getSession();if(error)throw error;
 if((data.session?.user?.id||null)!==b.userId)throw Error('Session changed');
 const localOk=slimeWriteLocal(b.userId,state,!!b.userId);
 if(!b.userId){if(!localOk)throw Error('Local storage unavailable');return {cloud:false}}
 try{
  const {error:writeError}=await db.from('jkt_slime_saves').upsert({game_id:b.gameId,user_id:b.userId,state,updated_at:new Date().toISOString()},{onConflict:'game_id,user_id'}).abortSignal(AbortSignal.timeout(12000));
  if(writeError)throw writeError;
  slimeWriteLocal(b.userId,state,false);return {cloud:true};
 }catch(err){
  if(!localOk)throw err;
  console.warn('Slime cloud save pending:',err?.message);
  return {cloud:false,offline:true};
 }
}
function slimeCloseReset(b){
 clearTimeout(b.closeTimer);b.closeToken=null;
 $('playerStatus').textContent='';
}
async function handleSlimeMessage(b,m,respond){
 if(m.action==='context'){b.ready=true;respond(true,{available:true});return}
 if(m.action!=='checkpoint')return;
 const state=m.payload?.state,token=m.payload?.closing;
 if(!slimeValid(state)){respond(false,null,'Nieprawidłowy zapis');return}
 if(b.pending>=5&&!token){respond(false,null,'Zbyt wiele operacji');return}
 b.pending++;
 const work=b.tail.then(()=>slimeCheckpoint(b,state));b.tail=work.catch(()=>{});
 try{
  const result=await work;respond(true,result);
  if(tankBridge===b&&$('playerDialog').open&&token&&b.closeToken===token){
   slimeCloseReset(b);$('playerDialog').close();
   if(result.offline)toast('Postęp zapisany lokalnie. Brak połączenia z chmurą.');
   else toast(result.cloud?'Postęp zapisany na koncie.':'Postęp zapisany w tej przeglądarce.');
  }
 }catch(err){
  console.warn('Slime save:',err?.message);respond(false,null,'Nie udało się zapisać gry.');
  if(tankBridge===b&&token&&b.closeToken===token){slimeCloseReset(b);tankNetEvent(b,'slime-close-cancel');$('playerStatus').textContent='Nie udało się zapisać. Spróbuj ponownie lub wyeksportuj zapis w Profilu.';}
 }finally{b.pending--}
}
function requestPlayerClose(){
 const b=tankBridge,d=$('playerDialog');
 if(!b?.slimeBuild||!b.ready){d.close();return}
 if(b.closeToken)return;
 const token=b.closeToken=crypto.randomUUID();
 $('playerStatus').textContent='Zapisywanie postępu…';
 tankNetEvent(b,'slime-close',{token});
 b.closeTimer=setTimeout(()=>{if(tankBridge!==b||b.closeToken!==token)return;slimeCloseReset(b);tankNetEvent(b,'slime-close-cancel');$('playerStatus').textContent='Brak potwierdzenia zapisu. Spróbuj ponownie.'},20000);
}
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


/* Stalowa Twierdza Cinematic: reviewed visual-only overlay on the exact realism build.
   Keep the storage object, game id, save format and authenticated bridge unchanged. */
const TANK_CINEMATIC_SHA256='faa6ed41954e1edefa9695b48d914c18e07fdb2c67c700315381fc1745701ef1';
const TANK_CINEMATIC_PATCH=[["</style>","/* Steel Fortress: cinematic renderer */\n:root{--bg:#0b0e11;--panel:#171d20;--line:#364248;--green:#99e5d7;--gold:#ffbf62;--sub:#9daaa9}\nbody{background:radial-gradient(ellipse at 18% 0%,#4c4031 0%,#171e20 34%,#080d11 81%);color:#e9efed}\n.app{max-width:1760px;padding:18px 22px 14px}\n.top{border-bottom:1px solid #52605b55;padding-bottom:14px}\n.brand-mark{background:linear-gradient(150deg,#776548,#303d3b 48%,#182126);border-color:#b3a17c}\n.brand small{color:#e5bc7b}.brand h1{letter-spacing:1.6px}\nbutton{background:linear-gradient(145deg,#2c3638,#171f25);border-color:#4b5a5d;border-radius:4px}\nbutton:hover:not(:disabled){background:linear-gradient(145deg,#435251,#202d30);border-color:#d6b378}\n.top-actions #qualityBtn{border-color:#977a54;color:#ffdca5}\n.hud{background:#46514e;border-color:#53615b;border-radius:5px 5px 0 0}\n.hud>div{background:linear-gradient(125deg,#2b3433,#151c20);border-top:2px solid #a68e60;padding:12px 16px}\n.hud .value{color:#fff3dc}.hud .label{color:#afbbb5}.hud .value em{color:#93b5ac}\n.bar{background:#070c0e;border-color:#485b56;border-radius:2px}.bar>i{background:linear-gradient(90deg,#527d74,#b6e7c7)}\n.arena{border-color:#64695b;border-radius:0 0 5px 5px;background:#1a2221;box-shadow:0 20px 60px #000b}\n.arena:after{border:1px solid #e5dfae1c;box-shadow:inset 0 0 32px #0004}\n.panel{background:linear-gradient(135deg,#242d2e,#10191d 88%);border-color:#48544f;border-radius:5px}\n.panel-title{color:#e4d7b6;border-color:#4b554b;font-size:11px;letter-spacing:1.5px}\n.player+.player{border-color:#46524e}.level{background:#342e22;color:#ffdc9c;border-color:#79694a}\n.ability{background:#131c20;border-color:#3e4b47;border-radius:4px}.ability.ready{border-color:#c3a76a;background:linear-gradient(90deg,#2c3228,#19252a)}.ability .symbol{border-color:#6b6b52;color:#e3c88a;background:#323d36}\n.overlay{background:radial-gradient(ellipse at 50% 40%,#10181e33,#071016bb 88%);backdrop-filter:blur(1px)}\n.dialog{background:linear-gradient(145deg,#242d2deb,#0b141dee);border:1px solid #978361;border-top:3px solid #e4b574;border-radius:6px;box-shadow:0 24px 70px #000b;padding:clamp(16px,3vw,32px)}\n.dialog .eyebrow{color:#ffcb86}.dialog h2{color:#fff2da;text-shadow:0 4px 22px #0008;letter-spacing:-.7px}.dialog p{color:#c4d2cc}\n.options button{background:linear-gradient(140deg,#505041,#252f31);border-color:#827b5d;color:#fff4db}\n.options button span{color:#c5d0c4}.dialog .primary{background:linear-gradient(135deg,#fbd09a,#bc925b);border-color:#f6cb90;color:#181d20}\n.notice{color:#fff3d4;background:#111b20e9;border-color:#d2ae7b;box-shadow:0 3px 25px #0008;max-width:95%;white-space:normal;text-align:center}\n.rank-dialog{background:#141e22;border-color:#a48b61}.rank-tabs button[aria-pressed=true]{background:#e2bb82;color:#141b1c;border-color:#f5d2a0}\n.save-strip{color:#9cbfb2}.coop-upgrade{border-color:#d0aa6f}\n@media(max-width:940px){.app{padding:10px}.hud>div{padding:8px 10px}}\n@media(max-width:720px){.app{padding:6px}.dialog{padding:14px}.top{align-items:flex-start}.top-actions{gap:4px}.top-actions button{padding:5px 7px}.notice{font-size:10px;padding:6px 9px}.sidebar{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(prefers-reduced-motion:reduce){button,.bar>i{transition:none}}\n/* Fit the complete arena inside the JKT player on shorter desktop windows. */\n@media(min-width:721px) and (max-height:850px){\n .app{padding:10px 12px 8px;max-width:1600px}\n .top{padding-bottom:8px;margin-bottom:6px;gap:8px}\n .brand{gap:8px;flex-shrink:0}.brand-mark{width:37px;height:37px}.brand-mark svg{width:26px;height:26px}\n .brand small{font-size:8px;letter-spacing:1.55px}.brand h1{font-size:clamp(17px,2.1vw,24px);letter-spacing:.7px;white-space:nowrap}\n .top-actions{gap:5px}.top-actions button{font-size:10px;padding:6px 8px;white-space:nowrap}\n .save-strip{min-height:14px;margin:0 0 5px;font-size:10px}\n .shell{grid-template-columns:minmax(0,1fr) clamp(210px,25vw,270px);gap:10px}\n .left{width:min(100%, max(300px, calc(150vh - 261px)));justify-self:center}\n .hud>div{padding:6px 10px}.hud .value{font-size:19px}.hud .value em{font-size:9px}\n .hud .label{font-size:9px;letter-spacing:1px}.hud .bar{margin-top:3px}\n .legend{margin-top:7px;gap:8px;font-size:10px}.credit{margin-top:6px}\n .panel{padding:10px}.panel-title{padding-bottom:7px}.sidebar{gap:8px}\n .ability{padding:6px 5px;gap:5px;grid-template-columns:26px 1fr auto}.ability .symbol{width:26px;height:26px}\n}\n</style>"],["fx:particles.slice(-180)","fx:cinNetFX()"],["if(b.life<=0||(frozen&&b.enemy))continue;","if(b.life<=0)continue;"],["makeMap();buildCrew();playMenu();connectPromise=connectStorage();requestAnimationFrame(frame);","/* Cinematic combat layer — rendering / cosmetic effects only. Original rules and save protocol retained. */\nconst cinReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;\nlet cinHigh=!cinReduced;\nconst cinQuality=document.createElement('button');\ncinQuality.id='qualityBtn';cinQuality.type='button';cinQuality.title='Zmieniaj liczbę cząsteczek, dym, światła i drgania kamery';\nfunction cinQualityLabel(){cinQuality.textContent=cinHigh?'FX: ULTRA':'FX: ŚREDNIA';cinQuality.setAttribute('aria-pressed',String(cinHigh))}\ncinQuality.onclick=()=>{cinHigh=!cinHigh;cinQualityLabel();if(!cinHigh)particles=particles.slice(-340)};\n$('menuBtn').before(cinQuality);cinQualityLabel();\nconst cinScale=()=>cinHigh?1:.48;\nconst cinModels=new Map(),cinGlows=new Map(),cinTileCache=new Map();\nfunction cinStamp(size,draw,scale=3){\n const cvs=document.createElement('canvas');cvs.width=size*scale;cvs.height=size*scale;const g=cvs.getContext('2d');g.setTransform(scale,0,0,scale,0,0);draw(g,size);return cvs\n}\nfunction cinPoly(g,points,fill,stroke='#171b1b',lw=.6){\n g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}\n}\nfunction cinRect(g,x,y,w,h,r,fill,stroke=null){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.55;g.stroke()}}\nfunction cinDisc(g,x,y,r,fill,stroke=null){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=fill;g.fill();if(stroke){g.lineWidth=.5;g.strokeStyle=stroke;g.stroke()}}\nfunction cinGradient(g,x,y,X,Y,stops){const p=g.createLinearGradient(x,y,X,Y);for(const [v,col] of stops)p.addColorStop(v,col);return p}\nconst cinSpecs={\n p1:{light:'#bbaa82',mid:'#85785b',dark:'#514d38',camo:'#4a5142',w:15,h:18,tw:10,th:10,bar:29,code:'01'},\n p2:{light:'#9ba98b',mid:'#687e66',dark:'#394d42',camo:'#544f3f',w:15,h:18,tw:10,th:10,bar:29,code:'02'},\n scout:{light:'#9b8b73',mid:'#756350',dark:'#3e423a',camo:'#554943',w:12,h:15,tw:7,th:8,bar:25,code:'S'},\n assault:{light:'#aa8976',mid:'#78665b',dark:'#4c433b',camo:'#4f4c3a',w:14,h:17,tw:9,th:9,bar:27,code:'A'},\n heavy:{light:'#aeb9b5',mid:'#737e7b',dark:'#3a4645',camo:'#535956',w:17,h:19,tw:11,th:10,bar:31,code:'H'},\n elite:{light:'#b18b83',mid:'#836368',dark:'#4f3c43',camo:'#484744',w:17,h:20,tw:12,th:11,bar:33,code:'X'}\n};\nfunction cinWear(g,points,col,seed){\n const rng=randomSeed(seed);g.save();g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();\n for(let i=0;i<34;i++){const x=rng()*38-19,y=rng()*42-21;g.fillStyle=i%3?'#131a182c':'#d7cdb04a';g.fillRect(x,y,.5+rng()*2,.3+rng()*.5)}\n for(let i=0;i<7;i++){const x=rng()*36-18,y=rng()*40-20;g.fillStyle=col+'68';g.beginPath();g.ellipse(x,y,2+rng()*6,1+rng()*3,rng()*Math.PI,0,TAU);g.fill()}\n g.restore()\n}\nfunction cinTankModel(id){\n if(cinModels.has(id))return cinModels.get(id);const s=cinSpecs[id]||cinSpecs.assault,{w,h,tw,th}=s;\n const hull=cinStamp(64,(g)=>{g.translate(32,32);\n for(const side of [-1,1]){\n  const x=side*(w-3.1);cinRect(g,x-4,-h,8,h*2,2,'#121719','#080e10');\n  for(let i=0;i<9;i++){const y=-h+2+i*(h*2-4)/8;cinDisc(g,x,y,3,'#454e48','#161d1c');cinDisc(g,x,y,1.3,'#7c8070')}\n  for(let y=-h+1;y<h;y+=2.6){g.fillStyle='#777b6e';g.fillRect(x-3.7,y,7.4,.7);g.fillStyle='#262e2e';g.fillRect(x-3.5,y+.8,7,1.3)}\n }\n const hullPts=[[-w+3,-h], [w-3,-h], [w-1,-h+6],[w-1,h-3],[w-4,h],[-w+4,h],[-w+1,h-3],[-w+1,-h+6]];\n cinPoly(g,hullPts,cinGradient(g,-w,-h,w,h,[[0,s.light],[.35,s.mid],[.72,s.dark],[1,'#282e2b']]));\n cinWear(g,hullPts,s.camo,72+w*3);\n cinPoly(g,[[-w+4,-h+1],[w-4,-h+1],[w-2,-h+5],[-w+2,-h+5]],s.light,'#d7d0ac66');\n cinPoly(g,[[-w+4,h-1],[w-4,h-1],[w-3,h-5],[-w+3,h-5]],s.dark);\n for(const side of [-1,1]){\n  const x=side*(w-3.5);\n  for(let y=-h+6;y<h-5;y+=5)cinRect(g,x-1.6,y,3.2,4.2,.3,cinGradient(g,x-2,y,x+2,y,[[0,s.light],[.45,s.mid],[1,s.dark]]),'#303732');\n  cinRect(g,side*(w-5)-1.5,-h+1,3,2.1,.4,'#d2d3b5','#4a544b');\n  cinRect(g,side*(w-5)-1.7,h-3,3.4,1.6,.4,'#8e3b2e','#251d19');\n }\n cinRect(g,-w+5,h-8,(w-5)*2,6,.5,'#262d29','#a4a08a60');\n for(let i=-w+6;i<w-5;i+=1.9){g.fillStyle='#75796b';g.fillRect(i,h-7,.6,4)}\n cinRect(g,-4,-h+7,8,4,1,s.dark,'#b3b19d75');\n cinDisc(g,-2,-h+9,1.3,'#0e1e21','#6f908a');cinDisc(g,2,-h+9,1.3,'#0e1e21','#6f908a');\n for(const side of [-1,1]){g.fillStyle='#191f1e';g.fillRect(side*(w-5)-1.4,h-5,2.8,2.8);g.fillStyle='#8c8b7b';g.fillRect(side*(w-5)-1.2,h-5,2.4,.6)}\n });\n const turret=cinStamp(64,g=>{g.translate(32,32);\n const pts=[[-tw+3,-th],[tw-3,-th],[tw,-th+4],[tw,th-3],[tw-3,th],[-tw+3,th],[-tw,th-3],[-tw,-th+4]];\n cinDisc(g,1,1,tw+1,'#151c1cbd');cinPoly(g,pts,cinGradient(g,-tw,-th,tw,th,[[0,s.light],[.46,s.mid],[1,s.dark]]));cinWear(g,pts,s.camo,199+w);\n cinPoly(g,[[-tw+3,-th+1],[tw-3,-th+1],[tw-1,-th+4],[-tw+1,-th+4]],s.light,'#aeb4a270');\n cinPoly(g,[[-tw+1,th-3],[tw-1,th-3],[tw-3,th-1],[-tw+3,th-1]],s.dark);\n cinDisc(g,-tw*.43,1.5,3.3,'#353f3c','#a3ac9c');cinDisc(g,-tw*.43,1.5,2.5,s.mid,'#303a37');\n cinRect(g,tw*.19,-1,4,4,.8,'#2b3633','#b2b7a580');cinRect(g,tw*.19+1,-.2,2.1,1.7,.1,'#92a9ac');\n cinRect(g,-3,-th+1,6,5,.9,s.dark,'#9b9e8a');\n g.textAlign='center';g.font='800 4px sans-serif';g.fillStyle='#e6d9bb';g.fillText(s.code,0,th-2);\n for(const side of [-1,1]){for(let y=-th+4;y<=th-4;y+=4)cinDisc(g,side*(tw-1.3),y,.55,'#c7c1af')}\n });\n const barrel=cinStamp(80,g=>{g.translate(40,40);\n const col=cinGradient(g,-3,0,3,0,[[0,'#1b2425'],[.23,'#59645e'],[.48,'#d1c9a8'],[.7,'#879084'],[1,'#292f2f']]);\n cinRect(g,-3.3,-13,6.6,11,1,s.dark,'#a2a79588');\n cinRect(g,-2,-s.bar,4,s.bar-6,.5,col,'#242b29');cinRect(g,-2.8,-s.bar+8,5.6,6,.55,col,'#343c39');\n cinRect(g,-2.9,-s.bar-1,5.8,5,.7,col,'#2c3434');cinRect(g,-1.7,-s.bar-1,3.4,1.6,.25,'#101819');\n });\n const model={hull,turret,barrel,s};cinModels.set(id,model);return model\n}\nfunction cinDrawModel(id,t,beaten=false){\n const m=cinTankModel(id),a=t.angle*Math.PI/2,ta=t.i===undefined?a:turretAngle(t),rec=clamp(t.recoil||0,0,10);\n ctx.save();ctx.translate(t.x,t.y);if(beaten){ctx.filter='grayscale(1) brightness(.42)';ctx.globalAlpha=.88}\n ctx.save();ctx.rotate(a);ctx.drawImage(m.hull,-32,-32,64,64);\n // Animated steel track links, retaining the exact original motion and collision envelope.\n if(!beaten){for(const s of [-1,1]){const x=s*(m.s.w-3.1);for(let y=-m.s.h+1+(t.tread||0)%3;y<m.s.h-1;y+=3){ctx.fillStyle='#b8b6a95c';ctx.fillRect(x-3.8,y,7.6,.52)}}}\n ctx.restore();ctx.save();ctx.rotate(ta);ctx.drawImage(m.barrel,-40,-40+rec,80,80);ctx.drawImage(m.turret,-32,-32,64,64);ctx.restore();ctx.restore()\n}\nfunction cinGlowStamp(col){\n if(!cinGlows.has(col)){if(cinGlows.size>90)cinGlows.delete(cinGlows.keys().next().value);cinGlows.set(col,cinStamp(96,(g,n)=>{let r=n/2,p=g.createRadialGradient(r,r,0,r,r,r);p.addColorStop(0,col);p.addColorStop(.24,col+'b0');p.addColorStop(.62,col+'35');p.addColorStop(1,col+'00');cinDisc(g,r,r,r,p)},1))}return cinGlows.get(col)\n}\nfunction cinLight(x,y,r,col,a=1){if(r<=0||a<=0)return;ctx.save();ctx.globalAlpha=clamp(a,0,1);ctx.globalCompositeOperation='lighter';ctx.drawImage(cinGlowStamp(col),x-r,y-r,r*2,r*2);ctx.restore()}\nfunction cinCloud(col,fire=false){\n const key=col+(fire?'fire':'smoke');if(cinGlows.has(key))return cinGlows.get(key);\n if(cinGlows.size>90)cinGlows.delete(cinGlows.keys().next().value);\n const cv=cinStamp(96,(g,n)=>{const rng=randomSeed(fire?8279:16981);for(let i=0;i<15;i++){const a=rng()*TAU,d=rng()*29,r=7+rng()*17,x=48+Math.cos(a)*d,y=48+Math.sin(a)*d,p=g.createRadialGradient(x-2,y-2,0,x,y,r);\n if(fire){p.addColorStop(0,'#fff1c8');p.addColorStop(.29,'#ffc156');p.addColorStop(.55,col+'a0');p.addColorStop(1,col+'00')}\n else{p.addColorStop(0,'#c6c1af58');p.addColorStop(.30,col+'ce');p.addColorStop(.72,col+'50');p.addColorStop(1,col+'00')}\n cinDisc(g,x,y,r,p)}},1);cinGlows.set(key,cv);return cv\n}\nfunction cinAdd(p){particles.push(p)}\nfunction cinRing(x,y,r,color='#ffb55f',life=.55){cinAdd({x,y,vx:0,vy:0,r,life:0,max:life,color,shock:true})}\nfunction cinFlash(x,y,r,life=.35){cinAdd({x,y,vx:0,vy:0,r,life:0,max:life,color:'#fff6b8',flash:true})}\nfunction cinFire(x,y,r,n){for(let i=0;i<Math.max(1,Math.round(n*cinScale()));i++){const a=rand(0,TAU),v=rand(5,r*1.1);cinAdd({x:x+rand(-r*.12,r*.12),y:y+rand(-r*.12,r*.12),vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(.46,1.05),life:0,r:rand(r*.17,r*.42),color:['#ee5b20','#ff8a2e','#ffbd4f'][i%3],fire:true,angle:a})}}\nsmokePuff=function(x,y,n=3,r=6,life=.9,color='#55595a',dx=0,dy=0){for(let i=0;i<Math.max(1,Math.round(n*cinScale()));i++)cinAdd({x:x+rand(-4,4),y:y+rand(-4,4),vx:dx+rand(-15,15),vy:dy+rand(-20,-2),max:rand(life*.8,life*1.45),life:0,r:rand(r*.7,r*1.4),color,smoke:true,angle:rand(0,TAU)})};\ndebris=function(x,y,n,speed,color){for(let i=0;i<Math.max(1,Math.round(n*cinScale()));i++){const a=rand(0,TAU),v=rand(speed*.22,speed);cinAdd({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(.7,1.8),life:0,r:rand(1.0,3.3),color,debris:true,z:rand(2,8),vz:rand(35,120),spin:rand(-12,12),rot:rand(0,TAU)})}};\nburst=function(x,y,color,n=8,speed=100){for(let i=0;i<Math.max(1,Math.round(n*cinScale()));i++){let a=rand(0,TAU),v=rand(speed*.25,speed);cinAdd({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(.22,.85),life:0,r:rand(.7,2.6),color,smoke:false})}};\nimpact=function(x,y,dx=0,dy=0,stone=false){\n const r=stone?14:20;cinFlash(x,y,r,.20);cinRing(x,y,r*1.25,stone?'#d9b786':'#ffb55f',.28);burst(x,y,'#ffe0a2',stone?12:19,stone?125:180);cinFire(x,y,r,stone?3:6);\n smokePuff(x,y,stone?5:7,stone?5:7,1.05,stone?'#777671':'#4c5051',dx*12,dy*12);debris(x,y,stone?8:11,stone?95:140,stone?'#999386':'#8d9291')\n};\nexplode=function(x,y,r){\n const visual=r*1.34;screenShake=Math.min(12,screenShake+r*.22);\n marks.push({x,y,r:visual*.68,color:'#2a261c88'});if(marks.length>160)marks.splice(0,marks.length-160);\n // Smoke first, then fragments and fire so a remote guest always receives the ignition.\n const si=particles.length;smokePuff(x,y,Math.ceil(r*.53),visual*.24,2.65,'#343735',9,-13);smokePuff(x,y,Math.ceil(r*.17),visual*.22,1.9,'#6a5d4c',8,-8);for(let i=si;i<particles.length;i++){particles[i].life=-rand(.09,.24);particles[i].vx+=rand(-13,15);particles[i].vy+=rand(-20,5)}\n debris(x,y,Math.ceil(r*.65),r*4.4,'#92938a');burst(x,y,'#ffb85a',Math.ceil(r*.72),r*4.6);burst(x,y,'#fff1bb',Math.ceil(r*.32),r*5.2);\n cinFire(x,y,visual,Math.ceil(r*.48));cinRing(x,y,visual*1.42,'#ffc17b',.65);cinFlash(x,y,visual,.42);sfx('boom')\n};\nconst cinOldShoot=shoot;\nshoot=function(t,owner,superShot=false){\n const before=bullets.length,fxStart=particles.length;cinOldShoot(t,owner,superShot);if(bullets.length===before)return;particles.splice(fxStart);\n const a=owner?turretAngle(t):t.angle*Math.PI/2,dx=Math.sin(a),dy=-Math.cos(a),m=cinSpecs[owner?(t.i?'p2':'p1'):t.type]||cinSpecs.assault,x=t.x+dx*(m.bar-2),y=t.y+dy*(m.bar-2),r=superShot?29:20;\n t.recoil=superShot?10:7;smokePuff(x,y,superShot?10:6,superShot?9:6,.85,'#777b79',dx*38,dy*38);\n burst(x,y,'#ffd9a1',superShot?17:9,155);\n cinAdd({x,y,vx:dx*30,vy:dy*30,max:.16,life:0,r,color:'#fff6b8',flash:true,muzzle:true,angle:a});cinRing(x,y,r*1.4,'#ffc383',.23);\n if(owner)screenShake=Math.max(screenShake,superShot?5:1.6)\n};\nconst cinOldMove=move,cinDust=new WeakMap();\nmove=function(t,dx,dy,dt){const moved=cinOldMove(t,dx,dy,dt);if(moved&&cinHigh&&(cinDust.get(t)??-1)<time-.13){cinDust.set(t,time);smokePuff(t.x-dx*12,t.y-dy*12,2,4,.75,'#817562',-dx*11,-dy*11)}return moved};\nfunction cinWreck(t){\n marks.push({x:t.x,y:t.y,r:Math.max(20,(t.r||14)*1.6),color:'#30261fbb',wreck:true,angle:t.angle,born:time,model:t.i===undefined?t.type:t.i?'p2':'p1'});\n if(marks.length>160)marks.splice(0,marks.length-160)\n}\nconst cinOldKill=killEnemy,cinOldDamage=playerDamage;\nkillEnemy=function(e,p){const dead=e.dead;cinOldKill(e,p);if(!dead&&e.dead)cinWreck(e)};\nplayerDamage=function(p,...args){const dead=p.dead;cinOldDamage(p,...args);if(!dead&&p.dead)cinWreck(p)};\nadvanceParticles=function(dt){\n cinPruneWrecks();\n // Integrate a bounded, priority-aware visual pool. Important shockwaves survive a multi-blast air strike.\n for(const p of particles){p.life+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const damp=Math.max(0,1-dt*(p.debris?2.2:p.smoke?.65:p.fire?1.8:1.35));p.vx*=damp;p.vy*=damp;if(p.debris){p.z=Math.max(0,(p.z||0)+(p.vz||0)*dt);p.vz=(p.vz||0)-205*dt;if(p.z<=0){p.vz=0;p.vx*=.8;p.vy*=.8}p.rot=(p.rot||0)+(p.spin||0)*dt}}\n particles=particles.filter(p=>p.life<p.max);\n const limit=cinHigh?780:340;if(particles.length>limit){const vital=particles.filter(p=>p.flash||p.shock).slice(-90),rest=particles.filter(p=>!p.flash&&!p.shock).slice(-(limit-vital.length));particles=rest.concat(vital)}\n};\nfunction cinNetFX(){const vital=particles.filter(p=>p.flash||p.shock).slice(-32),flame=particles.filter(p=>p.fire).slice(-36),smoke=particles.filter(p=>p.smoke).slice(-58),other=particles.filter(p=>!p.flash&&!p.shock&&!p.fire&&!p.smoke).slice(-(180-vital.length-flame.length-smoke.length));return other.concat(smoke,flame,vital)}\nfunction cinHeadlight(t,p){\n if(t.dead||upgrading(t)||!cinHigh)return;const a=t.angle*Math.PI/2;\n ctx.save();ctx.translate(t.x,t.y);ctx.rotate(a);ctx.globalCompositeOperation='lighter';\n const g=ctx.createLinearGradient(0,-12,0,-80);g.addColorStop(0,p?'#d0e7ce39':'#eacda622');g.addColorStop(.38,'#e1e7c81f');g.addColorStop(1,'#e9ebd100');\n for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*9-1.4,-12);ctx.lineTo(side*10-15,-80);ctx.lineTo(side*10+15,-80);ctx.lineTo(side*9+1.4,-12);ctx.closePath();ctx.fillStyle=g;ctx.fill()}\n ctx.restore()\n}\ndrawTank=function(t,p=false){\n if(t.dead)return;const upgradingNow=upgrading(t),id=p?(t.i?'p2':'p1'):t.type,m=cinTankModel(id),r=t.r||14,col=p?newPalette[t.i]:t.type==='elite'?'#ff8b89':'#f26d5f';\n ctx.save();ctx.translate(t.x+4,t.y+6);ctx.rotate(t.angle*Math.PI/2);ctx.fillStyle='#0a1112a0';ctx.beginPath();ctx.ellipse(0,0,m.s.w+1,m.s.h+1,0,0,TAU);ctx.fill();ctx.restore();\n if(p||t.type==='elite'){circle(t.x,t.y,r+7,'#15221e35',col+'b0',1.25);if(cinHigh)cinLight(t.x,t.y,r+13,col,.13)}\n ctx.save();if(upgradingNow){ctx.filter='grayscale(1)';ctx.globalAlpha=.72}cinDrawModel(id,t);ctx.restore();\n if(t.flash>0)cinLight(t.x,t.y,27,'#ffb46f',Math.min(.5,t.flash*3));\n if(t.spawnInv>0||p&&t.inv>0)circle(t.x,t.y,r+8,null,p?'#b9fff0a0':'#ffbc9b9b',1.2);\n if(p&&!upgradingNow){\n  const a=t.angle*Math.PI/2,dx=Math.sin(a),dy=-Math.cos(a);for(const s of [-1,1])cinLight(t.x+dx*15+dy*s*10,t.y+dy*15-dx*s*10,8,'#f1e5ab',.5);\n  ctx.save();ctx.textAlign='center';ctx.font='800 9px system-ui';ctx.fillStyle=col;ctx.fillText('P'+(t.i+1)+' · '+t.level,t.x,t.y-r-15);ctx.restore();\n  if(p&&t.cool>0){ctx.strokeStyle='#ffdc8d9f';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(t.x,t.y,r+6,-Math.PI/2,-Math.PI/2+TAU*(1-clamp(t.cool/t.reload,0,1)));ctx.stroke();ctx.lineWidth=1}\n  if(t.charge>0){ctx.strokeStyle='#fff0c5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x,t.y,r+9,-Math.PI/2,-Math.PI/2+TAU*t.charge);ctx.stroke();ctx.lineWidth=1}\n  if(t.stun>0)circle(t.x,t.y,r+8,null,'#a8e6ff',1.9)\n }else if(upgradingNow){drawUpgradeTag(t)}\n if(p||t.maxHP>1){round(t.x-15,t.y+r+9,30,4,1.5,'#0c1416');round(t.x-15,t.y+r+9,30*Math.max(0,t.hp/t.maxHP),4,1.5,col)}\n};\nconst cinOldFloor=renderFloor;\nrenderFloor=function(){\n cinOldFloor();const rng=randomSeed(7301+mapWave);\n // Tracks and service roads are painted only on the background; no collision or map changes.\n const shade=fc.createLinearGradient(0,0,W,H);shade.addColorStop(0,'#e0aa611a');shade.addColorStop(.4,'#111a2017');shade.addColorStop(1,'#10252b38');fc.fillStyle=shade;fc.fillRect(0,0,W,H);\n for(let i=0;i<600;i++){let x=rng()*W,y=rng()*H,r=.3+rng()*2;fc.fillStyle=i%2?'#151d1b3d':'#d0bfa228';fc.fillRect(x,y,r*1.8,r*.8)}\n for(const y of [62,619]){const road=fc.createLinearGradient(0,y-23,0,y+23);road.addColorStop(0,'#b4a68a00');road.addColorStop(.5,'#b4a68a16');road.addColorStop(1,'#b4a68a00');fc.fillStyle=road;fc.fillRect(10,y-23,W-20,46);fc.strokeStyle='#d5bd8433';fc.lineWidth=1.1;fc.setLineDash([16,15]);fc.beginPath();fc.moveTo(20,y);fc.lineTo(W-20,y);fc.stroke();fc.setLineDash([])}\n fc.save();fc.translate(core.x,core.y);fc.strokeStyle='#d6c48c52';fc.lineWidth=1.5;fc.setLineDash([8,10]);fc.beginPath();fc.arc(0,0,45,0,TAU);fc.stroke();fc.setLineDash([]);fc.restore()\n};\n// Keep short-lived wrecks and inexpensive static scorch decals separate.\nconst cinWreckTTL=9,cinFadingWrecks=new Map();\nconst cinDecalLayer=document.createElement('canvas');cinDecalLayer.width=W;cinDecalLayer.height=H;\nconst cinDecalCtx=cinDecalLayer.getContext('2d');let cinDecalKey='';\nfunction cinPruneWrecks(){\n // Also handles older saves containing wrecks that have already expired.\n for(let i=marks.length-1;i>=0;i--){\n  const m=marks[i];if(m.wreck===true&&(!Number.isFinite(m.born)||time-m.born>=cinWreckTTL||m.born>time+1))marks.splice(i,1)\n }\n}\nfunction cinWreckSprite(id){\n if(cinFadingWrecks.has(id))return cinFadingWrecks.get(id);\n const model=cinTankModel(id),sprite=cinStamp(80,g=>{\n  g.filter='grayscale(1) brightness(.42)';g.drawImage(model.hull,8,8,64,64);g.drawImage(model.barrel,0,0,80,80);g.drawImage(model.turret,8,8,64,64);g.filter='none'\n },2);\n cinFadingWrecks.set(id,sprite);return sprite\n}\nfunction cinDrawMarks(){\n cinPruneWrecks();\n const decals=marks.filter(m=>m.wreck!==true);\n const key=decals.map(m=>[m.x,m.y,m.r,m.color].join(',')).join(';');\n if(key!==cinDecalKey){\n  cinDecalKey=key;const g=cinDecalCtx;g.clearRect(0,0,W,H);\n  for(const m of decals){const r=clamp(m.r,1,100),fade=g.createRadialGradient(m.x,m.y,Math.min(1,r*.5),m.x,m.y,r);\n   fade.addColorStop(0,/^#[0-9a-f]{6,8}$/i.test(m.color)?m.color:'#2a261c88');fade.addColorStop(.5,'#18191777');fade.addColorStop(1,'#101c2000');cinDisc(g,m.x,m.y,r,fade)\n  }\n }\n if(decals.length)ctx.drawImage(cinDecalLayer,0,0,W,H);\n for(const m of marks){\n  if(m.wreck!==true||typeof m.model!=='string'||!Object.hasOwn(cinSpecs,m.model)||!Number.isInteger(m.angle)||m.angle<0||m.angle>3)continue;\n  const elapsed=Math.max(0,time-m.born),alpha=clamp((cinWreckTTL-elapsed)/1.5,0,1);\n  ctx.save();ctx.globalAlpha=alpha*.88;ctx.translate(m.x,m.y);ctx.rotate(m.angle*Math.PI/2);ctx.drawImage(cinWreckSprite(m.model),-40,-40,80,80);ctx.restore();\n  const a=clamp(1-elapsed/cinWreckTTL,0,1),f=.65+.35*Math.sin(time*8+m.x)**2;\n  if(a>.02){if(cinHigh)cinLight(m.x,m.y,23,'#f88b35',a*f*.55);ctx.save();ctx.globalAlpha=a*.65;ctx.drawImage(cinCloud('#343735'),m.x-16+Math.sin(time+m.x)*4,m.y-29,36,36);ctx.restore()}\n }\n}\n// The track layer is cheap to composite, and refreshed only a few times per second.\nconst cinTracksLayer=document.createElement('canvas');cinTracksLayer.width=W;cinTracksLayer.height=H;const cinTracksCtx=cinTracksLayer.getContext('2d');\nconst cinTrackStamps=Array.from({length:4},(_,i)=>cinStamp(32,(g)=>{\n g.translate(16,16);g.rotate(i*Math.PI/2);\n for(const side of [-1,1]){g.fillStyle='#101918';g.fillRect(side*11-2.7,-4,5.4,8);g.fillStyle='#a5a58b';g.fillRect(side*11-2.2,-4,4.4,.65)}\n},1));\nlet cinTracksRun=null,cinTracksRefresh=-Infinity,cinTracksCount=0;\ndrawTrails=function(){\n if(cinTracksRun!==runId||trailMap!==mapWave||time<trailTime){cinTracksRun=runId;trailMap=mapWave;cosmeticTrails=[];trailLast=new WeakMap();cinTracksRefresh=-Infinity;cinTracksCount=0;cinTracksCtx.clearRect(0,0,W,H)}\n trailTime=time;\n if(state==='playing'){\n  for(const t of [...enemies,...players]){if(t.dead)continue;const pos=trailLast.get(t);if(!pos||Math.hypot(pos.x-t.x,pos.y-t.y)>12){if(pos)cosmeticTrails.push({x:t.x,y:t.y,a:t.angle*Math.PI/2,at:time});trailLast.set(t,{x:t.x,y:t.y})}}\n  const ttl=8,limit=cinHigh?220:130;\n  if(time-cinTracksRefresh>=.15){cinTracksRefresh=time;cosmeticTrails=cosmeticTrails.filter(m=>time-m.at<ttl).slice(-limit);cinTracksCount=cosmeticTrails.length;\n   const g=cinTracksCtx;g.clearRect(0,0,W,H);\n   for(const m of cosmeticTrails){g.globalAlpha=Math.max(0,1-(time-m.at)/ttl)*.24;const i=((Math.round(m.a/(Math.PI/2))%4)+4)%4;g.drawImage(cinTrackStamps[i],m.x-16,m.y-16,32,32)}g.globalAlpha=1\n  }\n }\n if(cinTracksCount)ctx.drawImage(cinTracksLayer,0,0,W,H)\n};\ndrawEffects=function(){\n // Light bloom is rendered before smoke, so drifting dust obscures light instead of glowing white.\n for(const p of particles){const k=clamp(p.life/p.max,0,1);if(p.flash)cinLight(p.x,p.y,p.r*(2.1+k*.8),'#ff923f',(1-k)**2*.49);else if(p.fire&&cinHigh)cinLight(p.x,p.y,p.r*2.7,'#ff7426',(1-k)*.15)}\n for(const b of bullets){const col=b.enemy?'#ff8057':b.power?'#ffd36a':'#ffe6b4',len=b.power?31:b.enemy?18:24;cinLight(b.x,b.y,b.power?17:10,col,.72);line(b.x-b.dx*len,b.y-b.dy*len,b.x,b.y,col+'44',b.power?5:3.3);line(b.x-b.dx*len*.62,b.y-b.dy*len*.62,b.x,b.y,col,b.power?2.7:1.6);circle(b.x,b.y,b.power?2.9:1.8,'#fff8df')}\n for(const p of particles){if(p.smoke||p.debris)continue;const k=clamp(p.life/p.max,0,1);ctx.save();\n  if(p.shock){ctx.globalAlpha=(1-k)**2;const r=p.r*(.16+k*.98);circle(p.x,p.y,r,null,p.color,1.5+(1-k)*2);circle(p.x,p.y,r*.89,null,'#f9d3a771',.7)}\n  else if(p.muzzle){ctx.translate(p.x,p.y);ctx.rotate(p.angle||0);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;cinLight(0,0,p.r,'#ffcc7b',.6);cinPoly(ctx,[[0,4],[-p.r*.42,-p.r*.25],[-p.r*.22,-p.r*.48],[0,-p.r*1.45],[p.r*.22,-p.r*.48],[p.r*.42,-p.r*.25]],'#fff0c4',null);cinPoly(ctx,[[0,2],[-p.r*.14,-p.r*.3],[0,-p.r*.85],[p.r*.14,-p.r*.3]],'#fffdf1',null)}\n  else if(p.flash){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;cinLight(p.x,p.y,p.r*(.62+k*.65),'#fff1b1',1-k);if(k<.28)circle(p.x,p.y,p.r*.2*(1-k),'#ffffef')}\n  else if(p.fire){const r=p.r*(.72+k*1.18);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.65;ctx.translate(p.x,p.y);ctx.rotate((p.angle||0)+k);ctx.drawImage(cinCloud(p.color,true),-r,-r,r*2,r*2)}\n  else{ctx.globalAlpha=(1-k)*.95;const r=Math.max(.6,p.r*(1-k*.7)),vx=clamp(p.vx*.028,-18,18),vy=clamp(p.vy*.028,-18,18);line(p.x,p.y,p.x-vx,p.y-vy,p.color,Math.max(.7,r*.65));circle(p.x,p.y,r*.62,'#fff0c9')}\n  ctx.restore()\n }\n for(const p of particles){if(!p.debris)continue;const k=clamp(p.life/p.max,0,1),z=clamp(p.z||0,0,80);ctx.save();ctx.globalAlpha=Math.min(1,(1-k)*2);ctx.fillStyle='#090d0d80';ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*1.4);ctx.translate(p.x,p.y-z);ctx.rotate(p.rot||0);cinPoly(ctx,[[-p.r,-p.r*.65],[p.r,-p.r*.3],[p.r*.52,p.r*.83],[-p.r*.63,p.r*.55]],p.color,'#242625',.35);ctx.fillStyle=k<.5?'#ffda9d':'#c3ba9a';ctx.fillRect(-p.r,-p.r*.65,p.r*1.5,.65);ctx.restore()}\n for(const p of particles){if(!p.smoke||p.life<0)continue;const k=clamp(p.life/p.max,0,1),r=p.r*(.88+k*1.8);ctx.save();ctx.globalAlpha=Math.min(1,k*4+.09)*(1-k)*.58;ctx.translate(p.x,p.y);ctx.rotate((p.angle||0)+k*.6);ctx.drawImage(cinCloud(p.color),-r,-r,r*2,r*2);ctx.restore()}\n};\nrender=function(){\n if(floorWave!==wave)renderFloor();ctx.setTransform(PIXELS,0,0,PIXELS,0,0);ctx.save();ctx.clearRect(0,0,W,H);ctx.fillStyle='#202a26';ctx.fillRect(0,0,W,H);\n const shake=cinReduced||state!=='playing'?0:screenShake*(cinHigh?.78:.3);if(shake>0)ctx.translate(Math.sin(time*91)*shake,Math.cos(time*103)*shake*.75);\n ctx.drawImage(floorCanvas,0,0,W,H);cinDrawMarks();drawTrails();\n for(let y=0;y<R;y++)for(let x=0;x<C;x++)drawTile(x,y,tileAt(x,y));drawBushes(true);\n if(cinHigh){cinLight(core.x,core.y,102,'#79d7cd',.18);for(const e of enemies)cinHeadlight(e,false);for(const p of players)cinHeadlight(p,true)}\n drawCore();drawMines();for(const d of drops)drawDrop(d);for(const e of enemies)drawTank(e);for(const p of players)drawTank(p,true);drawBushes();\n for(const s of strikes){drawTarget(s.x,s.y,88,Math.max(0,s.at-time));drawPlane(s)}if(targeting)drawTarget(hover.x,hover.y);\n drawEffects();\n // Light atmospheric grade and restrained vignette preserve terrain readability.\n const v=ctx.createRadialGradient(W/2,H*.48,H*.26,W/2,H*.50,W*.66);v.addColorStop(0,'#03080700');v.addColorStop(.62,'#0915190b');v.addColorStop(1,'#040a13a2');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);\n if(time<freezeUntil){ctx.fillStyle='#64bdff27';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#84ddffbd';ctx.lineWidth=4;ctx.strokeRect(5,5,W-10,H-10);ctx.fillStyle='#ddfaff';ctx.font='800 18px system-ui';ctx.textAlign='center';ctx.fillText('❄ '+Math.ceil(freezeUntil-time)+' s',W/2,36)}\n ctx.restore()\n};\n/* Hand-shaded concrete and layered steel, cached at high resolution. */\nfunction cinObstacle(type,variant,damaged){\n const key=type+variant+damaged;if(cinTileCache.has(key))return cinTileCache.get(key);\n const cv=cinStamp(44,(g)=>{const rng=randomSeed(890+variant*827+(type==='steel'?191:0)),steel=type==='steel';g.translate(2,2);\n g.fillStyle='#12191b';g.fillRect(0,0,40,40);\n if(steel){\n  for(let y=0;y<2;y++)for(let x=0;x<2;x++){\n   const X=x*20,Y=y*20;\n   cinRect(g,X+1,Y+1,18,18,1.25,cinGradient(g,X,Y,X+20,Y+20,[[0,'#a5aeaa'],[.18,'#758281'],[.65,'#536260'],[1,'#38484a']]),'#182326');\n   g.strokeStyle='#c2cdc078';g.lineWidth=.65;g.strokeRect(X+2,Y+2,15.5,15.5);\n   for(const a of [3.4,16.3])for(const b of [3.2,16.4]){cinDisc(g,X+a,Y+b,1.1,'#2b3637','#a2aca0');cinDisc(g,X+a-.25,Y+b-.3,.35,'#c9c7b5')}\n   for(let j=0;j<28;j++){let xx=X+2+rng()*15,yy=Y+2+rng()*15;g.fillStyle=j%3?'#1a27283a':'#c6d1c130';g.fillRect(xx,yy,.5+rng()*2.2,.35)}\n  }\n  g.save();g.fillStyle='#b99c4e';g.fillRect(1,1,38,2.5);g.fillStyle='#202b2d';for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*5,1);g.lineTo(i*5+2.6,1);g.lineTo(i*5+4,3.5);g.lineTo(i*5+1,3.5);g.closePath();g.fill()}g.restore()\n }else{\n  // staggered battered masonry, rough aggregate and edge chips.\n  g.fillStyle='#554f42';g.fillRect(0,0,40,40);\n  for(let row=0;row<4;row++){const Y=row*10;for(let col=-1;col<4;col++){const X=col*15+(row%2?7.5:0),l=Math.max(0,X),r=Math.min(40,X+14.5);if(r-l<.7)continue;\n   const tone=row%2?'#b09a80':'#c3ac8e';cinRect(g,l+.3,Y+.3,r-l-.45,9.25,1.1,cinGradient(g,l,Y,r,Y+10,[[0,tone],[.28,'#a58c72'],[.72,'#8e775e'],[1,'#594c3e']]),'#5a4a3d');\n   g.fillStyle='#d5bc945c';g.fillRect(l+.7,Y+.7,Math.max(0,r-l-1.6),.55);\n   for(let i=0;i<30;i++){const xx=l+.5+rng()*Math.max(0,r-l-1),yy=Y+1+rng()*7.8;g.fillStyle=i%2?'#46382b45':'#e5cda84a';g.fillRect(xx,yy,.4+rng()*.7,.35+rng()*.45)}\n  }}\n  if(damaged){g.fillStyle='#292623';cinPoly(g,[[6,0],[22,0],[25,7],[20,12],[26,18],[17,25],[8,20],[9,9]],'#38332b','#dfba8760');for(let i=0;i<17;i++){const x=4+rng()*29,y=rng()*23;cinPoly(g,[[x,y],[x+2+rng()*3,y+1],[x+1,y+3]],i%2?'#a38b70':'#655747','#3a2f28',.3)}}\n  g.strokeStyle='#291e1a50';g.lineWidth=.55;for(let i=0;i<3;i++){let x=rng()*36+2,y=rng()*36+2;g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+2);g.lineTo(x-1,y+4);g.stroke()}\n }\n },3);cinTileCache.set(key,cv);return cv\n}\nconst cinOldTile=drawTile;\ndrawTile=function(x,y,t){\n if(t.type!=='brick'&&t.type!=='steel'){cinOldTile(x,y,t);return}\n const px=x*T,py=y*T;ctx.save();ctx.fillStyle='#0b13145b';ctx.fillRect(px+3,py+5,T,T);\n ctx.drawImage(cinObstacle(t.type,(x*7+y*13)%5,t.hp===1),px-2,py-2,44,44);ctx.restore()\n};\n\n\nmakeMap();buildCrew();playMenu();connectPromise=connectStorage();requestAnimationFrame(frame);"]];
function tankCinematicHtml(html){
 for(const [before,after] of TANK_CINEMATIC_PATCH){const at=html.indexOf(before);if(at<0||html.indexOf(before,at+before.length)>=0)throw Error('Tank cinematic patch mismatch');html=html.slice(0,at)+after+html.slice(at+before.length)}return html;
}
const TANK_CINEMATIC_LEGACY=new Set(['08024534ba54126761166d928a3fda936b8a677101c69372b123e1eabca7503c','7da57d7c2f7f345d0919a17e9b455753d27420144c11a83c7aa8f8f72bd0bb26']);
function tankCinematicLegacyHtml(html){
 // Called only for an exact, previously reviewed Cinematic hash and this game's id.
 const cssStart='/* Steel Fortress: cinematic renderer */',oldStyleEnd='</style>';
 const jsStart='/* Cinematic combat layer — rendering / cosmetic effects only. Original rules and save protocol retained. */';
 const start=TANK_CINEMATIC_PATCH[3][0];
 function replaceRange(text,beg,end,replacement){const a=text.indexOf(beg),b=text.indexOf(end,a+beg.length);if(a<0||b<a||text.indexOf(beg,a+beg.length)>=0)throw Error('Legacy cinematic patch mismatch');return text.slice(0,a)+replacement+text.slice(b+end.length)}
 html=replaceRange(html,cssStart,oldStyleEnd,TANK_CINEMATIC_PATCH[0][1]);
 html=replaceRange(html,jsStart,start,TANK_CINEMATIC_PATCH[3][1]);
 const [before,after]=TANK_CINEMATIC_PATCH[2];if(html.split(before).length!==2)throw Error('Legacy cinematic freeze patch mismatch');return html.replace(before,after)
}
async function tankCinematicBuild(html,hash){
 if(hash===TANK_ONLINE_SHA256){html=tankRealismHtml(html);hash=await tankBuildMatches(html);if(hash!==TANK_REALISM_SHA256)throw Error('Tank realism hash mismatch')}
 if(hash===TANK_REALISM_SHA256){html=tankCinematicHtml(html);hash=await tankBuildMatches(html);if(hash!==TANK_CINEMATIC_SHA256)throw Error('Tank cinematic hash mismatch')}
 if(TANK_CINEMATIC_LEGACY.has(hash)){html=tankCinematicLegacyHtml(html);hash=await tankBuildMatches(html);if(hash!==TANK_CINEMATIC_SHA256)throw Error('Legacy cinematic hash mismatch')}
 return {html,hash}
}

const TANK_AUDIO_SHA256="f3558a3eda1d41ca9391559b26a8c5574e9407f63fb5b830801db88df53fa5bb";
const TANK_AUDIO_PATCH=[["// Weapon effects are synthesized locally; the original mastered soundtrack is an embedded stereo MP3.","// Music and cannon sample are the supplied MP3 recordings; remaining effects are synthesized."],["if(audio.state==='suspended')audio.resume().catch(()=>{});","prepareTankShot();\n  if(audio.state==='suspended')audio.resume().catch(()=>{});"],["function cannonShot(enemy){\n const v=enemy?.47:1,k=rand(.86,1.14);\n // Fast muzzle transient, low body, mechanical clank and short outdoor reflection.\n noiseLayer(.50*v,.075,'highpass',2100*k,750*k);\n noiseLayer(.62*v,.19,'lowpass',850*k,145*k,0,.8);\n sweep(125*k,38*k,.29*v,.24,'sine');sweep(680*k,210*k,.055*v,.073,'triangle',.015);\n noiseLayer(.14*v,.19,'bandpass',820*k,310*k,.055,.7);\n noiseLayer(.055*v,.25,'lowpass',550*k,180*k,.12,.65);\n}","let tankShotBuffer=null,tankShotLoading=false,tankShotPending=[];\nconst tankShotVoices=new Set();\nfunction prepareTankShot(){\n if(tankShotBuffer||tankShotLoading||!audio)return;\n tankShotLoading=true;\n try{\n  const encoded=$('shotTrack').getAttribute('src').split(',')[1];\n  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));\n  audio.decodeAudioData(bytes.buffer).then(buffer=>{\n   tankShotBuffer=buffer;tankShotLoading=false;\n   const pending=tankShotPending;tankShotPending=[];\n   if(audioReady())for(const p of pending)if(performance.now()-p.at<250)cannonShot(p.enemy);\n  }).catch(e=>{tankShotLoading=false;tankShotPending=[];console.warn('Shot MP3 unavailable',e)});\n }catch(e){tankShotLoading=false;tankShotPending=[];console.warn('Shot MP3 unavailable',e)}\n}\nfunction cannonShot(enemy){\n if(!audioReady())return;\n if(!tankShotBuffer){prepareTankShot();if(tankShotPending.length<4)tankShotPending.push({enemy,at:performance.now()});return}\n // One predecoded sample, independently mixed for each active gun.\n // Reserve four voices for players and bound concurrent sources in large waves.\n if(enemy&&tankShotVoices.size>=12)return;\n if(tankShotVoices.size>=16){\n  const oldest=[...tankShotVoices].find(v=>v.enemy)||tankShotVoices.values().next().value;\n  tankShotVoices.delete(oldest);try{oldest.source.stop()}catch{}\n }\n const source=audio.createBufferSource(),gain=audio.createGain(),voice={source,enemy};\n source.buffer=tankShotBuffer;gain.gain.value=enemy?.34:.88;\n source.connect(gain);gain.connect(fxBus);tankShotVoices.add(voice);\n source.onended=()=>{tankShotVoices.delete(voice);source.disconnect();gain.disconnect()};\n source.start();\n}"]];
let tankAudioAssetsPromise=null;
function tankAudioAssets(){
 if(!tankAudioAssetsPromise)tankAudioAssetsPromise=Promise.all(['assets/audio/tank-background.mp3','assets/audio/tank-shot.mp3'].map(async path=>{
  const response=await fetch(path+'?v=20261222-tank-audio1');if(!response.ok)throw Error('Tank MP3 asset missing');
  const bytes=new Uint8Array(await response.arrayBuffer());let str='';
  for(let i=0;i<bytes.length;i+=32768)str+=String.fromCharCode(...bytes.subarray(i,i+32768));
  return btoa(str);
 })).catch(e=>{tankAudioAssetsPromise=null;throw e});
 return tankAudioAssetsPromise;
}
async function tankAudioBuild(html,hash){
 const intermediate=await tankCinematicBuild(html,hash);html=intermediate.html;hash=intermediate.hash;
 if(hash!==TANK_CINEMATIC_SHA256)return {html,hash};
 const [bg,shot]=await tankAudioAssets();
 const oldTag=/<audio id="scoreTrack" loop preload="auto" src="data:audio\/mpeg;base64,[A-Za-z0-9+/=]+"><\/audio>/g;
 if([...html.matchAll(oldTag)].length!==1)throw Error('Tank music patch mismatch');
 html=html.replace(oldTag,()=>'<audio id="scoreTrack" loop preload="auto" src="data:audio/mpeg;base64,'+bg+'"></audio>\n<audio id="shotTrack" preload="none" src="data:audio/mpeg;base64,'+shot+'"></audio>');
 for(const [before,after] of TANK_AUDIO_PATCH){if(html.split(before).length!==2)throw Error('Tank audio patch mismatch');html=html.replace(before,()=>after)}
 hash=await tankBuildMatches(html);if(hash!==TANK_AUDIO_SHA256)throw Error('Tank audio hash mismatch');
 return {html,hash};
}

async function tankBuildMatches(html){
 try{const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(html));const hex=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');return TANK_BUILD_SHA256.has(hex)||hex===TANK_ONLINE_SHA256||hex===TANK_REALISM_SHA256||hex===TANK_CINEMATIC_SHA256||hex===TANK_AUDIO_SHA256||TANK_CINEMATIC_LEGACY.has(hex)||hex===OCEAN_BUILD_SHA256||hex===FOREST_BUILD_SHA256?hex:null}catch{return null}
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
 if(b.slimeBuild){await handleSlimeMessage(b,m,respond);return}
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

const PLAYER_SANDBOX='allow-scripts allow-pointer-lock';let bistroPlayer=false;
function cleanupPlayer(){bistroPlayer=false;++playerRequest;playerHtml=null;if(tankBridge?.slimeBuild)clearTimeout(tankBridge.closeTimer);tankNetDispose(tankBridge,true);tankBridge=null;$('player').hidden=true;$('player').removeAttribute('src');$('player').setAttribute('sandbox',PLAYER_SANDBOX);$('playerStatus').textContent='';}
window.addEventListener('message',e=>{if(e.source!==$('player').contentWindow||!$('playerDialog').open)return;if(bistroPlayer&&e.origin===location.origin&&['jkt-bistro-close','jkt-bistro-login'].includes(e.data?.type)){const login=e.data.type==='jkt-bistro-login';requestPlayerClose();if(login)openAuth();return}if(e.data?.type==='jkt-tank-bridge-send'){tankNetSend(e);return}if(e.data?.type==='jkt-tank-bridge'){void handleTankMessage(e);return}if(e.data?.type!=='jkt-player-ready'||!playerHtml)return;e.source.postMessage({type:'jkt-game',html:playerHtml,tankKey:tankBridge?.key||null},'*');playerHtml=null;});
async function offroadBuild(html){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(html));
 if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!=='2a5d09742a183459db9ee98eeb1c1eb4c18f7b1d6c38c157aa04aa29b22c600b')return html;
 const res=await fetch('assets/three-r128.min.js',{integrity:'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu'});
 if(!res.ok)throw Error('Three.js unavailable');
 const lib=await res.text();
 if(matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent)){
  html=html.replaceAll('antialias:true','antialias:false')
   .replace('devicePixelRatio,1.5','devicePixelRatio,.7')
   .replace('R.shadowMap.enabled=true','R.shadowMap.enabled=false')
   .replace('q:2,vol','q:0,vol')
   .replace('build();quality();','save.q=0;quality();$("map").style.display="none";')
   .replace('["Niska","Średnia","Wysoka"]','["Mobilna"]')
   .replace(';spawn()}\nlet storm',';}\nlet storm')
   .replace('audio();beeped=-1;',`audio();if(!scene){const b=$("go");b.disabled=true;b.textContent="Ładowanie trasy…";
      requestAnimationFrame(()=>requestAnimationFrame(()=>{build();quality();b.disabled=false;b.textContent="Jedź w świat";b.click()}));return}beeped=-1;`)
   .replace('requestAnimationFrame(loop);const dt','requestAnimationFrame(loop);if(state==="menu"||document.hidden||t-last<31)return;const dt')
   .replace('[1300,0,1300]','[360,0,360]')
   .replace('3000,3000,400,400','3000,3000,240,240')
   .replace('return TR2.domElement.toDataURL()',`const url=TR2.domElement.toDataURL();car.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.dispose()}});TR2.renderLists.dispose();return url`)
   .replace('rough=(dist','rough=(DG&&dist').replace('320,200','160,100').replace('640,360','384,216');
 }
 return html.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',()=>'<script>'+lib+'\n</script>');
}
async function play(x){if(x.id===NIGHT_WATCH_ID&&x.nightWatch){location.assign('games/nocna-warta/index.html');return}if(x.id===DARK_HUNTER_ID&&x.darkHunter){location.assign('games/lowca-ciemnosci/index.html?v=11');return}if(x.splat){location.assign(x.path);return}cleanupPlayer();communityPlayer=x.id;$('playerDialog').classList.toggle('slime-mobile',x.id===SLIME_GAME_ID&&(matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent)));$('playerChat').hidden=!communityEligible(x);const req=playerRequest;$('playerTitle').textContent=title(x);$('playerStatus').textContent=t('loading');$('playerDialog').showModal();if(x.id===BISTRO_ID&&x.bistro){bistroPlayer=true;const frame=$('player');frame.removeAttribute('sandbox');frame.src='games/bistro/index.html?embedded=1&v=7';frame.hidden=false;$('playerStatus').textContent='';return}try{let html;if(x.remote){if(!db)throw Error('Not connected');const {data,error}=await db.storage.from(bucket).download(x.file_path);if(error)throw error;html=await data.text();}else{const response=await fetch(x.path);if(!response.ok)throw Error('File not found');html=await response.text();}if(req!==playerRequest)return;if(x.remote&&x.id===SLIME_GAME_ID&&x.kind==='html'){const reviewed=await slimeBuild(html);if(req!==playerRequest)return;if(reviewed){const boot=await slimeBootstrap(reviewed,x);if(req!==playerRequest)return;tankBridge=boot.bridge;playerHtml=boot.html;$('player').src='player-shell.html?v=20261221-tank2';$('player').hidden=false;$('playerStatus').textContent='';return}}if(x.id==='38e2af92-c93e-4919-af86-85b12f0ad2b1'){html=await offroadBuild(html);if(req!==playerRequest)return}let allowTank=x.remote&&x.kind==='html'&&await tankBuildMatches(html);if(req!==playerRequest)return;if(x.id===TANK_REALISM_ID&&(allowTank===TANK_ONLINE_SHA256||allowTank===TANK_REALISM_SHA256||allowTank===TANK_CINEMATIC_SHA256||TANK_CINEMATIC_LEGACY.has(allowTank))){const upgraded=await tankAudioBuild(html,allowTank);html=upgraded.html;allowTank=upgraded.hash;if(req!==playerRequest)return}if(allowTank&&((allowTank!==TANK_REALISM_SHA256&&allowTank!==TANK_CINEMATIC_SHA256&&allowTank!==TANK_AUDIO_SHA256&&!TANK_CINEMATIC_LEGACY.has(allowTank))||x.id===TANK_REALISM_ID)&&(allowTank!==OCEAN_BUILD_SHA256||x.id===OCEAN_GAME_ID)&&(allowTank!==FOREST_BUILD_SHA256||x.id===FOREST_GAME_ID))tankBridge={gameId:x.id,key:crypto.randomUUID(),userId:user?.id||null,pending:0,onlineBuild:allowTank===TANK_ONLINE_SHA256||allowTank===TANK_REALISM_SHA256||allowTank===TANK_CINEMATIC_SHA256||allowTank===TANK_AUDIO_SHA256,oceanBuild:allowTank===OCEAN_BUILD_SHA256,forestBuild:allowTank===FOREST_BUILD_SHA256,net:null};playerHtml=html;$('player').src='player-shell.html?v=20261221-tank2';$('player').hidden=false;$('playerStatus').textContent='';}catch(e){if(req===playerRequest)$('playerStatus').textContent=t('operationError');console.error(e.message);}}
function downloadFile(url,name){const a=element('a');a.href=url;a.download=name;a.rel='noopener';document.body.append(a);a.click();a.remove();}
async function storedDownload(x){
 if(!db)throw Error('Not connected');
 const {data,error}=await db.storage.from(bucket).download(x.file_path);
 if(error)throw error;if(!data||!data.size)throw Error('Empty game file');
 let downloadData=data,downloadName=x.file_name||'jkt-file';
 if(x.id===SLIME_GAME_ID){
   const updated=await slimeBuild(await data.text());
   if(updated){downloadData=new Blob([updated],{type:'text/html;charset=utf-8'});downloadName='imperium-glutkow.html'}
 }
 if(x.id===TANK_REALISM_ID){
   const original=await data.text(),hash=await tankBuildMatches(original);
   if([TANK_ONLINE_SHA256,TANK_REALISM_SHA256,TANK_CINEMATIC_SHA256,TANK_AUDIO_SHA256].includes(hash)||TANK_CINEMATIC_LEGACY.has(hash)){
     const upgraded=await tankAudioBuild(original,hash);
     if(upgraded.hash!==TANK_AUDIO_SHA256)throw Error('Tank cinematic hash mismatch');
     downloadData=new Blob([upgraded.html],{type:'text/html;charset=utf-8'});downloadName='Stalowa_Twierdza_Cinematic.html';
   }
 }
 return {blob:downloadData,name:downloadName};
}
function saveDownload(blob,name){
 const url=URL.createObjectURL(blob);
 try{downloadFile(url,name)}finally{setTimeout(()=>URL.revokeObjectURL(url),60000)}
}
async function download(x){
 try{
   toast(t('downloadStart'));
   if(!x.remote){downloadFile(x.path,x.file_name||x.path.split('/').pop());return}
   const file=await storedDownload(x);saveDownload(file.blob,file.name);
 }catch(e){fail(e)}
}
function managedExportSlug(x){
 return x.id===NIGHT_WATCH_ID&&x.nightWatch?'nocna-warta':x.id===DARK_HUNTER_ID&&x.darkHunter?'lowca-ciemnosci':x.id===BISTRO_ID&&x.bistro?'bistro':x.id===SPLAT_ID&&x.splat?'gum-splat':null;
}
let exportBusy=false;
async function requireExportAdmin(owner){
 if(!db||!owner||user?.id!==owner||!admin())throw Object.assign(Error('Access denied'),{code:'42501'});
 const {data,error}=await db.from('jkt_members').select('role').eq('user_id',owner).maybeSingle();
 if(error)throw error;
 if(data?.role!=='admin'||user?.id!==owner||!admin())throw Object.assign(Error('Access denied'),{code:'42501'});
}
async function exportGame(x,trigger){
 if(!x||!admin()||!user||x.sellApp){toast(t('noAuth'));return}
 if(exportBusy){toast(t('exportWorking'));return}
 if(busy){toast(t('loading'));return}
 const owner=user.id,originalLabel=trigger?.textContent;
 const status=message=>{
   if($('adminDialog').open&&editing?.id===x.id)$('adminStatus').textContent=message;
   else toast(message);
 };
 exportBusy=true;if(trigger)trigger.disabled=true;
 try{
   status(t('exportWorking'));await requireExportAdmin(owner);
   // Re-read the catalog so export never silently uses an obsolete Storage path.
   const catalog=await loadCatalog();
   const current=catalog.rows.find(row=>row.id===x.id);
   const slug=managedExportSlug(x);
   let file;
   if(slug){
     const blob=await window.JKT_GAME_EXPORT.archiveGame(slug,location.href,(done,total)=>status(t('exportWorking')+' '+done+'/'+total));
     file={blob,name:slug+'-export.zip'};
   }else if(current){
     file=await storedDownload({...x,...current,remote:true});
   }else{
     if(x.remote||catalog.markers.has(x.id)||!builtinById.has(x.id))throw Error('Game no longer in catalog');
     const path=builtinById.get(x.id).path,response=await fetch(path,{cache:'no-store'});
     if(!response.ok)throw Error('Game file not found');
     const blob=await response.blob();if(!blob.size)throw Error('Empty game file');
     file={blob,name:x.file_name||path.split('/').pop()};
   }
   await requireExportAdmin(owner);
   saveDownload(file.blob,file.name);status(t('exportReady'));
 }catch(err){
   console.error('Game export:',err?.message);
   status(t(err?.code==='42501'?'noAuth':'exportError'));
 }finally{
   exportBusy=false;if(trigger){trigger.disabled=false;if(originalLabel)trigger.textContent=originalLabel;}
 }
}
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
function openAdmin(x=null){if(!admin())return;editing=x;$('itemForm').reset();$('adminTitle').textContent=t(x?'editItem':'addItem');$('deleteItem').hidden=!x||!!(x.splat||x.bistro||x.darkHunter||x.nightWatch);$('exportItem').hidden=!x;$('itemForm').file.required=!x;$('itemForm').file.disabled=!!(x?.splat||x?.bistro||x?.darkHunter||x?.nightWatch);$('itemForm').visibility.disabled=!!(x?.splat||x?.bistro||x?.darkHunter||x?.nightWatch);$('itemForm').kind.disabled=!!x;$('adminStatus').textContent='';if(x){for(const key of ['title_pl','title_en','description_pl','description_en','author','kind','visibility'])$('itemForm').elements[key].value=x[key]||'';}syncUploadType();$('adminDialog').showModal();}
const maxFile=50*1024*1024;
function syncUploadType(){
  const form=$('itemForm'), kind=form.elements.kind.value;
  form.elements.file.accept=kind==='apk'?'.apk,application/vnd.android.package-archive,application/zip,application/octet-stream':kind==='html'?'.html,.htm,text/html':'.zip,.pdf,.txt,.html,.htm,.png,.jpg,.jpeg,.webp,.mp4';
  $('fileLabel').textContent=t(editing?'replaceFile':'file');
  $('currentFile').hidden=!editing;
  $('currentFile').textContent=editing?t('currentFile')+' '+(editing.file_name||editing.path?.split('/').pop()||''):'';
  $('fileHint').textContent=editing&&managedExportSlug(editing)?t('exportZipHint'):(editing?t('keepFile')+' ':'')+t(kind==='apk'?'apkHint':kind==='project'?'projectHint':'fileHint');
  $('builtinNotice').hidden=!(editing&&builtinById.has(editing.id));
  $('builtinNotice').textContent=editing&&builtinById.has(editing.id)?t('builtinNotice'):'';if(editing?.bistro){$('builtinNotice').hidden=false;$('builtinNotice').textContent=locale==='pl'?'Bistro to publiczna gra wieloplikowa. Pliki są aktualizowane osobno; tutaj możesz edytować opis i okładkę.':'Bistro is a public multi-file game. Edit its description and cover here.';}else if(editing?.nightWatch){$('builtinNotice').hidden=false;$('builtinNotice').textContent=locale==='pl'?'Nocna Warta to publiczna gra wieloplikowa. Tutaj edytujesz nazwę, autora, opis i okładkę.':'Night Watch is a public multi-file game. Edit its title, author, description and cover here.';}else if(editing?.darkHunter){$('builtinNotice').hidden=false;$('builtinNotice').textContent=locale==='pl'?'Łowca Ciemności to publiczna gra wieloplikowa. Tutaj edytujesz nazwę, autora, opis i okładkę.':'Darkness Hunter is a public multi-file game. Edit its title, author, description and cover here.';}else if(editing?.splat){$('builtinNotice').hidden=false;$('builtinNotice').textContent=locale==='pl'?'GUM SPLAT jest grą publiczną. Możesz edytować opis, nazwę, autora i okładkę; pliki gry są aktualizowane osobno.':'GUM SPLAT is public. Edit the title, description, author and cover; game files are updated separately.';}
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
    if(x?.splat||x?.bistro||x?.darkHunter||x?.nightWatch){data.visibility='public';data.kind='html';if(!existing){data.file_path=id+(x.nightWatch?'/nocna-warta-managed':x.darkHunter?'/lowca-ciemnosci-managed':x.bistro?'/bistro-managed':'/gum-splat-managed');data.file_name=x.nightWatch?'Nocna Warta (gra wieloplikowa)':x.darkHunter?'Łowca Ciemności (gra wieloplikowa)':x.bistro?'Bistro Bon Appétit! (gra wieloplikowa)':'GUM SPLAT! (gra wieloplikowa)';}}else if(importing&&!file){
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
  if(!editing||editing.splat||editing.bistro||editing.darkHunter||editing.nightWatch||busy||!admin())return;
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
// Community UI: only server-authorized rooms, text nodes for all user content.
Object.assign(lang.pl,{communityChat:'Czat',communityGeneral:'Czat ogólny',communityLikes:'Polubienia',communityLike:'Polub grę',communityUnlike:'Cofnij polubienie',communityHint:'Wiadomości znikają po 24 godzinach. Nie udostępniaj danych osobowych.',communityEmpty:'Nie ma jeszcze wiadomości.',communityPlaceholder:'Napisz wiadomość…',communitySend:'Wyślij',communityError:'Nie udało się połączyć. Spróbuj ponownie.',communitySlow:'Odczekaj chwilę przed kolejną wiadomością.',communityLogin:'Zaloguj się, aby korzystać z czatu i polubień.',communityLevel:'poz.',communityWins:'wygr.'});
Object.assign(lang.en,{communityChat:'Chat',communityGeneral:'General chat',communityLikes:'Likes',communityLike:'Like game',communityUnlike:'Remove like',communityHint:'Messages disappear after 24 hours. Do not share personal information.',communityEmpty:'No messages yet.',communityPlaceholder:'Write a message…',communitySend:'Send',communityError:'Could not connect. Please try again.',communitySlow:'Please wait before sending another message.',communityLogin:'Sign in to use chat and likes.',communityLevel:'lvl',communityWins:'wins'});
let communityLikes=new Map(),communityOwner=null,communitySeq=0,communityPending=new Set(),communityRoom=null,communityTimer=0,communityChatSeq=0,communitySendBusy=false,communityPlayer=null,communityChatOwner=null;
function communityUnit(id){return t(id===SLIME_GAME_ID?'communityLevel':id===SPLAT_ID?'communityWins':'leaderboardPoints')}
async function communityRPC(action,payload={}){
 if(!db)throw Error('Not connected');
 const {data,error}=await db.rpc('jkt_community_api',{p_action:action,p_payload:payload});
 if(error)throw error;return data;
}
function communityApplyLikes(data){
 communityLikes=new Map((Array.isArray(data)?data:[]).map(r=>[r.game_id,r]));
 document.querySelectorAll('[data-community-like]').forEach(communityPaintLike);
}
function communityPaintLike(b){
 const r=communityLikes.get(b.dataset.communityLike),liked=!!r?.liked;
 b.textContent=(liked?'♥':'♡')+' '+(r?String(r.count):'—');
 b.title=t(liked?'communityUnlike':'communityLike');b.setAttribute('aria-label',b.title+' · '+t('communityLikes')+' '+(r?.count??'—'));b.setAttribute('aria-pressed',String(liked));
 b.classList.toggle('liked',liked);b.disabled=communityPending.has(b.dataset.communityLike);
}
async function communityLoad(){
 if($('chatDialog').open&&(communityChatOwner!==(user?.id||null)||!catalogReady||(communityRoom&&!items().some(x=>communityEligible(x)&&x.id===communityRoom))))$('chatDialog').close();
 if(!db||!catalogReady)return;
 const owner=user?.id||null,seq=++communitySeq;
 if(communityOwner!==owner){communityOwner=owner;communityPending.clear();communityApplyLikes([])}
 try{const rows=await communityRPC('likes');if(seq===communitySeq&&(user?.id||null)===owner)communityApplyLikes(rows)}catch(e){console.warn('Likes:',e.message)}
 if($('chatDialog').open&&communityChatOwner!==(user?.id||null))$('chatDialog').close();
 communityDeepLink();
}
async function communityToggle(x){
 if(!user){openAuth();return}
 if(communityPending.has(x.id))return;
 const owner=user.id,liked=!communityLikes.get(x.id)?.liked;
 communityPending.add(x.id);document.querySelectorAll('[data-community-like]').forEach(communityPaintLike);
 try{await communityRPC('like_set',{game_id:x.id,liked});if(user?.id===owner)await communityLoad()}catch(e){if(user?.id===owner)toast(t('communityError'))}
 finally{communityPending.delete(x.id);document.querySelectorAll('[data-community-like]').forEach(communityPaintLike)}
}
function communityEligible(x){return (x.remote||x.id==='d0113f3f-4920-499b-bfaa-a31913a44560')&&x.kind!=='project'}
function communityCard(x){
 const bar=element('div','community-card');
 const like=button('♡ —','button outline small game-like',()=>communityToggle(x));like.dataset.communityLike=x.id;communityPaintLike(like);
 bar.append(like,button('▤ '+t('communityChat'),'button outline small',()=>communityOpen(x.id)));return bar;
}
function communityRooms(){
 const select=$('chatRoom');select.replaceChildren();
 const general=element('option','',t('communityGeneral'));general.value='';select.append(general);
 for(const x of items().filter(communityEligible)){const opt=element('option','',title(x));opt.value=x.id;select.append(opt)}
 select.value=communityRoom||'';
}
function communityOpen(id=null){
 if(!user){try{sessionStorage.setItem('jkt-pending-chat',id||'general')}catch{};toast(t('communityLogin'));openAuth();return}
 if(id&&!items().some(x=>communityEligible(x)&&x.id===id))return;
 communityChatOwner=user.id;communityRoom=id;communityRooms();$('chatInput').value='';$('chatMessages').replaceChildren();$('chatStatus').textContent=t('loading');$('chatInput').placeholder=t('communityPlaceholder');$('chatSend').disabled=false;
 if(!$('chatDialog').open)$('chatDialog').showModal();
 clearInterval(communityTimer);void communityRead();communityTimer=setInterval(()=>{if($('chatDialog').open&&!document.hidden)void communityRead()},5000);
}
function communityDeepLink(){
 if(!catalogReady)return;
 let pending=null;try{pending=sessionStorage.getItem('jkt-pending-chat');if(user)sessionStorage.removeItem('jkt-pending-chat')}catch{}
 const url=new URL(location.href),target=url.searchParams.get('chat')||(user?pending:null);
 if(!target)return;
 if(url.searchParams.has('chat')){url.searchParams.delete('chat');history.replaceState(null,'',url.href)}
 if(target==='general'||items().some(x=>communityEligible(x)&&x.id===target))communityOpen(target==='general'?null:target);
}
async function communityRead(){
 const owner=user?.id,room=communityRoom,seq=++communityChatSeq;
 try{
  const rows=await communityRPC('chat_list',{game_id:room});
  if(seq!==communityChatSeq||!$('chatDialog').open||owner!==user?.id||room!==communityRoom)return;
  const list=$('chatMessages'),atBottom=list.scrollHeight-list.scrollTop-list.clientHeight<70;
  const fragment=document.createDocumentFragment();
  for(const r of rows||[]){
   const article=element('article','chat-message'+(r.is_me?' own':''));
   const meta=element('div','chat-meta');meta.append(element('strong','',r.player_name),element('time','',new Date(r.created_at).toLocaleString(locale==='pl'?'pl-PL':'en-US',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'})));
   article.append(meta,element('p','',r.body));fragment.append(article);
  }
  if(!fragment.childNodes.length)fragment.append(element('p','chat-empty',t('communityEmpty')));
  list.replaceChildren(fragment);if(atBottom)list.scrollTop=list.scrollHeight;$('chatStatus').textContent='';
 }catch(e){if(seq===communityChatSeq&&$('chatDialog').open){$('chatStatus').textContent=t('communityError');$('chatMessages').replaceChildren()}}
}
async function communitySend(e){
 e.preventDefault();if(communitySendBusy||!user)return;
 const input=$('chatInput'),body=input.value.trim(),owner=user.id,room=communityRoom;if(!body)return;
 communitySendBusy=true;$('chatSend').disabled=true;
 try{await communityRPC('chat_send',{game_id:room,body});if(user?.id===owner&&communityRoom===room){if(input.value.trim()===body)input.value='';await communityRead();$('chatMessages').scrollTop=$('chatMessages').scrollHeight}}
 catch(e){if(user?.id===owner&&communityRoom===room)$('chatStatus').textContent=t(String(e.message).includes('Rate limit')?'communitySlow':'communityError')}
 finally{communitySendBusy=false;$('chatSend').disabled=false}
}
function communityInit(){
 $('generalChat').onclick=()=>communityOpen();$('playerChat').onclick=()=>communityOpen(communityPlayer);
 $('chatRoom').onchange=()=>communityOpen($('chatRoom').value||null);
 $('chatForm').addEventListener('submit',communitySend);
 $('chatDialog').addEventListener('close',()=>{clearInterval(communityTimer);++communityChatSeq;$('chatMessages').replaceChildren();$('chatInput').value='';communityChatOwner=null});
 setInterval(()=>{if(!document.hidden&&db&&catalogReady)void communityLoad()},30000);
}

communityInit();
$('year').textContent=new Date().getFullYear();$('pl').onclick=()=>setLanguage('pl');$('en').onclick=()=>setLanguage('en');$('authButton').onclick=()=>user?signOut():openAuth();$('familyButton').onclick=openAuth;$('googleLogin').onclick=()=>signin('google');$('githubLogin').onclick=()=>signin('github');$('search').oninput=render;document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));$('adminButton').onclick=()=>openAdmin();$('manageAccessButton').onclick=openAccess;$('refreshAccounts').onclick=loadAccessAccounts;$('accessDialog').addEventListener('close',()=>{if(!$('accessDialog').open)clearAccessPanel();});$('accessDialog').addEventListener('cancel',e=>{if(accessSaving)e.preventDefault();});window.addEventListener('focus',()=>{if(db&&user&&!busy&&!accessSaving)refresh();});$('itemForm').elements.kind.addEventListener('change',()=>{syncUploadType();$('adminStatus').textContent='';});$('itemForm').elements.file.addEventListener('change',()=>{const f=$('itemForm').elements.file.files[0];$('adminStatus').textContent=f?t(editing?'replaceSelected':'selectedFile')+' '+f.name+' ('+(f.size/1048576).toFixed(2)+' MB)':'';});$('itemForm').addEventListener('submit',saveItem);$('deleteItem').onclick=deleteItem;$('exportItem').onclick=()=>exportGame(editing,$('exportItem'));document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{if(b.dataset.close==='adminDialog'&&busy||b.dataset.close==='accessDialog'&&accessSaving)return;if(b.dataset.close==='playerDialog'){requestPlayerClose();return}$(b.dataset.close).close();});$('adminDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault();});$('playerDialog').addEventListener('cancel',e=>{if(tankBridge?.slimeBuild&&tankBridge.ready){e.preventDefault();requestPlayerClose()}});$('playerDialog').addEventListener('close',()=>{cleanupPlayer();void loadLeaderboard()});$('fullscreen').onclick=()=>{if(!$('player').hidden)$('player').requestFullscreen?.().catch(fail);};if($('homeLeaderboard')){$('leaderPrev').onclick=()=>leaderboardStep(-1);$('leaderNext').onclick=()=>leaderboardStep(1);$('leaderToggle').onclick=()=>{leaderboardAuto=!leaderboardAuto;renderLeaderboard()};$('homeLeaderboard').addEventListener('mouseleave',leaderboardSchedule);$('homeLeaderboard').addEventListener('focusout',leaderboardSchedule);setInterval(()=>{if(!document.hidden&&db&&user&&catalogReady&&!$('playerDialog').open)void loadLeaderboard()},30000);}setLanguage(locale);initBackend();



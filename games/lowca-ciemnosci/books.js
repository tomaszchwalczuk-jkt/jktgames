"use strict";
const beastNotes={
 stalker:"Wyprzedza ruch łowcy i zbiega z boku. Zmień kierunek tuż przed kontaktem.",
 wisp:"Zygzakiem omija linię strzału i taranuje z flanki.",
 spitter:"Utrzymuje dystans i wystrzeliwuje zakrzywiony pocisk. Od szóstej fali strzela parą.",
 brute:"Po krótkim zamachu szarżuje po prostej. Trafienie w szarży zadaje 35% więcej obrażeń.",
 ghost:"Przenika przez zwykłe strzały, przyjmując tylko połowę obrażeń fizycznych. Magia działa w pełni.",
 boar:"Rozpędza się wzdłuż zaznaczonej linii. Szarża zadaje o 35% więcej obrażeń i ogłusza na 2 s.",
 spider:"Ściga łowcę i zostawia pajęczyny. W sieci poruszasz się trzy razy wolniej.",
 silver:"Wypuszcza wachlarz pięciu srebrnych pocisków i odsuwa się, gdy podejdziesz.",
 mercury:"Zostawia toksyczny ślad. Każde trafienie śluzem zadaje 65% siły ataku.",
 fumes:"Tworzy chmury gazu. Po ostrzeżeniu wybuchają, ogłuszając na 1,5 s lub odwracając sterowanie na 3 s.",
 magma:"Ciska kulę lawy. Po sekundzie kula rozpada się na trzy pociski o sile 65% każdy.",
 hound:"Z bliska zieje wachlarzem pięciu krótkich płomieni. Każdy ma 72% siły ataku.",
 phoenix:"Atakuje w zwarciu. Po śmiertelnym ciosie ma 30% szansy na jednorazowe odrodzenie z pełnym życiem.",
 skeleton:"Naciera w zwarciu. Gdy jego korpus pęka, do walki wchodzą dwa mniejsze odłamki.",
 shard:"Powstaje z kryształowego szkieletu. Ma 42% jego życia, 58% siły i biegnie o 25% szybciej.",
 spikes:"Nieruchoma formacja budzi po dwa kolce. Opuść oznaczony obszar w ciągu 1,1 s, inaczej grozi ci ogłuszenie na 2 s.",
 diamond:"Rzuca diamentową włócznią i stawia kryształową ścianę na drodze łowcy.",
 necromancer:"Strzela z dystansu i co 8 s próbuje przyzwać sługę. Może utrzymać do trzech naraz.",
 tormented:"Miota pociski, a w zwarciu odzyskuje tyle życia, ile odbierze łowcy.",
 vampire:"Wysyła dwa nietoperze. Zarówno one, jak i dotyk wampira wysysają życie.",
 imp:"Miota ogień po łuku i redukuje otrzymywane obrażenia o 20%.",
 devil:"Teleportuje się na oznaczone pole i wznieca pożar. Otrzymuje o 20% mniej obrażeń.",
 thorn:"Strzela z dystansu. Co 4 s wypuszcza pierścień cierni, który odbija pociski łowcy.",
 legion:"W zwarciu uderza trzema krótkimi pchnięciami rozchodzącymi się wachlarzem.",
 pilum:"Rzuca dwie włócznie po tej samej linii. Druga leci wolniej, więc nie wracaj od razu na tor rzutu.",
 oracle:"Leczy rannego sojusznika o 12% jego maksymalnego życia. Gdy nie ma kogo leczyć, strzela.",
 ram:"Podpala miejsce startu i rusza szarżą. Podczas ataku zadaje o 35% większe obrażenia kontaktowe.",
 cinder:"Wyznacza poprzeczny pas trzech ognisk, które płoną przez 2,6 s.",
 ember:"Zbliża się i wypuszcza osiem iskier we wszystkich kierunkach. Przejdź między nimi.",
 eclipse:"Oznacza miejsce pod łowcą i rozpyla gaz odwracający sterowanie na 3 s.",
 weaver:"Rozciąga spowalniającą sieć na 3 s i jednocześnie strzela w wybranym kierunku.",
 reaper:"Posyła parę pocisków po przeciwnych łukach w stronę pozycji łowcy z chwili namierzania.",
 warden:"Wznosi barierę i wypuszcza duży pocisk. Zostaw sobie wolną drogę odwrotu.",
 ballista:"Wystrzeliwuje wąską salwę trzech szybkich bełtów z daleka.",
 regent:"Rozsyła rozszerzający się pierścień cierni. Pociski odbite od niego mogą trafić łowcę.",
 mini:"Strażnik dziesiątej fali. Strzela na wprost oraz po dwóch łukach jednocześnie.",
 boss:"Władca dwudziestej fali. Wysyła 11 pocisków dookoła i dwa po łuku. Poniżej połowy życia przyspiesza i zwiększa salwę do 16 pocisków."
};
const commonNames={stalker:"Wilczy tropiciel",wisp:"Błędny ognik",spitter:"Plujący jaszczur",brute:"Orkowy taran",mini:"Strażnik",boss:"Władca planszy"};
function cleanBestiary(data){
 const book={};
 for(const type of Object.keys(beastNotes)){
  const r=data?.[type];
  if(r&&Number.isInteger(r.stage)&&stages[r.stage]&&Number.isInteger(r.wave)&&r.wave>=1&&r.wave<=20&&Number.isFinite(r.hp)&&r.hp>0&&Number.isFinite(r.damage)&&r.damage>=0)
   book[type]={stage:r.stage,wave:r.wave,hp:r.hp,damage:r.damage};
 }
 return book
}
function discoverBeast(e){
 if(run.testOnly||!Object.hasOwn(beastNotes,e.type))return;
 const book=profile.bestiary??={};
 if(book[e.type])return;
 book[e.type]={stage:run.stage,wave:run.wave,hp:e.max,damage:e.damage};
 persistRPG();
}
function habitat(type){
 if(commonNames[type])return "Wszystkie krainy"+(type==="mini"?" · fala 10":type==="boss"?" · fala 20":type==="spitter"?" · od fali 2":type==="brute"?" · od fali 4":"");
 const parent=type==="shard"?"skeleton":type;
 const region=regionPools.findIndex(pool=>pool.includes(parent));
 return chapters[region].name+(region<6?" · także "+legacyStages[region].name:"")+(region<4?" · w Kniei Utraconych Dusz i Kniei Widm jako przywołanie":"")
}
function showBestiary(){
 if(!canManage())return;
 enterRPGState("inventory");
 const book=cleanBestiary(profile.bestiary),types=Object.keys(beastNotes).sort((a,b)=>Number(!!book[b])-Number(!!book[a]));
 const number=v=>v.toLocaleString("pl-PL",{maximumFractionDigits:1});
 const cards=types.map(type=>{
  const r=book[type];
  if(!r)return '<article class="unknown-beast"><b>?</b><span>Nieodkryta bestia · '+(Object.keys(beastNotes).indexOf(type)+1)+'</span></article>';
  const conf=enemyConfigs[type],stage=stages[r.stage],name=conf.label||commonNames[type];
  const late=lateFoes.findIndex(row=>row[0]===type);
  const portrait=late<0?'<canvas width="160" height="160" data-portrait="'+type+'"></canvas>':'<div class="late-face" style="background-position:'+((late%4)*100/3)+'% '+Math.floor(late/4)*50+'%"></div>';
  return '<article style="--ink:'+conf.col+'"><header>'+portrait+'<div><h3>'+name+'</h3><span>'+habitat(type)+'</span></div></header><p>'+beastNotes[type]+'</p><footer><small>Pierwsze zwycięstwo · '+(r.stage+1)+'. '+stage.name+' · fala '+r.wave+(type==="mini"||type==="boss"?' · '+stage[type]:'')+'</small><strong>♥ '+number(r.hp)+' HP　 ⚔ '+number(r.damage)+' obrażeń</strong></footer></article>'
 }).join("");
 panel('<div class="rpg-head"><div><h2 class="dialogtitle">Bestiariusz · '+Object.keys(book).length+'/'+types.length+'</h2><p class="dialogcopy">Od wersji 0.19 pokonaj bestię w wyprawie, by odkryć jej kartę. Życie i siła ataku przed redukcją przez pancerz dotyczą pierwszego pokonanego okazu. Rosną wraz z planszą i falą.</p></div><button class="btn secondary" id="bookHome">Obóz</button></div><div class="beast-grid">'+cards+'</div><button class="btn secondary" id="bookExit">Wróć do obozu</button>',true);
 buttonBind("bookHome",menu);buttonBind("bookExit",menu);
 function portraits(){
  screen.querySelectorAll("[data-portrait]").forEach(el=>{
   const type=el.dataset.portrait,s=paintedCast[type];if(!s)return;
   const c=el.getContext("2d");c.save();c.translate(80,150);paintActor(c,s,type==="shard"?95:144,0);c.restore()
  })
 }
 if(paintedCast.boss)portraits();else castAtlas.addEventListener("load",portraits,{once:true})
}

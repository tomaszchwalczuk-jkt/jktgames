"use strict";
const relicSlots=["weapon","helmet","armor","gloves","pants","boots"];
const relicSets={
 phoenix:{title:"Żar Feniksa",kind:"bow",color:"#ffad4c",row:0,
 names:["Łuk Odrodzenia","Hełm Feniksa","Kirys Słońca","Szpony Żaru","Nagolenniki Iskier","Buty Popiołu"],
 stats:{damage:3,rate:.035,hp:8},
 tiers:[["Podpalenie +12 obrażeń/s",{burn:12}],["Przebicie +1",{pierce:1}],["Szybkość ataku +15%",{rate:.15}],["Dodatkowy pocisk +1",{extra:1}],["Rozbłysk +100% mocy i drugie przebicie",{nova:1,pierce:1}]]},
 moon:{title:"Księżycowy Smok",kind:"staff",color:"#79eaff",row:1,
 names:["Kostur Zaćmienia","Korona Smoka","Pancerz Pełni","Chwyt Mrozu","Nagolenniki Nocy","Kroki Księżyca"],
 stats:{hp:15,move:.025,damage:2},
 tiers:[["Spowolnienie +1,5 s",{frost:1.5}],["Regeneracja +3 HP/s",{regen:3}],["Odbicie +1",{bounces:1}],["Naprowadzanie +1",{homing:1}],["Dodatkowy pocisk i +100 HP",{extra:1,hp:100}]]}
};
function relic(i){
 return i?.rarity===5&&typeof i.setId==="string"&&Object.hasOwn(relicSets,i.setId)?relicSets[i.setId]:null
}
function bindRelic(item,key){
 const set=relicSets[key];
 item.setId=key;item.name=set.names[relicSlots.indexOf(item.slot)];
 if(item.slot==="weapon")item.kind=set.kind;
 return item;
}
function bonusRelic(stage,level,rolled=[]){
 if(Math.random()>=.005)return null;
 const key=pick(Object.keys(relicSets)),set=relicSets[key];
 const missing=relicSlots.filter(slot=>![profile.inventory,rolled].some(list=>list.some(i=>i.slot===slot&&relic(i)===set)));
 const item=makeItem(pick(missing.length?missing:relicSlots),5,stage,set.kind);
 item.level=level;return bindRelic(item,key)
}
function setCount(set,replacement=null){
 return relicSlots.filter(slot=>relic(replacement?.slot===slot?replacement:equipped(slot))===set).length;
}
function addSetStats(s,replacement){
 const bonus={rate:0,extra:0,pierce:0,homing:0,bounces:0,nova:0};
 for(const set of Object.values(relicSets)){
  const count=setCount(set,replacement);
  for(const [,stats] of set.tiers.slice(0,Math.max(0,count-1)))
   for(const [key,value] of Object.entries(stats)){
    const target=Object.hasOwn(bonus,key)?bonus:s;
    target[key]+=value
   }
 }
 Object.assign(s,{extra:bonus.extra,pierce:bonus.pierce,homing:bonus.homing,bounces:bonus.bounces,nova:bonus.nova});
 return bonus.rate
}
function relicBook(catalogue=false){
 return '<details class="relic-book" '+(catalogue?'open':'')+'><summary>Zestawy mityczne · '+Object.values(relicSets).map(set=>set.title+' '+setCount(set)+'/6').join(' · ')+'</summary><p>Każdy przedmiot w łupie za zwycięstwo daje 0,5% szansy na dodatkową część. Najpierw wypadają brakujące części wylosowanego zestawu. Premie za założone części sumują się od 2 do 6.</p><div class="relic-cols">'+Object.entries(relicSets).map(([key,set])=>{
  const n=setCount(set);
  return '<section style="--shine:'+set.color+'"><strong>'+set.title+' · '+n+'/6</strong>'+(catalogue?'<p>Każda część · '+Object.entries(set.stats).map(([k,v])=>displayStat(k,v)).join(' · ')+'</p>':'')+'<div class="relic-grid">'+relicSlots.map((slot,j)=>{
   const on=relic(equipped(slot))===set,owned=profile.inventory.some(i=>i.slot===slot&&relic(i)===set);
   return '<span class="'+(on?'active':owned?'':'missing')+'" title="'+set.names[j]+'">'+gearArt(bindRelic({slot,level:catalogue?catalogueLevel:1,rarity:5},key),slot)+'<small>'+(on?'✓ ':owned?'◆ ':'')+(catalogue?set.names[j]:slots[slot].name)+'</small></span>'
  }).join('')+'</div>'+set.tiers.map(([label],j)=>'<div class="'+(n>=j+2?'active':'')+'">'+(n>=j+2?'✓ ':'◇ ')+(j+2)+'/6 · '+label+'</div>').join('')+'</section>'
 }).join('')+'</div><small>✓ Założone · ◆ W plecaku · '+(catalogue?'Bez oznaczenia · brak w kolekcji':'Przygaszone ikony oznaczają brakujące części.')+'</small></details>'
}
function relicChange(i){
 return Object.values(relicSets).map(set=>{
 const n=setCount(set),next=setCount(set,i);
 if(n===next&&relic(i)!==set)return "";
 const tier=set.tiers[Math.max(n,next)-2];
 return '<small style="color:'+set.color+'">'+set.title+' · '+n+'/6'+(n===next?'':' → '+next+'/6'+(tier?' · '+(next>n?'Zyskasz':'Utracisz')+' premię „'+tier[0]+'”':''))+'</small>'
 }).join('')
}
let equippedLights=[];
function relicGlow(c,p,scale){
 if(!equippedLights.length)return;
 c.save();c.translate(p.x,p.y);c.scale(scale,scale);
 for(const {color,n} of equippedLights){
  light(c,0,-12,38,color,.12+n*.028);
  for(let j=0;j<n+2;j++){
   const a=clock*2+j*2.4,x=Math.cos(a)*25,y=7-((clock*26+j*17)%58);
   const r=1.6+Math.sin(a*3);
   c.globalAlpha=.72;line(c,x-r,y,x+r,y,color,1);line(c,x,y-r*1.6,x,y+r*1.6,"#fff8df",1)
  }
 }
 c.restore()
}

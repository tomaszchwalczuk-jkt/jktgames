"use strict";
// 200 sequential expeditions in ten chapters; old stage IDs remain unchanged.
const CAMPAIGN_SIZE=200, CHAPTER_SIZE=20;
const chapters=[
 {name:"Dzikie Pogranicze",epithet:"Pogranicza",biome:0,color:"#99d5a5",icon:"🌿",boss:"Wartownik"},
 {name:"Królestwo Srebra",epithet:"Srebra",biome:1,color:"#9ed9ff",icon:"🏛",boss:"Kolos"},
 {name:"Kraina Żaru",epithet:"Żaru",biome:2,color:"#ffb988",icon:"🌋",boss:"Tytan"},
 {name:"Kryształowe Głębie",epithet:"Kryształów",biome:3,color:"#c1a9ff",icon:"💎",boss:"Łamacz"},
 {name:"Knieja Utraconych Dusz",epithet:"Dusz",biome:4,color:"#8de2d1",icon:"🌙",boss:"Widmo"},
 {name:"Korona Cieni",epithet:"Cieni",biome:5,color:"#ffa5bb",icon:"🏰",boss:"Strażnik"},
 {name:"Zapomniane Imperium",epithet:"Imperium",biome:1,color:"#baceff",icon:"🏛",boss:"Archont"},
 {name:"Piekielny Szlak",epithet:"Popiołu",biome:2,color:"#f5a37c",icon:"🌋",boss:"Demon Żaru"},
 {name:"Otchłań Wiecznej Nocy",epithet:"Otchłani",biome:3,color:"#c9a0ff",icon:"💎",boss:"Władca Otchłani"},
 {name:"Ostatnia Cytadela",epithet:"Zagłady",biome:5,color:"#ff93ad",icon:"🏰",boss:"Władca Nocy"}
];
const locations=["Przesmyk","Strażnica","Zrujnowana Brama","Grobowiec","Dziedziniec","Labirynt","Polana","Podziemia","Rozstaje","Kamienny Krąg","Twierdza","Ołtarz","Wąwóz","Opuszczona Wieża","Krypta","Sanktuarium","Próg","Sala Tronowa","Bastion","Serce"];
const legacyStages=[
 {name:"Szepczące Groble",subtitle:"Mokradła zapomnianych strażników",icon:"🌿",color:"#99d5a5",mini:"Dębowy Wartownik",boss:"Król Bagien"},
 {name:"Srebrne Ruiny",subtitle:"Opuszczone miasto zaklętych kamieni",icon:"🏛",color:"#9ed9ff",mini:"Srebrny Kolos",boss:"Władca Ruin"},
 {name:"Dolina Popiołu",subtitle:"Wulkaniczne pustkowia",icon:"🌋",color:"#ffb988",mini:"Popielny Rycerz",boss:"Tytan Żaru"},
 {name:"Kryształowa Otchłań",subtitle:"Jaskinie pod powierzchnią świata",icon:"💎",color:"#c1a9ff",mini:"Kryształowy Łamacz",boss:"Serce Otchłani"},
 {name:"Knieja Widm",subtitle:"Las, w którym nie wschodzi słońce",icon:"🌙",color:"#8de2d1",mini:"Widmowy Łowca",boss:"Cień Prastarego Dębu"},
 {name:"Cytadela Nocy",subtitle:"Twierdza królestwa cieni",icon:"🏰",color:"#ffa5bb",mini:"Czarny Strażnik",boss:"Władca Ciemności"}
];
const stages=Array.from({length:CAMPAIGN_SIZE},(_,i)=>{
 const chapter=Math.floor(i/CHAPTER_SIZE),within=i%CHAPTER_SIZE,theme=chapters[chapter];
 if(i<legacyStages.length)return {id:i,chapter,biome:i,...legacyStages[i]};
 const name=locations[within]+" "+theme.epithet;
 return {id:i,chapter,biome:theme.biome,name,subtitle:theme.name+" · sektor "+(within+1),icon:theme.icon,color:theme.color,
 mini:"Strażnik: "+name,boss:within===19?"Władca rozdziału: "+theme.name:theme.boss+" — "+name};
});
function stageDifficulty(stage){
 const n=Math.max(0,Math.min(CAMPAIGN_SIZE-1,Number(stage)||0));
 return {hp:1+n*.12+n*n*.00012,damage:1+n*.025+n*n*.000035,speed:Math.min(.24,n*.0014),attack:1/(1+n*.0014),extraEnemies:Math.floor(n/18),escort:Math.floor(n/40),gold:1+n*.032,xp:1+n*.028};
}
function stageVictoryBonus(stage){
 const s=stageDifficulty(stage);return {gold:Math.round(180*s.gold+stage*13),xp:Math.round(120*s.xp+stage*7)};
}
function stageDropLevels(stage){
 return {min:1+Math.floor(stage/20),max:Math.min(20,1+Math.floor(stage/10))};
}
function stageLootCount(stage,first){return (first?2:1)+Math.floor(stage/70)}
function stageBiome(stage){return stages[stage]?.biome??0}

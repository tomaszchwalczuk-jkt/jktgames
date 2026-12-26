"use strict";
(()=>{
 const arena=document.getElementById("gameframe"),button=document.getElementById("fullArena");
 let fallback=false,pending=false;
 const native=()=>document.fullscreenElement===arena||document.webkitFullscreenElement===arena;
 function sync(){
  const active=fallback||native();
  document.documentElement.classList.toggle("arena-open",active);
  arena.classList.toggle("expanded",active);
  button.setAttribute("aria-pressed",String(active));
  const title=active?"Wyjdź z pełnego ekranu":"Pełny ekran";
  button.title=title+" (F)";button.setAttribute("aria-label",title);
  button.textContent=active?"✕":"⛶";
  requestAnimationFrame(resize);
 }
 async function toggle(){
  if(pending)return;
  pending=true;button.blur();mouseMove.active=false;keys.clear();
  try{
   if(fallback)fallback=false;
   else if(native())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else{
    const enter=arena.requestFullscreen||arena.webkitRequestFullscreen;
    if(enter)await enter.call(arena);
    else fallback=true;
   }
  }catch{fallback=!native()}
  finally{pending=false;sync()}
 }
 for(const event of ["fullscreenchange","webkitfullscreenchange"])document.addEventListener(event,()=>{
  if(native())fallback=false;
  sync();
 });
 button.addEventListener("click",toggle);
 window.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.("input,textarea,select,[contenteditable=true]")||document.querySelector("dialog[open]"))return;
  const esc=e.key==="Escape"&&(fallback||native());
  if(!esc&&e.key.toLowerCase()!=="f")return;
  e.stopImmediatePropagation();
  if(esc&&native())return;
  e.preventDefault();if(!e.repeat)toggle()
 },true);
})();

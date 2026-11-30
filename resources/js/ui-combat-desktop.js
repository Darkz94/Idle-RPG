/* Modern desktop: relocate existing combat counters, preserving their identity. */
(() => {
  "use strict";
  function init(){
    const body=document.body, global=document.getElementById("global_content");
    const location=document.getElementById("location_div"),combat=document.getElementById("combat_div");
    const clear=document.getElementById("clear_count_div"),groups=document.getElementById("enemy_count_div");
    if(!global||!location||!combat||!clear||!groups)return;
    if(window.Capacitor?.isNativePlatform?.()||window.Capacitor?.getPlatform?.()==="android")return;
    const desktop=window.matchMedia("(min-width: 1101px)");
    const footer=document.createElement("div");footer.id="ui_combat_area_summary";
    footer.setAttribute("aria-label","Area combat progress");
    function sync(){
      const active=desktop.matches&&!body.classList.contains("ui-classic");
      if(active){
        if(footer.parentNode!==location){location.appendChild(footer);footer.append(clear,groups);}
        global.classList.add("ui-desktop-combat-summary");
      }else{
        if(footer.parentNode){combat.append(clear,groups);footer.remove();}
        global.classList.remove("ui-desktop-combat-summary");
      }
    }
    if(desktop.addEventListener)desktop.addEventListener("change",sync);else desktop.addListener(sync);
    new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:["class"]});
    sync();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

/* Phase 1 artwork: read existing inventory identities; no game or save writes. */
(() => {
  "use strict";
  const ROW=".inventory_item_control,.equipped_item_control";
  const norm=v=>typeof v==="string"?v.trim().toLowerCase():"";
  function componentKey(obj) {
    if(!obj||typeof obj!=="object"||Array.isArray(obj))return "";
    return JSON.stringify(Object.keys(obj).sort().map(k=>[k,obj[k]]));
  }
  function resolve(raw,name,items) {
    let key;
    try {key=JSON.parse(raw);}catch(_){return null;}
    if(!key||typeof key!=="object"||Array.isArray(key))return null;
    if(key.components) {
      const signature=componentKey(key.components);
      const match=items.find(x=>x.components&&componentKey(x.components)===signature);
      if(match)return match;
    }else if(typeof key.id==="string"){
      const match=items.find(x=>x.id===key.id);
      if(match)return match;
      // Legacy direct IDs for the three known component-built starter items.
      const legacy=items.find(x=>x.components&&x.name===key.id);
      if(legacy)return legacy;
    }
    return items.find(x=>x.exactNameFallback&&norm(x.name)===norm(name))||null;
  }
  function init() {
    const inventory=document.getElementById("inventory_content_div");
    if(!inventory)return;
    const root=new URL("assets/modern/",document.baseURI);
    let items=null,loading=null,scheduled=false;
    const images=new Map();
    const valid=x=>x&&typeof x.name==="string"&&/^[a-z0-9-]+\.png$/.test(x.file);
    function loadManifest(){
      if(loading||items)return;
      loading=fetch(new URL("item-manifest.json",root))
        .then(r=>{if(!r.ok)throw Error("manifest unavailable");return r.json();})
        .then(m=>{items=Array.isArray(m.items)?m.items.filter(valid):[];schedule();})
        .catch(()=>{items=[];});
    }
    function clear(row){
      row.removeAttribute("data-ui-art");
      row.style.removeProperty("--ui-item-art");
    }
    function preload(file){
      if(images.has(file))return;
      images.set(file,"loading");
      const img=new Image();
      img.onload=()=>{images.set(file,"ready");schedule();};
      img.onerror=()=>{images.set(file,"failed");schedule();};
      img.src=new URL("items/"+file,root).href;
    }
    function refresh(){
      scheduled=false;
      const classic=document.body.classList.contains("ui-classic");
      if(classic){for(const row of inventory.querySelectorAll("[data-ui-art]"))clear(row);return;}
      if(!items){loadManifest();return;}
      for(const row of inventory.querySelectorAll(ROW)){
        const entry=resolve(row.getAttribute("data-character_item"),row.querySelector(".item_name")?.textContent,items);
        if(!entry){clear(row);continue;}
        preload(entry.file);
        if(images.get(entry.file)!=="ready"){clear(row);continue;}
        if(row.getAttribute("data-ui-art")!==entry.file){
          row.setAttribute("data-ui-art",entry.file);
          row.style.setProperty("--ui-item-art",'url("'+new URL("items/"+entry.file,root).href+'")');
        }
      }
    }
    function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(refresh);}}
    new MutationObserver(schedule).observe(inventory,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["data-character_item"]});
    new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class"]});
    schedule();
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={resolve,componentKey};
  else if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
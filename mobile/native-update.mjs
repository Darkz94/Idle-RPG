import { Capacitor, registerPlugin } from "@capacitor/core";
const native=registerPlugin("IdleRpgUpdater");
if(Capacitor.getPlatform()==="android"){
function init(){
 const target=document.getElementById("options_choices");if(!target||document.getElementById("android_update_row"))return;
 const style=document.createElement("style");style.textContent='body.ui-classic #android_update_row{display:none} #android_update_row{padding:6px} #android_update_row button,#android_update_dialog button{background:#293139;color:#e5ddcc;border:1px solid #685439;border-radius:5px;padding:8px} #android_update_dialog{background:#1b2229;color:#e5ddcc;border:1px solid #685439;border-radius:9px;width:min(430px,85vw);max-height:80dvh;overflow:auto;padding:16px;font:14px/1.5 system-ui,sans-serif} #android_update_dialog::backdrop{background:#000a} #android_update_dialog h2{margin:0;color:#d4b478} #android_update_dialog progress{width:100%;accent-color:#d4b478} #android_update_dialog button:disabled{opacity:.5}';document.head.append(style);
 const row=document.createElement("div");row.id="android_update_row";row.className="options_choice";
 const checkButton=document.createElement("button");checkButton.type="button";checkButton.textContent="Check for Android updates";row.append(checkButton);target.prepend(row);
 const dialog=document.createElement("dialog");dialog.id="android_update_dialog";dialog.innerHTML='<h2>Idle RPG updates</h2><p role="status"></p><progress max="100" value="0" hidden></progress><p><button type="button" id="android_update_install" hidden>Download &amp; install</button> <button type="button" id="android_update_close">Close</button></p>';document.body.append(dialog);
 const status=dialog.querySelector('[role="status"]'),progress=dialog.querySelector("progress"),install=dialog.querySelector("#android_update_install"),close=dialog.querySelector("#android_update_close");
 let latest=null,busy=false;
 const modern=()=>!document.body.classList.contains("ui-classic");
 const show=()=>{if(modern()&&!dialog.open)dialog.showModal()};
 function lock(v){busy=v;close.disabled=v;install.disabled=v;checkButton.disabled=v}
 async function check(manual){
  if(busy||!modern())return;lock(true);latest=null;install.hidden=true;progress.hidden=true;status.textContent="Checking for updates…";if(manual)show();
  try{const r=await native.check();if(!r.compatible){status.textContent="This APK has a different signing key. Export your save before installing the permanently signed version from GitHub Releases."}
  else if(r.available){latest=r;status.textContent="Current: "+r.currentVersion+" · Available: "+r.availableVersion;install.hidden=false;show()}
  else status.textContent="You are up to date ("+r.currentVersion+").";
  }catch(e){status.textContent="Update check unavailable. You can continue playing offline."}finally{lock(false)}
 }
 checkButton.addEventListener("click",()=>check(true));close.addEventListener("click",()=>dialog.close());dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault()});
 native.addListener("progress",e=>{if(busy){progress.hidden=false;progress.value=Math.max(0,Math.min(100,Number(e.percent)||0));status.textContent="Downloading: "+progress.value+"%";}}).catch(()=>{});
 install.addEventListener("click",async()=>{if(busy||!latest)return;lock(true);progress.value=0;progress.hidden=false;
 try{if(typeof window.saveProgress!=="function")throw Error("Game not ready");window.saveProgress();status.textContent="Preparing verified update…";
 const r=await native.install({versionCode:latest.versionCode});status.textContent=r.permissionRequired?"Allow installs from Idle RPG in Android settings, return here, then tap Download & install again.":"Confirm the update in the Android installer. Your existing save should remain intact.";
 }catch(e){status.textContent="Update not installed. Check again or retry."}finally{lock(false)}});
 setTimeout(()=>check(false),3500);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
}

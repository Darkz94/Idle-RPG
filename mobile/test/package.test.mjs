import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,existsSync} from "node:fs";
import {join,dirname} from "node:path";
import {tmpdir} from "node:os";
import {stageWeb} from "../stage-web.mjs";
import {landscape} from "../configure-android.mjs";
import {classicScale, CLASSIC_CANVAS_HEIGHT} from "../android-layout.mjs";
test("landscape only, both rotations, idempotent",()=>{
 const xml='<manifest><activity android:name=".MainActivity" android:screenOrientation="portrait" android:exported="true"><intent-filter/></activity><activity android:name=".Other"/></manifest>';
 const actual=landscape(xml);
 assert.match(actual,/android:screenOrientation="sensorLandscape"/);
 assert.doesNotMatch(actual,/portrait/);
 assert.equal(landscape(actual),actual);
 assert.match(actual,/<activity android:name=".Other"\/>/);
 assert.throws(()=>landscape("<manifest/>"));
});
test("package identical bundle and artwork; Android viewport fitted; browser HTML unchanged; reject missing icons",()=>{
 const root=mkdtempSync(join(tmpdir(),"idle-rpg-")),out=join(root,"mobile","www"),icons=join(root,"mobile","icons");
 const put=(p,v="test")=>{mkdirSync(dirname(p),{recursive:true});writeFileSync(p,v)};
 try{
 const original='<head><link href="https://fonts.googleapis.com/icon?family=Material+Icons"><script src="resources/js/ui-modern.js?v=2" defer></script><script type="module" src="dist/bundle.js?version=v0.5.5.30-build4"></script></head><body onload = "prepareGame()"></body>';
 const viewport='<meta name="viewport" content="width=device-width, initial-scale=1">';
 const source=original.replace("<head>","<head>"+viewport);
 put(join(root,"index.html"),source);
 put(join(root,"mobile/android.css"),"android-only");
 put(join(root,"mobile/android-layout.mjs"),"export const staged=true;");
 put(join(root,"mobile/android-startup.js"),"startup guard");
 for(const p of ["style.css","ui-fantasy.css","help.html","changelog.html","favicon.ico","LICENSE","dist/bundle.js","locales/english.js","resources/js/ui-artwork.js","assets/modern/items/test.png"])put(join(root,p));
 put(join(root,"assets/modern/item-manifest.json"),JSON.stringify({items:[{file:"test.png"}]}));
 for(const p of ["iconfont/material-icons.css","iconfont/material-icons.woff2","iconfont/material-icons.woff","LICENSE"])put(join(icons,p));
 stageWeb(root,out,icons);
 assert.equal(readFileSync(join(root,"index.html"),"utf8"),source);
 assert.equal(readFileSync(join(out,"dist/bundle.js"),"utf8"),readFileSync(join(root,"dist/bundle.js"),"utf8"));
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-export\.js/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-update\.js/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-font\/material-icons\.css/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/content="width=1024, user-scalable=no"/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/dist\/bundle\.js\?version=v0\.5\.5\.30-build5/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android\.css\?v=19/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/<body class="ui-classic" onload = "prepareGame\(\)">/);
 assert.doesNotMatch(readFileSync(join(out,"index.html"),"utf8"),/resources\/js\/ui-modern\.js/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-startup\.js\?v=3/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-layout\.js\?v=6/);
 assert.equal(readFileSync(join(out,"android.css"),"utf8"),"android-only");
 assert.equal(readFileSync(join(out,"android-layout.js"),"utf8"),"export const staged=true;");
 assert.equal(readFileSync(join(out,"android-startup.js"),"utf8"),"startup guard");
 assert.ok(existsSync(join(out,"assets/modern/items/test.png")));
 assert.throws(()=>stageWeb(root,root,icons),/Unsafe/);
 rmSync(join(root,"assets/modern/items/test.png"));
 assert.throws(()=>stageWeb(root,out,icons),/Missing icon/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
test("Classic Android canvas fits phone width and height without enlarging",()=>{
 assert.equal(classicScale(2208,866),1);
 assert.equal(classicScale(2208,1000),1);
 assert.equal(classicScale(1024,1000),1016/2100);
 assert.equal(classicScale(1024,480),(1024-8)/2100);
 assert.equal(classicScale(4000,4000),1);
 assert.equal(classicScale(100,100),0.25);
 assert.equal(classicScale(Number.NaN,480),1);
 assert.throws(()=>classicScale(1024,480,0),/positive/);
 assert.throws(()=>classicScale(1024,480,1650,0),/positive/);
 assert.equal(CLASSIC_CANVAS_HEIGHT,806);
});

test("Classic Android uses layout zoom so dynamic skill rows remain visible",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 assert.match(css,/body\.ui-classic #main_content[\s\S]*zoom: var\(--android-classic-scale/);
 assert.doesNotMatch(css,/body\.ui-classic #main_content[\s\S]*transform: scale\(var\(--android-classic-scale/);
});

test("Android package uses Classic styling and retains the original fitted canvas",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 assert.match(css,/body\.ui-classic #main_content\s*\{[\s\S]*zoom: var\(--android-classic-scale/);
 assert.match(css,/body\.ui-classic #main_content\s*\{[\s\S]*width: 2100px/);
 assert.doesNotMatch(css,/body:not\(\.ui-classic\)/);
});

test("Android Classic gives inventory and text more screen space",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 assert.match(css,/body\.ui-classic #inventory_div\s*\{\s*width: 620px;[\s\S]*height: 374px;\s*top: 432px;/);
 assert.match(css,/body\.ui-classic #inventory_div\s*\{\s*position: absolute;/);
 assert.match(css,/body\.ui-classic #money_div\s*\{[\s\S]*min-height: 34px;[\s\S]*white-space: nowrap/);
 assert.match(css,/body\.ui-classic #inventory_content_div\s*\{[\s\S]*width: 610px;[\s\S]*height: 244px;[\s\S]*overflow-y: auto/);
 assert.match(css,/body\.ui-classic \.inventory_item_control,[\s\S]*width: 600px;[\s\S]*font-size: 22px/);
 assert.match(css,/body\.ui-classic #main_content\s*\{\s*font-size: 20px;/);
 assert.match(css,/body\.ui-classic #inventory_sorting_div\s*\{[\s\S]*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
 assert.match(css,/body\.ui-classic #inventory_control_div\s*\{[\s\S]*grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/);
 assert.match(css,/body\.ui-classic #message_log_div\s*\{[\s\S]*width: 650px;[\s\S]*height: 760px/);
 assert.match(css,/android-log-collapsed/);
 assert.match(css,/body\.ui-classic #character_stats_div\s*\{[\s\S]*font-size: 20px/);
 assert.match(css,/body\.ui-classic #character_stats_div \.grid_container\s*\{[\s\S]*width: 600px;[\s\S]*grid-template-columns: 300px 300px/);
 assert.match(css,/body\.ui-classic #character_stats_div \.stat_slot_div\s*\{[\s\S]*display: flex;[\s\S]*width: 300px/);
 assert.match(css,/body\.ui-classic #character_equipment_div \.grid_container\s*\{[\s\S]*width: 600px;[\s\S]*grid-template-columns: 300px 300px/);
 assert.match(css,/body\.ui-classic #character_equipment_div \.equipment_slot_div,[\s\S]*min-height: 42px;[\s\S]*font-size: 20px/);
});

test("Android Classic status bars share aligned rows without overflowing the Hero panel",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 assert.match(css,/body\.ui-classic #basic_character_info_div \.character_bar_parent_div\s*\{[\s\S]*left: 30px;[\s\S]*width: 500px;[\s\S]*height: 22px;[\s\S]*margin: 0;/);
 for(const [id,top] of [["character_xp_div",31],["character_stamina_div",57],["character_mana_div",83],["character_health_div",109]]) {
  assert.match(css,new RegExp(`body\\.ui-classic #${id}\\s*\\{\\s*top: ${top}px;\\s*\\}`));
 }
 assert.match(css,/body\.ui-classic #character_healthbar_max,[\s\S]*width: 100%;[\s\S]*height: 22px;[\s\S]*margin: 0;[\s\S]*padding: 0;/);
 assert.match(css,/body\.ui-classic #character_health_value,[\s\S]*width: 100%;[\s\S]*height: 22px;[\s\S]*text-align: center/);
});

test("Android Classic reserves separate readable rows for panel content and controls",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 assert.match(css,/body\.ui-classic #character_control_div\s*\{[\s\S]*display: grid;[\s\S]*grid-template-columns: repeat\(3/);
 assert.match(css,/body\.ui-classic #inventory_combat_switch_selection\s*\{[\s\S]*top: 393px;/);
 assert.match(css,/body\.ui-classic #location_description_div\s*\{[\s\S]*height: 245px;[\s\S]*overflow-y: auto/);
 assert.match(css,/body\.ui-classic #skill_list\s*\{[\s\S]*height: 210px;[\s\S]*overflow-y: auto/);
 assert.match(css,/body\.ui-classic #skill_sorting_buttons\s*\{[\s\S]*bottom: 38px;[\s\S]*height: 34px/);
 assert.match(css,/body\.ui-classic #skill_and_stance_control_div\s*\{[\s\S]*bottom: 1px;[\s\S]*height: 38px/);
 assert.match(css,/body\.ui-classic #skill_hiding_div\s*\{[\s\S]*white-space: nowrap;[\s\S]*overflow: hidden/);
 assert.match(css,/body\.ui-classic \.skill_sorting_button\s*\{[\s\S]*font-size: 16px;[\s\S]*text-overflow: ellipsis/);
 assert.match(css,/body\.ui-classic #message_box_div\s*\{[\s\S]*height: 604px;/);
 assert.match(css,/body\.ui-classic #message_controls\s*\{[\s\S]*display: grid;[\s\S]*grid-template-columns: repeat\(3/);
 assert.match(css,/body\.ui-classic #message_box_div \.message_common\s*\{[\s\S]*width: fit-content;[\s\S]*max-width: 630px;[\s\S]*margin-left: auto;[\s\S]*font-size: 26px;[\s\S]*line-height: 1\.3/);
 assert.match(css,/body\.ui-classic #message_box_div \.message_notification,[\s\S]*font-size: 26px/);
 assert.match(css,/body\.ui-classic #character_effects\s*\{[\s\S]*top: 181px;[\s\S]*width: 600px;[\s\S]*height: 22px/);
});

test("Android message panel has an accessible collapsed drawer toggle",()=>{
 const layout=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android-layout.mjs"),"utf8");
 assert.match(layout,/android_message_toggle/);
 assert.match(layout,/aria-expanded/);
 assert.match(layout,/android-log-collapsed/);
});

test("Android touch popups are moved beside the touch and clamped to the viewport",()=>{
 const layout=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android-layout.mjs"),"utf8");
 assert.match(layout,/document\.addEventListener\("touchstart"/);
 assert.match(layout,/tooltipSelector/);
 assert.match(layout,/viewportWidth - width - gutter/);
 assert.match(layout,/viewportHeight - height - gutter/);
 assert.match(layout,/tooltip\.style\.maxHeight/);
});

test("Android update checks remain available in Classic UI",()=>{
 const updater=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","native-update.mjs"),"utf8");
 assert.doesNotMatch(updater,/body\.ui-classic #android_update_row/);
 assert.doesNotMatch(updater,/!modern\(\)/);
 assert.match(updater,/const show=\(\)=>\{if\(!dialog\.open\)/);
});

test("Android Play stays hidden until ready and offers a reload if startup stalls",()=>{
 const dir=dirname(new URL(import.meta.url).pathname);
 const css=readFileSync(join(dir,"..","android.css"),"utf8");
 const startup=readFileSync(join(dir,"..","android-startup.js"),"utf8");
 assert.match(css,/#loading_screen_play_button:not\(\.fade_in\)[\s\S]*display: none !important/);
 assert.match(css,/#loading_screen_play_button\.fade_in[\s\S]*touch-action: manipulation/);
 assert.match(css,/#loading_screen\[style\*="visibility: hidden"\] #loading_screen_play_button[\s\S]*visibility: hidden !important/);
 assert.match(startup,/const timeoutMs = 20000/);
 assert.match(startup,/Startup stopped:/);
 assert.match(startup,/unhandledrejection/);
 assert.match(startup,/game bundle did not report a loading step/);
 assert.match(startup,/window\.location\.reload\(\)/);
});

test("offline catch-up overlay blocks accidental taps and shows progress",()=>{
 const root=dirname(new URL(import.meta.url).pathname);
 const css=readFileSync(join(root,"..","android.css"),"utf8");
 const main=readFileSync(join(root,"..","..","src","main.js"),"utf8");
 assert.match(css,/\.offline-catchup-overlay\s*\{[\s\S]*position: fixed;[\s\S]*inset: 0;[\s\S]*pointer-events: all;/);
 assert.match(main,/Catching up game progress…/);
 assert.match(main,/offline_catchup_overlay/);
});

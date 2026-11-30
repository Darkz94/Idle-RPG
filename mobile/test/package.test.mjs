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
 const original='<head><link href="https://fonts.googleapis.com/icon?family=Material+Icons"></head>';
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
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android\.css\?v=8/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-startup\.js\?v=2/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-layout\.js\?v=2/);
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
 assert.equal(classicScale(1658,866),1);
 assert.equal(classicScale(1024,1000),1016/1650);
 assert.equal(classicScale(1024,480),(480-52-8)/806);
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

test("Android typography grows only Modern UI text and compact controls",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 const readability=css.split("/* Android Modern UI readability pass.").at(-1);
 assert.match(css,/body:not\(\.ui-classic\) #main_content\s*\{\s*font-size: 17px;/);
 assert.match(css,/body:not\(\.ui-classic\) #inventory_content_div \.inventory_item_control[\s\S]*min-height: 44px/);
 assert.match(css,/body:not\(\.ui-classic\) #character_stats_div \.stat_slot_div\s*\{\s*height: 32px/);
 assert.match(css,/body:not\(\.ui-classic\) #skill_list \.skill_bar_text\s*\{\s*min-height: 34px/);
 assert.doesNotMatch(css,/body\.ui-classic[^}]*font-size:/);
 assert.doesNotMatch(readability,/body:not\(\.ui-classic\) #(?:journal_div|skills_and_stances_div|message_log_div)\s*\{[^}]*height:/);
});

test("Android Modern Hero and inventory use the compact responsive layout",()=>{
 const css=readFileSync(join(dirname(new URL(import.meta.url).pathname),"..","android.css"),"utf8");
 const compact=css.split("/* Compact Android Modern Hero/inventory layout.").at(-1);
 assert.match(css,/body:not\(\.ui-classic\) #basic_character_info_div\s*\{[\s\S]*height: 98px/);
 assert.match(css,/body:not\(\.ui-classic\) #character_xp_div \{ left: 8px; top: 29px; \}/);
 assert.match(css,/body:not\(\.ui-classic\) #character_stamina_div \{ right: 8px; top: 29px; \}/);
 assert.match(css,/body:not\(\.ui-classic\) #inventory_content_div \.inventory_item_control,[\s\S]*display: flex/);
 assert.match(css,/body:not\(\.ui-classic\) #inventory_content_div \.item_additional_content\s*\{[\s\S]*white-space: nowrap/);
 assert.match(css,/body:not\(\.ui-classic\) #bottom_panel_div \{ height: 40px; \}/);
 assert.doesNotMatch(compact,/body\.ui-classic/);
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

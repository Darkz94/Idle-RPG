import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,existsSync} from "node:fs";
import {join,dirname} from "node:path";
import {tmpdir} from "node:os";
import {stageWeb} from "../stage-web.mjs";
import {landscape} from "../configure-android.mjs";
test("landscape only, both rotations, idempotent",()=>{
 const xml='<manifest><activity android:name=".MainActivity" android:screenOrientation="portrait" android:exported="true"><intent-filter/></activity><activity android:name=".Other"/></manifest>';
 const actual=landscape(xml);
 assert.match(actual,/android:screenOrientation="sensorLandscape"/);
 assert.doesNotMatch(actual,/portrait/);
 assert.equal(landscape(actual),actual);
 assert.match(actual,/<activity android:name=".Other"\/>/);
 assert.throws(()=>landscape("<manifest/>"));
});
test("package identical bundle and artwork; browser HTML unchanged; reject missing icons",()=>{
 const root=mkdtempSync(join(tmpdir(),"idle-rpg-")),out=join(root,"mobile","www"),icons=join(root,"mobile","icons");
 const put=(p,v="test")=>{mkdirSync(dirname(p),{recursive:true});writeFileSync(p,v)};
 try{
 const original='<head><link href="https://fonts.googleapis.com/icon?family=Material+Icons"></head>';
 put(join(root,"index.html"),original);
 for(const p of ["style.css","ui-fantasy.css","help.html","changelog.html","favicon.ico","LICENSE","dist/bundle.js","locales/english.js","resources/js/ui-artwork.js","assets/modern/items/test.png"])put(join(root,p));
 put(join(root,"assets/modern/item-manifest.json"),JSON.stringify({items:[{file:"test.png"}]}));
 for(const p of ["iconfont/material-icons.css","iconfont/material-icons.woff2","iconfont/material-icons.woff","LICENSE"])put(join(icons,p));
 stageWeb(root,out,icons);
 assert.equal(readFileSync(join(root,"index.html"),"utf8"),original);
 assert.equal(readFileSync(join(out,"dist/bundle.js"),"utf8"),readFileSync(join(root,"dist/bundle.js"),"utf8"));
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-export\.js/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-update\.js/);
 assert.match(readFileSync(join(out,"index.html"),"utf8"),/android-font\/material-icons\.css/);
 assert.ok(existsSync(join(out,"assets/modern/items/test.png")));
 assert.throws(()=>stageWeb(root,root,icons),/Unsafe/);
 rmSync(join(root,"assets/modern/items/test.png"));
 assert.throws(()=>stageWeb(root,out,icons),/Missing icon/);
 }finally{rmSync(root,{recursive:true,force:true});}
});

import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
export function landscape(xml){
  let count=0;
  const next=xml.replace(/<activity\b[^>]*>/g,tag=>{
    if(!/android:name\s*=\s*"(?:\.MainActivity|com\.darkz94\.idlerpg\.MainActivity)"/.test(tag))return tag;
    count++;
    return tag.replace(/\s+android:screenOrientation\s*=\s*"[^"]*"/g,"").replace(/>$/,' android:screenOrientation="sensorLandscape">');
  });
  if(count!==1)throw Error("Expected exactly one MainActivity");
  return next;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const manifest="android/app/src/main/AndroidManifest.xml";
  writeFileSync(manifest,landscape(readFileSync(manifest,"utf8")));
  const path="android/app/build.gradle",gradle=readFileSync(path,"utf8");
  const code=Number(process.env.GITHUB_RUN_NUMBER||1);
  const version=readFileSync("../index.html","utf8").match(/dist\/bundle\.js\?version=v?([0-9.]+)/)?.[1];
  if(!Number.isSafeInteger(code)||code<1||code>2100000000||!version||!/versionCode\s+\d+/.test(gradle)||!/versionName\s+"[^"]+"/.test(gradle))throw Error("Version anchors missing");
  writeFileSync(path,gradle.replace(/versionCode\s+\d+/,"versionCode "+code).replace(/versionName\s+"[^"]+"/,'versionName "'+version+'-android.'+code+'"'));
}

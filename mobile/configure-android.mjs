import {readFileSync,writeFileSync,cpSync,mkdirSync} from "node:fs";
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
  let xml=landscape(readFileSync(manifest,"utf8"));
  if(!xml.includes("android.permission.REQUEST_INSTALL_PACKAGES"))xml=xml.replace(/<application\b/,'<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <application');
  if(!xml.includes('android:name=".UpdateFileProvider"'))xml=xml.replace("</application>",'<provider android:name=".UpdateFileProvider" android:authorities="${applicationId}.updates" android:exported="false" android:grantUriPermissions="true"><meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/update_paths" /></provider>\n    </application>');
  writeFileSync(manifest,xml);
  const javaDir="android/app/src/main/java/com/darkz94/idlerpg";
  mkdirSync(javaDir,{recursive:true}); cpSync("native/java",javaDir,{recursive:true});
  mkdirSync("android/app/src/main/res/xml",{recursive:true});
  cpSync("native/update_paths.xml","android/app/src/main/res/xml/update_paths.xml");
  const path="android/app/build.gradle",gradle=readFileSync(path,"utf8");
  const code=Number(process.env.GITHUB_RUN_NUMBER||1);
  const version=readFileSync("../index.html","utf8").match(/dist\/bundle\.js\?version=v?([0-9.]+)/)?.[1];
  if(!Number.isSafeInteger(code)||code<1||code>2100000000||!version||!/versionCode\s+\d+/.test(gradle)||!/versionName\s+"[^"]+"/.test(gradle))throw Error("Version anchors missing");
  writeFileSync(path,gradle.replace(/versionCode\s+\d+/,"versionCode "+code).replace(/versionName\s+"[^"]+"/,'versionName "'+version+'-android.'+code+'"'));
}

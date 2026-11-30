import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const script=fileURLToPath(new URL("../release-metadata.mjs",import.meta.url));
test("release metadata binds exact APK, package, signer and version",()=>{
 const dir=mkdtempSync(join(tmpdir(),"idle-rpg-release-"));
 try{
  mkdirSync(join(dir,"output"));const bytes=Buffer.from("APK fixture");
  const run=(badging,code="5",cert="a".repeat(64),apkName=`Idle-RPG-Android-v0.5.5.30-android.${code}.apk`)=>{writeFileSync(join(dir,"output",apkName),bytes);writeFileSync(join(dir,"badging.txt"),badging);return spawnSync(process.execPath,[script,"badging.txt"],{cwd:dir,env:{...process.env,GITHUB_RUN_NUMBER:code,CERT_SHA256:cert,APK_NAME:apkName},encoding:"utf8"})};
  const valid="package: name='com.darkz94.idlerpg' versionCode='5' versionName='0.5.5.30-android.5'";
  assert.equal(run(valid).status,0);
  const meta=JSON.parse(readFileSync(join(dir,"output","idle-rpg-update.json"),"utf8"));
  assert.equal(meta.sha256,createHash("sha256").update(bytes).digest("hex"));
  assert.equal(meta.size,bytes.length);assert.equal(meta.versionCode,5);assert.equal(meta.certificateSha256,"a".repeat(64));
  assert.equal(meta.apkFileName,"Idle-RPG-Android-v0.5.5.30-android.5.apk");
  assert.notEqual(run(valid.replace("com.darkz94.idlerpg","other.app")).status,0);
  assert.notEqual(run(valid,"6").status,0);
  assert.notEqual(run(valid,"5","invalid").status,0);
  assert.notEqual(run(valid,"5","a".repeat(64),"Idle-RPG-Android.apk").status,0);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

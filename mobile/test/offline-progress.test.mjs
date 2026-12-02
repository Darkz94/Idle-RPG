import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {formatOfflineProgress, getOfflineProgressSeconds, MAX_OFFLINE_PROGRESS_SECONDS, OFFLINE_CATCHUP_BATCH_TICKS} from "../../src/offline_progress.mjs";

test("offline elapsed time is safe for missing, future, and fractional timestamps",()=>{
 assert.equal(getOfflineProgressSeconds(undefined,10_000),0);
 assert.equal(getOfflineProgressSeconds(0,10_000),0);
 assert.equal(getOfflineProgressSeconds(12_000,10_000),0);
 assert.equal(getOfflineProgressSeconds(10_000,11_999),1);
 assert.equal(getOfflineProgressSeconds(10_000,10_999),0);
});

test("offline replay is capped, batched and shown in a readable duration",()=>{
 assert.equal(getOfflineProgressSeconds(1_000,MAX_OFFLINE_PROGRESS_SECONDS*1000+61_000),MAX_OFFLINE_PROGRESS_SECONDS);
 assert.equal(formatOfflineProgress(8*60*60),"8h 0m");
 assert.equal(formatOfflineProgress(75*60),"1h 15m");
 assert.equal(formatOfflineProgress(90),"1m");
 assert.equal(formatOfflineProgress(0),"0s");
 assert.equal(OFFLINE_CATCHUP_BATCH_TICKS,600);
});

test("offline catch-up is Android-only, skips combat and reuses batched ticks",()=>{
 const root=fileURLToPath(new URL("../..",import.meta.url));
 const main=readFileSync(`${root}/src/main.js`,"utf8");
 const startup=readFileSync(`${root}/mobile/android-startup.js`,"utf8");
 const bundle=readFileSync(`${root}/dist/bundle.js`,"utf8");
 assert.match(startup,/window\.__IDLERPG_ANDROID_APP__ = true/);
 assert.match(main,/allowOfflineCatchup && window\.__IDLERPG_ANDROID_APP__/);
 assert.match(main,/elapsedSeconds > 0 && current_location\?\.parent_location/);
 assert.match(main,/offline_catchup_ticks_remaining > 0 \? 0/);
 assert.match(main,/OFFLINE_CATCHUP_BATCH_TICKS/);
 assert.match(main,/if\(!is_offline_catchup_tick && !didDetectOfflineGap && save_counter >= save_period\*tickrate\)/);
 assert.match(main,/if\(!is_offline_catchup_tick && !didDetectOfflineGap && backup_counter >= backup_period\*tickrate\)/);
 assert.match(main,/importedSave\.saved_at_epoch = Date\.now\(\)/);
 assert.match(bundle,/Offline progress applied/);
 assert.match(bundle,/saved_at_epoch/);
});

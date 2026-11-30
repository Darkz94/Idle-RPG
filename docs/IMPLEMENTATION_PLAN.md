# Idle-RPG modernisation roadmap

Baseline: imported **Yet Another Idle RPG v0.5.5.30**, source commit
\`e3356432ad5112f30842cfe6a6b5c3a4ced77de9\`.
Original project: https://github.com/miktaew/yet-another-idle-rpg
License: MIT (retain original \`LICENSE\` and original author attribution).

This document describes **planned enhancements**, not current game features.

## Non-negotiable compatibility rules

- Do not rename/remove legacy save keys (\`save data\`, \`backup save\` and dev equivalents).
- Do not re-identify existing inventory keys, item IDs, skill IDs, quest IDs, location IDs or recipe IDs.
- Preserve save load migrations and the existing version comparison paths.
- Never grant offline drops/XP/combat achievements without the same constraints as online play.
- **Protect the original gameplay balance in every release.** Do not change existing character, enemy or equipment stats, XP curves, skill milestones, bonuses, rewards, combat formulas, drop/gathering rates, crafting requirements, timings, prices, earnings or unlock requirements without explicit prior player approval. Prefer read-only UI and quality-of-life improvements.
- Do not reintroduce activity queues or smart activity automation unless explicitly requested.
- All new visual work is Modern UI only. Preserve the existing Classic UI appearance, controls and functionality.
- Ship large gameplay systems behind default-off feature flags and enable gradually.
- Add schema-versioned optional save namespaces; treat missing fields as defaults.
- Before each release, snapshot/export an old save and verify import, save, reload, and rollback.
- Do not call visual changes "fully tested" until the game has been browser-tested.

## Sequenced priorities

### P0 — Presentation and reliability groundwork

1. **UI foundation (first increment):** optional modern theme, maintain classic toggle,
   clearer item-category glyphs, mobile section navigation, reduced motion support.
   Implemented through \`ui-modern.css\`, \`resources/js/ui-modern.js\`, and stylesheet/script links in \`index.html\`.
   UI preference is separately stored in \`idle-rpg.ui.v1\`; **the game save is untouched**.
2. Test desktop and 360/390/768 px mobile views for the Village, equipment,
   combat, inventory, craft and trade overlays, quest interactions, exports/imports,
   tooltip visibility and tab switching.
3. Establish build reproducibility, a browser smoke test, UI regression snapshots,
   performance memory baseline, and save-file fixtures.
4. Make the layout responsive beyond the initial tab-based layout; replace rigid
   positioning component by component, never all at once.

**Acceptance:** old saves still load identically; "Classic UI" reverts presentation;
mobile tabs expose all core screens; no console errors or dropped clicks.

### P1 — High-value player experience

5. **Inventory icon system:** introduce stable icon registry keyed by item ID/category,
   128px transparent source art, suitable fallbacks and rarity colour.
   Add item compare, filters, sort and pinning without changing inventory data.
6. **Activity queues and smart automation — REMOVED:** the trial was not functional in the live game according to player feedback and does not fit the existing gameplay. Do not develop further.

7. **Skill UI:** retain modern bar styling and existing hover tooltips; no duplicate details row or popup. Preserve all original values and formulas.

8. **Crafting UX:** recipe dependency graph, material deficits, batch preview,
   quality comparisons and suggested gathering locations. Keep the current recipe
   IDs and calculations unchanged.
9. **Combat UX:** optional saved equipment/stance loadouts, swap restrictions,
   DPS/accuracy summary and death explanations. Equipment changes must still use
   the engine's equip validation.

**Acceptance:** normal manual gameplay and progression yield the same results as baseline.

### P2 — Content and progression

New content and rewards require explicit prior player approval; existing stats and formulas must remain unchanged.

10. **Exploration map:** render a map from existing \`locations\` and connected edges.
    Locked locations remain hidden/unknown. Path weights use existing travel times;
    map click must call existing travel API.
11. **NPC, quest and rare encounter additions:** new quest lines and optional
    event tables. Reuse \`Quest\`, \`QuestTask\`, reward processing and quest
    availability checks. Avoid repeating one-time awards on loading.
12. **Upgradeable home/workshop:** opt-in housing upgrades requiring money,
    recipe materials and existing location unlock. Define monotonic upgrade levels,
    serverless local save metadata, previews and resource deductions in one
    transaction; preserve existing bed/storage/crafting access.
13. **Skill milestones:** display the existing milestones only; any changed or added rewards require explicit prior approval.

**Acceptance:** locations/quests stay reachable, rewards cannot be claimed twice,
and resource deductions cannot duplicate items.

### P3 — Offline simulation and long-session stability

14. **Offline progression:** report-only initially. Any additional reward simulation or changes to progression require explicit prior approval and must preserve the original reward and time rules.
15. **Performance:** reproduce and profile long-session memory reports; cap
    event-log DOM growth, batch UI updates, avoid unnecessary repaint/reflow,
    and verify no ever-growing listeners/timers.
16. **Save reliability:** add validated staged writes, rolling backup exports,
    save migration fixtures, and clear restore options. Never corrupt the primary
    save on parse/migration failure.

**Acceptance:** old save round trip matches XP, items, equipment, location,
quests and currencies; no offline duplication or excessive time acceleration;
long idle runs remain bounded in memory.

## Implementation files / safe touch points

| Feature | Main source modules |
| --- | --- |
| UI and mobile | \`index.html\`, \`style.css\`, \`src/display.js\` |
| Inventory | \`src/items.js\`, \`src/inventory.js\`, \`src/display.js\` |
| Activities (reference only) | \`src/activities.js\`, \`src/main.js\`, \`src/locations.js\` |
| Skills | \`src/skills.js\`, \`src/character.js\`, \`src/display.js\` |
| Crafting | \`src/crafting_recipes.js\`, \`src/crafting_component_filling.js\` |
| Map | \`src/locations.js\`, \`src/pathfinding.js\` |
| Combat | \`src/character.js\`, \`src/combat_stances.js\`, \`src/main.js\` |
| Story | \`src/dialogues.js\`, \`src/quests.js\`, \`src/enemies.js\` |
| Housing | \`src/locations.js\`, \`src/storage.js\`, \`src/main.js\` |
| Offline/save | \`src/main.js\`, \`src/game_time.js\`, \`src/verifier.js\` |

## Rollout procedure

1. Capture a clean upstream snapshot and one current gameplay save.
2. Add one independently testable feature.
3. Test load/migration, gameplay invariants and mobile/desktop presentation.
4. Ship via a normal GitHub commit; retain simple rollback point.
5. Observe issues before beginning the next system.

**Current scope (30 November 2026):** P0 UI foundation, inventory search and quality filtering, read-only equipment comparison and merchant layout improvements are shipped. The trial activity queue has been removed at the player's request. All 37 original src/dist files were verified byte-identical to the initial import. Modern skill bars are retained; the redundant details row and popup have been removed at player request because native hover tooltips already show the information. Native auto-use has explicit ON/OFF labels. The player approved the 12 starter inventory artworks and reprioritised the Modern-only art overhaul. The starter artwork and fantasy palette are shipped; remaining inventory and UI artwork is next, before crafting. Landscape-only Android packaging, permanent signing and the native updater are active. CI run 46309351517 compiled, signed and verified Android build 6, but physical-device validation then exposed a regression: the Classic width-only transform extended the lower dashboard under the footer and dynamically added activity skills did not appear. Commit ffc7a713 replaces it with width-and-height-aware layout zoom, moves Android safe-area padding to the root view and adds regression coverage. CI run 46344564467 compiled, signed, verified and published Android build 7. Physical-device validation of the repaired skill panel and safe-area fit is pending. Modern desktop combat now places the live clear and enemy-group counters in the location panel and scrolls enemies independently; fixture validation passed.


## Progress update — inventory increment

- A read-only inventory name search and item-quality filter are added through `resources/js/ui-inventory.js`.
- Item categories receive clearer names-based glyphs and quality tiers receive visible border accents.
- Filters do not touch player inventory records and reset automatically in Classic UI mode.
- Further item artwork, comparison, and the rest of P1 are still pending.


## UI layout repair — November 2026 (v2)

The first modern theme used legacy fixed-position panel coordinates. A real
1694 px desktop screenshot demonstrated overflowing character stats, fragmented
quest/skill tabs, and cramped item lists.

Repair implemented in \`ui-layout.css\`, loaded after \`ui-modern.css\`:

- >= 1521 px: four spaced lanes for hero, world, journal/skills and activity log.
- 1101–1520 px: three lanes and an event log beneath the dashboard.
- <= 1100 px: tabbed mobile/small-laptop layout without panel collisions.
- Character status labels align with their own bars, stats have sufficient height,
  and the stats/equipment/tools switch remains inside its panel.
- Inventory search, sorting and category filters receive independent fixed positions
  and appropriate scrolling space.
- Journal and skill tabs use compact flex control rows rather than wrapping.
- Combat zones retain the engine-controlled \`--actions_div_top\` location transitions.
- Classic UI bypasses the new layout stylesheet entirely.
- No logic, game save, data, or upstream README change is part of this repair.

**Validation required:** open GitHub Pages on desktop and phone; test a normal
Village, a combat zone, inventory/combat switching, trading, equipment tabs,
quests, skills, save export/import and the Classic UI toggle. Source-level
checks alone cannot guarantee browser-perfect layout.


## Maintained development record — revision 2.4, 30 November 2026

The editable Word companion is [Idle-RPG-Development-Roadmap.docx](Idle-RPG-Development-Roadmap.docx).
Keep both documents synchronized after every development increment.

| Commit | Change | Status / validation |
| --- | --- | --- |
| a2a618d | Original game import | Complete; verified identical 60-file tree |
| 932e933 | Modern theme and mobile tabs | Shipped; full browser coverage pending |
| bf87091 | Restore original README | Complete; exact original blob |
| 3d1889a | Inventory search and quality filters | Shipped; simulated filter tests passed |
| f862090 | Repair overlapping layout | Shipped; improved desktop appearance confirmed by screenshot |
| 58f7d57 | UI 1.3 dashboard and collapsible events | Reverted after browser layout regression |
| be77f12 | Restore prior working modern layout | Shipped; working layout confirmed by subsequent screenshot |
| d627806 | Compact desktop viewport fit | Shipped; targets width >= 1521px, height >= 720px; representative layout tests reported, full game validation pending |
| 786c5d0 | Move theme toggle and separate footer links | Shipped; source checks passed, live appearance pending |
| 2154f9f | Read-only same-slot equipment comparison and rarity boundary corrections | Shipped; simulated DOM and boundary tests passed; live validation pending |
| 7f040e4 | Modern merchant layout and transaction controls | Shipped; source and change-scope checks passed; live validation pending |
| a58f00d | Optional timed same-location activity queue | REMOVED; 16 simulated checks passed, but player reported no working activity options in the live game |
| f36e52a | Remove activity queue and restore pre-queue UI | Source rollback; original engine and bundle unchanged; live confirmation pending |
| 4fa8c34 | Read-only skill cards and existing milestone details | Bar styling retained; duplicate details removed in 5cb2e7d |
| 5cb2e7d | Remove duplicate skill details and milestone row | Source scope verified; native hover tooltips retained |
| 7dee366 | Explicit Auto ON/OFF labels and colours | CSS-only; native active class retained; live validation pending |
| 8052666 / 4150f52 | Modern-only fantasy palette and 12 approved starter item icons | Shipped; 12 PNG hashes verified, 10 mapping/style checks passed, all 37 original engine/bundle files identical; live validation pending |
| b9e366b | Capacitor Android packaging and landscape-only APK workflow | Configured; source/simulated checks passed; compilation and device validation pending |
| a573a2c6 | Android loading and logical viewport fit | Android build 5 signed, verified and published; device screenshots confirmed the loading fix but exposed remaining system-bar overlap and Classic horizontal scrolling |
| de51ba55 / fe71ea44 | Android Modern safe area and Classic width fit | Android build 6 compiled, signed, verified and published in run 46309351517; physical-device recheck pending |
| ffc7a713 / bfb917f0 | Restore Android Classic activity skills and full-height fit | Android build 7 compiled, signed, verified and published in run 46344564467; device recheck pending |

### Next actions

Android priority: install signed Android build 7 over build 6. Start an activity and confirm the Classic activity-skill category and bars appear and update; confirm the full Classic canvas stays above the footer without page scrolling and Modern tabs respond below the status bar. Also verify both landscape rotations, save retention, offline startup and footer controls. Keep the permanent key backup secure and unchanged.

1. Validate the fantasy palette, starter icons, native item actions and hover tooltips in the live game; compare Classic with its previous baseline.
2. Catalogue the remaining inventory items and equipment component combinations; produce the next approved artwork batch. Review pinning and equipment comparisons.
3. Extend the Modern-only artwork to equipment slots, merchant/storage, skills, locations/NPCs, combat and bestiary, then crafting. Keep existing item, recipe and world identifiers and all original calculations.
4. Confirm desktop/mobile layout, functionality and a save export/import round trip. No further queue work.


### Documentation maintenance rule

Before implementation, review this file and the Word roadmap. For each development increment, update both with the status, scope, commit or PR reference, verified tests and limitations, any regressions or rollback, outstanding work and next priority. Preserve history and distinguish shipped, validated, pending and reverted changes. Do not mark unfinished work complete. This is part of every development handover, not a separate feature or background process.

### Inventory comparison increment — 2154f9f

- Added Compare buttons to unequipped inventory equipment in Modern UI. The modal displays the existing game-generated tooltips side by side for matching slots; missing equipped rows are handled explicitly. Tools may not appear in the equipped inventory list.
- Corrected rarity boundaries to match getItemRarity: quality 100 is common; 101 starts uncommon; 246 starts mythical.
- Tested simulated DOM initialization, same-slot and empty-slot comparison, trade-row exclusion, dynamic rows, idempotence, event isolation, Classic-mode closure/blocking, and all quality thresholds. All passed; JS syntax and CSS structure checks passed. No full-game browser or save round-trip test performed.
- Engine, compiled bundle, original README and save format unchanged. Dedicated artwork and pinning review remain pending; next gameplay system is the optional activity queue.

### Merchant layout repair — 7f040e4

- Added `ui-merchant.css` after existing Modern UI styles to make merchant tabs, stock, pricing and transaction controls responsive to the available panel width. Stock scrolls independently, with Accept, Cancel and Exit remaining in the transaction area.
- Retained item rows, stock categories, quantity selections, prices, existing trade handlers and Classic UI. The game engine, save format and original README remain unchanged.
- Verified the feature commit only changes index.html and the added stylesheet; no source files, compiled files or existing files were removed. Live desktop/mobile purchasing, selling and exit/cancel tests remain outstanding.
- Next gameplay increment: optional activity queues. Continue visual validation and inventory artwork/pinning review.

### Historical activity queue increment — a58f00d (REMOVED)

- Modern UI footer button opens an optional queue for up to three eligible jobs, training or gathering entries at the same location. Duration options: 1, 5, 10, 15, 30 or 60 real-time minutes.
- Uses the original rendered start and finish actions, checks exact handlers and activity marker, and grants no rewards directly. Stops on combat, location changes, hidden tab, low health (<50%), low stamina (<20%), manual interaction, lost marker, timer gap or unavailable activity. Pause leaves the original activity running; finish it normally before restarting. Interrupted entries remain queued and restart their full duration.
- Plans persist in browser-local storage under idle-rpg.activity-plan.v1 and restore paused; imports clear the old plan. No automatic travel, offline execution, auto-resume, advanced resource targets or save-integrated plan persistence in this first increment.
- All 16 simulated controller/change-scope checks passed: queue limit, sequencing, completion, blocked start and run, changed marker, timer gap, start/finish failure, pause without finishing, location lock, removal, restored plan validation, health/stamina parsing, handler guard and unchanged engine scope. JS syntax also checked. Full running-game browser integration, actual rewards and save round trip remain unverified.
- Only index.html and new UI JS/CSS changed. Original engine, compiled bundle, save format, README and Classic UI remain unchanged. Next: skill progression and milestones, while validating the queue and existing UI.

### Player decision and queue rollback — f36e52a

- The player reported that the activity queue did not offer functioning activities and requested its removal because it does not fit the existing game. Removed the script, stylesheet and HTML integration by restoring the exact pre-queue game UI. No other shipped UI feature is removed.
- Verified all 37 original src/dist files have identical Git blob hashes to the initial import. No original stats, formulas, costs, bonuses, XP requirements, rewards, drop rates, earnings, or unlock requirements were changed. The trial used separate browser-local storage; the unused queue preference may remain but is no longer read. Existing game saves are not modified.
- Protected original gameplay balance and prohibited queue reintroduction without explicit approval in AGENTS.md and this roadmap. Next: read-only existing skill milestones. Live deployment and browser confirmation remain pending.

### Skill progression presentation — 4fa8c34

- Modern UI skill cards display the next milestone level and a Details button. The details panel reads existing rendered skill names, XP, effects, bonuses, earned rewards and next-milestone labels; unrevealed rewards remain hidden. No additional progression calculations or reward grants are introduced.
- Original skill-bar child order, width calculations, category and max-level filters are retained. The details panel updates when original game values change and closes in Classic mode. No activity queue is reintroduced.
- Nine snapshot/data/structure checks and ten simulated DOM integration checks passed, including updates, new skills, capped skills, idempotence, original child order, Classic closure and blocking. All original engine and bundle files remain unchanged; full browser and save round-trip validation remains pending.
- Next: read-only crafting interface improvements; inventory artwork/pinning and live validation remain outstanding.

### Skill simplification and auto-use clarity — 5cb2e7d / 7dee366

- Player requested removal of the duplicate skill details row and popup because native hover tooltips already provide the information. Removed the additional script and popup styles; retained modern skill bars and categories. No game-engine or tooltip changes.
- Added a CSS-only auto-use indicator in both UI modes: grey Auto OFF and green Auto ON, derived directly from the native item_auto_use_button_active class. Existing click handlers, auto-consume eligibility, saved settings and visibility rules are unchanged.
- Source checks verified skill script removal, stylesheet integration and native class binding. Live browser layout and toggle validation remain outstanding. Next: read-only crafting presentation; no queue work or rebalance.

### Phase 1 visual foundation and starter artwork — 8052666 / 4150f52

- Approved palette: obsidian #101418, dark slate #1B2229, forged steel #293139, antique bronze #685439, gold #D4B478 and parchment #E5DDCC; muted health, stamina, mana and XP colours. Preserve existing panel geometry and controls. No new duplicate buttons or panels.
- Added the exact 12 approved 128 × 128 RGBA PNG files in assets/modern/items/: cheap-iron-dagger, iron-spear, cheap-wooden-shield, cheap-leather-pants, stale-bread, glass-phial, weak-healing-powder, old-axe, old-pickaxe, coal, coil-of-rope and rat-pelt-cape. The manifest maps original IDs and exact component combinations; cheap leather pants also has a narrow exact-name fallback. Different quality variants share artwork. No item IDs are changed.
- New ui-fantasy.css and resources/js/ui-artwork.js render compact 28px icons and 96px native tooltip artwork in the player inventory, only when their image has loaded. Unknown or unavailable artwork retains the previous symbol. Classic clears the added presentation attributes and bypasses the new stylesheet. Original native trade and reading state backgrounds are excluded from the new row background rules.
- Ten mapping/style checks passed (IDs, exact components, quality variants, invalid keys, unknown and different-tier items, fallback, CSS scope and balanced braces). All 12 Git blob hashes match the local approved files. All 37 original src/dist blobs match the initial import; README unchanged; no original files removed. No live game, responsive screenshot, performance or save round-trip validation performed yet.
- Next: browser validation and catalogue remaining artwork. Preserve Classic as it existed before this increment, including the previously shipped auto-use clarity. Other roadmap features remain pending, and no new balance or save changes are authorised.

### Landscape-only Android delivery — b9e366b

- Added mobile/ Capacitor 7 wrapper, package com.darkz94.idlerpg, with Node 22, Java 21 and Android SDK 35. MainActivity uses sensorLandscape, allowing either landscape orientation rather than portrait, subject to Android system/device overrides. Browser orientation is unrestricted.
- Stages the original compiled game, both UI modes and local assets/fonts into mobile/www. No original game files were changed. Android-only export uses the existing base64 save routine and native share sheet; existing import and local storage schema are retained. Browser and app saves are separate. No extra offline progression.
- GitHub Actions builds a signed debug APK on relevant main pushes and manual dispatch. Checks APK signature, package ID and manifest orientation; uploads Idle-RPG-Android-APK ZIP with APK, SHA256 and resolved dependency lockfile. First compilation/device testing pending. Persistent signing secret is optional for test builds but necessary for reliable in-place updates. Never commit signing keys. Export saves before any uninstall.
- Verified every existing file remained byte-identical in the feature commit, including the 37 upstream engine/bundle files. Orientation transformation/idempotence, stage isolation, asset copying, local fonts, missing-icon rejection and workflow verification passed source/simulated checks. Actual npm/Gradle build and Android save/rotation/touch tests have not yet run here. Custom launcher branding, stable release signing and public release remain pending.

### Android SDK setup repair — 88f4169

- First CI run 46301729652 failed at the SDK installation step: sdkmanager command not found, exit code 127. No game compilation occurred. Pages deployment succeeded.
- Explicitly install Android SDK tooling using android-actions/setup-android@v3 with platform-tools, SDK 35 and build-tools 35.0.0. Verify sdkmanager and required Android SDK/signing files before compiling.
- No browser or gameplay files changed. Retry and actual APK validation remain pending. Keep landscape-only orientation and save compatibility. See mobile/README.md for signing limitations.

### Permanent Android signing and in-app updates — a27afcf / 8132121 / 7098d63

- Confirmed retry run 46302100325 succeeded; APK artifact 15326621394 was created. SDK repair resolved the initial failure. Physical-device tests are still outstanding.
- Permanent PKCS12 key setup runs locally on a trusted Windows PC using JDK 21 and authenticated GitHub CLI. It creates or reuses the user-owned key outside the repository, calculates certificate SHA-256 and uploads the three Actions secrets directly. Never commit, transmit in chat or rotate the private key. Current connector cannot write secrets; the user must run the one-time script and secure the backup.
- With all signing secrets present, CI assembles release APK, aligns/signs it, verifies package, orientation, signature, pinned certificate, version and SHA-256, and publishes a versioned GitHub Release with update metadata. Without any secrets, only a debug artifact is built; partial configuration fails. Publishing checks prior release signer and increasing version. Signed release path and actual publication remain untested until key configuration.
- Android Modern UI adds launch check and Settings check. Native updater restricts HTTPS redirects to GitHub hosts, derives APK URL from the version, checks byte limit and digest, package/version and installed signer, saves through the original save action, and opens Android's user-confirmed installer. No silent update. Browser and Classic UI untouched; original engine, save origin and landscape lock unchanged. One-time debug-to-release migration may require export, uninstall, install and import.
- Source JS syntax and repository change scope verified; CI metadata fixtures added but not yet executed here. Native compilation, signed release and end-to-end device tests are pending. Next: user completes secure setup; confirm first release and in-place update before treating auto-updates as validated.

### First-release signing setup repair

- Windows PowerShell treated `gh release view` returning `release not found` as a terminating error before secrets upload. The script now uses a successful JSON release-list query: an empty list permits first-time setup, while an existing release still requires signer continuity. Authentication/API failures abort. The repaired setup succeeded with the existing local keystore, and Android build 4 was permanently signed and published from d44bbbcc. Reuse the same backed-up keystore forever; do not create a replacement.

### Android landscape viewport sizing — a573a2c6

- A 1536 x 692 device screenshot of Android build 4 showed the fixed 950 px loading title enlarged and cropped because the high-density landscape WebView was laying out the page at phone width. Lower loading controls were also positioned outside the short landscape viewport.
- Android staging now replaces only the APK copy of the viewport with a 1024 px logical width, loads a dedicated `mobile/android.css`, and enables WebView wide-viewport overview fitting. The Android-only stylesheet scales and repositions the loading title, author, progress, status and play controls and reduces the footer to 44 px. The repository browser `index.html`, browser viewport, Classic appearance, game engine, saves, stats and formulas are unchanged.
- Verification passed: all three Node packaging/update tests; full `npm run prepare:web`; exact staged viewport, Android stylesheet, native scripts and local font checks; Capacitor Android generation/sync; copied Java source and `sensorLandscape` manifest inspection. CI run 46307879326 then compiled, signed and verified Android build 5 and published the APK, checksum and update metadata.
- Device screenshots confirmed the loading-size correction. They also showed Android's status bar over the Modern tab row and the Classic fixed-width dashboard extending past the right edge. Those remaining problems are addressed separately in de51ba55.

### Android phone-screen fit — de51ba55

- Modern UI retains its Android-only 1024 px logical viewport and one-section-at-a-time navigation. On short landscape screens, Skills, Journal and Events now use the space between the tab strip and 44 px footer and scroll internally instead of extending beneath the footer. Touch targets explicitly use manipulation handling.
- Android 15 edge-to-edge enforcement placed the system status bar and cutout over the WebView. `MainActivity` now applies system-bar and display-cutout insets to the WebView before forwarding cleared insets, keeping Modern navigation outside the phone's reserved touch area in both landscape rotations.
- Classic retains its original controls and 1650 x 806 fixed canvas. An Android-only adapter calculates a width scale from the safe WebView size, transforms the entire canvas as one unit and preserves sufficient vertical page height. This removes horizontal scrolling while keeping original event handlers and allowing vertical scrolling when the short screen cannot show the complete dashboard at a readable size.
- Verification passed: all four Node packaging/update tests, including scale boundaries and staged adapter checks; full Android web preparation; Capacitor sync; copied Java, viewport, stylesheet, adapter and `sensorLandscape` inspection; no changes to browser `index.html`, original engine, saves, stats or formulas. CI run 46309351517 compiled, signed and verified Android build 6 from fe71ea44 and published the APK, checksum and update metadata.
- Device validation: build 6 did fit Classic to the phone width, but its lower panel still extended beneath the fixed footer and the Classic activity skill category/bars no longer appeared after doing an activity. The status bar also remained over the upper content. Superseded by the focused correction below.

### Android Classic skill-panel regression repair — ffc7a713

- Replaced the Classic canvas compositor transform with CSS layout zoom. This retains the original 1650 × 806 positions and handlers while allowing skill categories and bars inserted after an activity starts to participate in layout and repaint normally.
- The adapter now chooses the smaller of the safe width and available height scales, reserving the 52 px footer and gutter. The complete Classic canvas therefore fits above the footer without horizontal or vertical page scrolling.
- Android system-bar and display-cutout insets now pad the root content view rather than the WebView child, so both UI modes receive the safe viewport before layout. Android stylesheet/adapter cache versions were advanced for in-place updates.
- Passed all five Node packaging/update tests, including width/height scale boundaries, staged cache versions and a regression assertion for layout zoom. `npm run prepare:web` passed and staged the expected viewport, stylesheet and adapter. Capacitor sync passed and copied the updated Java source. A local Gradle build could not download Gradle because this workspace blocks that host; GitHub Actions run 46344564467 then compiled, permanently signed, verified and published Android build 7 from bfb917f0. The APK SHA-256 is `e28d7554a5687f38861705d52d4c05f41504572bc5ab3615ad4c4a5d498f39c4`. Browser files, game engine, saves, skills, XP, stats and formulas are unchanged.
- Next: install build 7 over build 6 and device-test Classic skill rendering after starting an activity, full-canvas fit, Modern tab touch/safe area, both rotations and save retention.

### Modern desktop enemy-list layout correction — cab27c6

- Player reported the clear/group counter overlapping the fourth enemy when six enemies were present, and requested moving it to the room/location box. The original native counters are now relocated to the bottom of the location panel in Modern desktop UI (minimum width 1101 px). The room description has reserved space, the enemy list independently scrolls and unused enemy slots do not leave blank rows. The original counter elements and engine updates are preserved. Switching to Classic or narrow layout restores original placement. Android native WebView is explicitly excluded.
- Simulated DOM/source checks passed; Chromium layout fixture passed six- and eight-enemy scrolling, no overlap with description or list, live counter update, combat visibility, Classic switch and viewport transitions. All 37 original src/dist files are byte-identical to the preceding snapshot. Full live game and actual user-screen validation remain pending. No changes to combat formulas, enemy count, XP, stats, save format or Android signing.


### Browser status bar and seasonal activity clarity — a4615d9 / 82ba83c / 134533d

- Fixed the Modern mobile/smaller-viewport time-and-weather row so the date, season and time wrap inside their flex column while the temperature remains a non-wrapping, separate column. Classic UI and Android-only files are untouched.
- Corrected seasonal activity wording to say which seasons an activity is available in. Village fishing remains configured for Spring, Summer and Autumn; no season, formula, progression or save rule was changed. Gathering tool requirements are now shown directly in the tooltip, including the required equipped fishing pole.
- Updated the browser source and deployed bundle. Static checks passed for CSS wrapping rules, seasonal wording, tool guidance, bundle output and preservation of the Village fishing configuration.
- Live desktop browser inspection confirmed the current status bar uses the same current_game_time source as the season checks. Live narrow-viewport and save round-trip validation remain pending after Pages deployment. Android remains parked.
- Next: validate the deployed browser build on a narrow phone viewport, then continue Step 4 artwork/catalogue work.


### Browser cache-busting for simpler updates — c6f3664

- Advanced the browser asset cache versions for the current UI and bundle so a new page load fetches the updated files instead of reusing stale cached assets.
- The normal player workflow is now: save in-game, open the current game URL again, and click Play when the loading screen appears. Android remains parked.
- The cache-busting change is presentation/deployment-only; game rules, saves, formulas and progression are unchanged.


### Browser loading-screen Play control recovery — 725ec5f / 28a7575

- Fixed the Modern browser loading screen so the Play control is always visible, above the loading overlay, and clickable across large and short browser viewports. The original game initialization, save data and Play click handlers remain unchanged.
- Advanced the Modern stylesheet and bundle cache versions so the correction is fetched by a fresh page load. Android remains parked.
- Next: confirm the player can enter the game, then continue Step 4 artwork/catalogue work.


### Browser mobile Play control recovery
- **Status:** Completed 30 November 2026
- **Change:** Repositioned the loading-screen Play control inside the phone viewport, added a larger touch target, and changed it to a semantic button so mobile browsers can activate it reliably.
- **Commits:** 84cc92b, 07198c7

## Android Modern UI text readability — shipped, device check pending (30 November 2026)

- Commit `1be3d29af79c3ad9dc02746a048ac9701c0ba6de` increases Android Modern UI text for the small statistics, inventory, location/activity, quest, skill, and event controls. Compact stat rows, inventory rows, filters, tabs, and skill bars receive additional height/padding. The small character summary panel grows by 10 px; the large dashboard panels retain their existing dimensions. Classic UI is excluded.
- The change is isolated to `mobile/android.css`; `mobile/stage-web.mjs` advances the Android stylesheet cache key to `v=4`. Browser source/layout, game engine, saves, and gameplay values are unchanged.
- Local `npm test` passed 6/6; `git diff --check` passed. GitHub Actions run `46395695694` passed packaging, Android build, permanent signing, APK identity/orientation/signer verification, checksum generation, and release metadata validation. Signed Android build 16 is published at https://github.com/Darkz94/Idle-RPG/releases/tag/android-16. APK SHA-256: `4460ee0de983b49dc39a31fe1e6a91245d1ca0cd14a3f3868ff88b7855ceef9b`.
- Physical-device validation remains pending. Next: accept the in-app update, confirm the larger text is comfortable and fits the compact controls in landscape, check panels scroll where needed, and confirm the existing save remains available after updating.

### Android startup Play control recovery — build 17

- **Status:** Shipped in signed Android build 17; physical-device validation pending. Commit `2fde6d11f539b0e07a91ace65b6c7f82e0382d3d`.
- The Android Modern UI stylesheet forced the Play control visible even before the game finished loading. The startup code attaches its Play handler only after translation initialization, so a stalled startup could leave a visible but inert button. Android staging now keeps Play hidden until the game marks startup ready. If readiness does not arrive within 20 seconds, the screen reports the stall and changes the control to RELOAD, which reloads the WebView.
- The fix is scoped to Android staging and Android CSS; the browser game, Classic UI, save data, gameplay values and formulas are unchanged. Offline play and save persistence improvements remain separate follow-up work.
- CI run `46398612954` passed the packaging tests, Android compilation, permanent signing, package/orientation/signer verification and release metadata checks. Release: https://github.com/Darkz94/Idle-RPG/releases/tag/android-17. APK SHA-256: `afa7ffb5b8f12fadafbc827d6038b1ad4963f3d4b2b75b523c9e7f8dd0a4cc03`.
- **Next:** accept the in-app update. On the phone, confirm startup reaches “Ready — tap PLAY to continue,” then tap Play. If startup stalls, test RELOAD and share what the status reports. Save retention and offline behavior are not part of this release and remain to be addressed separately.

### Android startup diagnostics — build 18

- **Status:** Diagnostic build shipped; startup remains unverified on the player's phone. Commit `35b6492206a8cd1cf449632251ca03531610bd78`.
- The phone screenshot after build 17 still showed an empty loading-progress area and the Android recovery message. Build 17 prevented a misleading Play button but did not repair the game engine startup. Build 18 records uncaught JavaScript errors, unhandled promise failures, and failed page-resource loads; if startup stalls, the recovery message now includes the first captured error or whether the game bundle reported progress/API availability.
- CI run `46401154505` passed packaging checks, Android compilation, signing and APK verification. Release: https://github.com/Darkz94/Idle-RPG/releases/tag/android-18. Physical-device startup is still pending; the next step is to read the diagnostic shown by the APK and fix the reported failure. No offline progression or save-format changes are included.

### Android game bundle syntax repair — build 19

- **Status:** Shipped in signed Android build 19; phone startup and save retention still need confirmation. Commit `6f1ffff9dd5941ebd2c38c9375e83dd0d7088e4e`.
- The build 18 diagnostic found the precise startup failure: checked-in `dist/bundle.js` failed JavaScript parsing with `SyntaxError: Identifier 't' has already been declared` at bundle line 138. The game source in `src/main.js` and its imported modules compiled successfully. Rebuilt the bundle from those sources with the project’s esbuild settings, removed the obsolete generated source map, and advanced the browser bundle cache key to `v0.5.5.30-build4`. This restores the game’s normal loading sequence; the Android-only diagnostic/reload fallback remains available if startup fails again.
- Local `node --check dist/bundle.js` passed. GitHub Actions run `46403528800` passed package checks, Android compilation, permanent signing, package/orientation/signer verification and release metadata. Signed release: https://github.com/Darkz94/Idle-RPG/releases/tag/android-19. APK SHA-256: `c1aab3761d128b9c09f8006509e75dc597171729ea3568bca2baebf159bd6bee`.
- No game formulas, save keys or progression data changed. Browser gameplay was not interactively verified in this environment; Android device startup and preservation of the existing save are pending. Next: install build 19 over the existing Idle RPG APK, wait for the loading progress and Play control, start the game, then confirm the prior save remains. Offline play/save persistence work remains a separate priority after startup is confirmed.

### Android Play control stays on the opening screen — build 20

- **Status:** Shipped in signed Android build 20; device confirmation pending. Commit `6aa331771ab1f5a6415dce776af86db217972225`.
- The player confirmed the game now starts, but the large Play button remained over the live dashboard. The shared Modern stylesheet forces the button visible, overriding the loading screen's hidden visibility. Android CSS now explicitly hides that button when the loading screen has `visibility: hidden`; the Android stylesheet cache key advanced to `v=7`. The Play control remains available on the opening screen and reload recovery remains available if startup stalls.
- CI run `46404492691` passed package checks, Android compilation, permanent signing, package/orientation/signer verification and release metadata. Release: https://github.com/Darkz94/Idle-RPG/releases/tag/android-20. APK SHA-256: `173eed3dabfc2db9d41ebe88f34e8815e10f1c23c485301e18c795321334c728`.
- Next: install build 20 over the current Idle RPG app, confirm Play appears only before entering the game and is gone from the dashboard. Confirm the existing save remains. Device validation and the separate offline/save improvements remain pending.

### Versioned Android APK downloads — build 21

- **Status:** Shipped in signed Android build 21. Commit `c7f926ace6a5aa59cf5665a828316af7cd42572f`.
- Release APK filenames now include the app and Android build version, e.g. `Idle-RPG-Android-v0.5.5.30-android.21.apk`, preventing successive manual downloads from receiving the same filename. The update manifest carries the exact filename, and the in-app updater validates and downloads that asset. Releases also retain an identical `Idle-RPG-Android.apk` compatibility asset so already-installed older updaters continue to work.
- CI run `46405823558` passed packaging tests, Android compilation, permanent signing, package/orientation/signer verification and release metadata checks. Release: https://github.com/Darkz94/Idle-RPG/releases/tag/android-21. APK SHA-256: `6036fc595a6f837f62e6d7aceeb1fccb05e391f3e75045ef5db5dd2b3a8b12c7`.
- Next: use the versioned direct download and confirm Android updates the existing installation. Do not uninstall; verify the existing save remains. Device validation is pending.

### Compact Modern phone and landscape layout — 30 November 2026

- **Status:** Local preview ready for player review; not published, pushed, committed, or released. No app/release version changed. The `ui-layout.css` asset cache key in `index.html` advanced from `v=4` to `v=5` so browsers fetch the updated stylesheet when the source is later published.
- Modern-only responsive rules compact the status card, lay XP/stamina/mana/HP across two columns, bound the stats panel, and let the inventory fill the remaining Hero-tab height with its rows scrolling inside its panel. Search and quality controls stay on a compact toolbar. Inventory rows keep the icon/name to the left and action/price to the right. The fixed footer is 40 px high with the existing Save, Export, Import, settings, help, and theme actions retained. Existing Hero, Explore, Skills, Journal, and Events navigation stays in place.
- The Modern Play overlay now hides after the loading panel is dismissed, so it does not sit above the running dashboard. This is presentation-only. The rules use `body:not(.ui-classic)`; the Classic layout and game engine, saves, values, and actions are unchanged.
- **Preview verification:** Opened the actual app locally in Chromium at 125% browser zoom (about a 1090 px CSS viewport). Confirmed Modern Hero layout, two-column status bars, search filtering, row action/price alignment, all five tabs, and switching to Classic and back. `git diff --check` passed. A short-landscape CSS breakpoint is included but has not been independently checked on a physical phone. No automated tests or save round-trip were run.
- **Pending:** Colette's review of the local preview, especially on the phone in both landscape orientations. No regressions or rollbacks observed in this local browser review.
- **Next priority:** Gather review feedback, adjust if needed, then decide separately whether to publish. Android packaging and release status are unchanged.

### Android Modern layout — withdrawn from APK after player review

- The player reported that Modern in the Android APK hid the inventory and made scrolling unusable. The compact Android Modern layout from build 23 is withdrawn. Browser Modern remains available and is to be redesigned using the current Classic layout as its reference.
- No game data, controls, actions, save origin, package identity or browser interface changes are part of the Classic APK restoration.

### Android Classic-only APK restoration — 30 November 2026

- **Status:** Shipped in signed Android build 24 for player testing. Source commit `994643fddc1e41f570a0d65e87d79089991f23b2`; CI run `46416871486` passed; release tag `android-24`.
- Android staging now writes `ui-classic` on the staged body and omits the Modern UI navigation/bootstrap script. The Android stylesheet contains only the original Classic canvas fitting and loading-screen adjustments; Modern-specific compact/readability overrides were removed from the APK stylesheet. Browser source and browser Modern/Classic selection are unchanged.
- The Android updater remains usable from Classic Settings and retains the same certificate, version, checksum and manual-install validation. Game engine, save origin, gameplay data and Android package identity are unchanged.
- **Verification:** `npm run prepare:web` completed and staged the Android page with `class="ui-classic"` and without `resources/js/ui-modern.js`. Local and CI `npm test` passed 8/8, including the Classic-only staging check, Classic viewport fitting, updater availability in Classic and APK metadata checks. CI built the signed APK and verified package `com.darkz94.idlerpg`, landscape orientation, permanent signing certificate, metadata and checksum. APK SHA-256: `d6d3a6fe13517acbb970066eb1a362658968077f94a610fc865b41455ae3e45f`.
- **Pending:** Colette to test build 24 on the phone in both landscape orientations, confirm inventory scrolls, and verify the existing save remains. Physical-device review has not yet been performed.
- **Next priority:** Review signed build 24 on the phone. After the Classic APK is confirmed usable, redesign Modern separately from the Classic layout reference.

### Android Classic readability and inventory spacing — 30 November 2026

- **Status:** Shipped in signed Android build 25 for phone testing. Source commit `ab8c1d284eec9cdb24aeead75ae8d5f8d028a697`; CI run `46422764160` passed; release tag `android-25`.
- The Android Classic Hero/inventory column grows from 400 to 500 CSS px. Inventory rows and item actions use larger text and touch height, and the scrollable item viewport grows. Status bars and stat labels are enlarged. The mostly empty message panel is narrowed to 320 px and shortened to 600 px; its message list and existing category controls remain accessible. World and journal columns move right to accommodate the wider inventory. This is Android-only; browser CSS and the Modern UI are unchanged.
- `mobile/stage-web.mjs` advances the staged Android stylesheet key to `v=10`. No game data, formulas, save origin, package identity, controls or actions change.
- **Verification:** `npm run prepare:web` passed. Local and CI `npm test` passed 9/9, including the Classic-only package and wider inventory/right-panel checks. CI built and verified the signed APK package, landscape orientation, permanent signing certificate, metadata and checksum. APK SHA-256: `692b9c010123ac3ebd1f055488eb1898d7dbcb499549565f640d0c9371c0cd26`. No physical phone layout, dual-landscape or save-retention test has been performed.
- **Pending:** Colette to check readability, inventory scrolling and save retention in both landscape orientations. Physical-device validation remains outstanding.
- **Next priority:** Review signed build 25 on the phone and adjust from device feedback before beginning the separate Modern redesign.

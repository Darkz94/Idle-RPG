Warning: truncated output (original token count: 12160)
Total output lines: 418

Warning: truncated output (original token count: 12172)
Total output lines: 416

Warning: truncated output (original token count: 12159)
Total output lines: 412

Warning: truncated output (original token count: 12476)
Total output lines: 415

Warning: truncated output (original token count: 12187)
Total output lines: 400

Warning: truncated output (original token count: 12206)
Total output lines: 401

Warning: truncated output (original token count: 12216)
Total output lines: 397

Warning: truncated output (original token count: 12725)
Total output lines: 407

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

- Added mobile/ Capacitor 7 wrapper, package com.darkz94.idlerpg, with Node 22, Java 21 and Android SDK 35. MainActivity uses sensorLandscape, allowing either landscape orientation…160 tokens truncated…917f0. The APK SHA-256 is `e28d7554a5687f38861705d52d4c05f41504572bc5ab3615ad4c4a5d498f39c4`. Browser files, game engine, saves, skills, XP, stats and formulas are unchanged.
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

### Android Classic landscape reflow — build 26

- **Status:** Shipped in signed Android build 26. Commit `36879fe6aaa28dc70f2680eeec36ef8adf15c3c3`; CI run `46427766033` passed; release tag `android-26`.
- Android Classic now gives Hero/Inventory a 620 px canvas lane (previously 500 px), increases inventory item text to 19 px with larger touch targets, and lays sorting and category filters out in dedicated grid rows. The message log starts as a compact “Messages +” drawer and expands to show the existing log and category filters. The Android Classic canvas fit uses the wider 1800 px composition, with scaling still constrained by the phone's available landscape width and height.
- Changes are scoped to Android staging and `body.ui-classic`; browser Modern UI, game data, saves and existing actions remain unchanged. `mobile/stage-web.mjs` advances Android asset cache keys to v11/v3.
- **Verification:** `npm run prepare:web` passed and CI `npm test` passed 10/10. CI also built and verified the signed APK package, landscape orientation, permanent signing certificate, release metadata and checksum. APK SHA-256: `72dc8fe5278d4b11b394f93516edee7b254dc5aa2d9125b6459ea2f443bfa43e`. APK: https://github.com/Darkz94/Idle-RPG/releases/download/android-26/Idle-RPG-Android-v0.5.5.30-android.26.apk.
- **Pending:** Check build 26 on the phone in both landscape orientations. Confirm the inventory controls are readable, scroll works, the Messages drawer opens and closes, and the existing save remains. Physical-device validation is not complete.

### Android touch pop-up positioning — build 28

- **Status:** Shipped in signed Android build 28. Source commit `6540cbdcbbd1e3a6026358ab8477513aef23b604`; Android CI run `46429249393` passed; release tag `android-28`.
- Android touch events now position visible tooltips beside the touched control instead of relying on desktop `mousemove` state. Popups are clamped within the visible viewport, limited to 58% of viewport height, and scroll when their details are longer. Coverage includes item, equipment, activity, location, recipe, skill, stance, stat, bestiary, effects and export tooltips.
- This change is Android-only; existing popup content, game actions and browser behavior remain unchanged. The staged Android layout module cache key advanced to v4.
- **Verification:** `npm run prepare:web` passed; local `npm test` passed 11/11. CI build and publish jobs passed and verified the signed APK. SHA-256: `f195479b46382de833226b00fba04cc7ea3d18d4b2561283673fc3f1b6124591`. APK: https://github.com/Darkz94/Idle-RPG/releases/download/android-28/Idle-RPG-Android-v0.5.5.30-android.28.apk.
- **Pending:** Install build 28 on the phone and check item, stat and skill popups in both landscape orientations. Confirm they appear by the touched item, remain readable/on-screen, and do not interfere with actions. Physical-device validation is pending.

### Browser Play overlay dismissal — local change, 1 December 2026

- **Status:** Merged to main as `d8d4254` via PR #1; GitHub Pages deployment completed successfully. The Android APK workflow was skipped for this browser-only release. Live desktop browser verification confirmed the Play button remains on the opening screen, then disappears after starting the game in both Classic and Modern UI.
- Inspection found that Modern UI CSS forces the loading-screen Play button visible, while the existing browser dismissal rule was limited to Modern mode. The shared layout CSS now hides the button whenever the loading screen is hidden, in both Modern and Classic themes. The Play button remains available until the opening screen is dismissed.
- This CSS-only change advances the layout stylesheet cache key; no JavaScript bundle, game data, save keys, formulas, progression, or actions changed. Android packaging and release were not run; browser interaction was not tested.
- **Next:** Android device validation for build 28 remains pending; continue other browser UI checks as planned.

### Android Classic readability and purse spacing — build 29

- **Status:** Shipped in signed Android build 29. Source commit `cc91c91111806858a14254b316d019b67a3bca44`; Android CI run `46579102562` passed; release tag `android-29`.
- The inventory panel moved down from 379 to 390 px to clear the purse row from its tab header. The purse line has reserved height, readable text and no wrapping. Android Classic body/stat text, inventory names, prices, actions, quest/skill text and messages are enlarged; the inventory and message log remain internally scrollable.
- The change is scoped to Android Classic styling and staging (`android.css` cache key v12). Game data, actions and browser Modern UI are unchanged.
- **Verification:** `npm run prepare:web` passed; local `npm test` passed 11/11. CI built, signed and verified the APK. SHA-256: `baa82ceee9fd9606926f66001accb92e4bf9d3a3f375020b50d5de47873b9747`. APK: https://github.com/Darkz94/Idle-RPG/releases/download/android-29/Idle-RPG-Android-v0.5.5.30-android.29.apk.
- **Pending:** Check purse visibility, text readability and inventory scrolling on the phone in both landscape orientations, and confirm the existing save remains. Physical-device validation is pending.

### Android Classic status bar alignment — build 30

- **Status:** Shipped in signed Android build 30. Source commit `dbb59ed1f8368ba2bf9fc571ad5346befea9d8ea`; Android CI run `46581107277` passed; release tag `android-30`.
- XP, stamina, mana and HP now sit on one Android-only status grid with matching widths/heights and centered value labels. The legacy HP top margin is removed so the bar stays inside the Hero panel above the level row. Only presentation changes; game values and behavior are unchanged.
- `mobile/stage-web.mjs` advances the Android stylesheet cache key to v13. Browser UI and game logic are unchanged.
- **Verification:** `npm run prepare:web` passed; local `npm test` passed 12/12. CI built, signed and verified the APK. SHA-256: `57f4d671d4e27d91b507e70dee8fe8de09585ee60b46a5174dd39c4bad9d77c0`. APK: https://github.com/Darkz94/Idle-RPG/releases/download/android-30/Idle-RPG-Android-v0.5.5.30-android.30.apk.
- **Pending:** Check that XP/stamina/mana/HP bars match and stay above the level row on the phone in both landscape orientations. Physical-device validation is pending.

### Browser Modern desktop redesign — 1 December 2026

- **Status:** Published from `main`. Final repair commit `c4010a32dcaacb8c240f721e45d34f391986cf7c`; GitHub Pages run `46695711853` succeeded. The Android workflow was skipped for all browser-source commits, including run `46695714524`. Commit `858a901` briefly deployed a truncated entry page during upload; `c4010a3` restored the complete HTML and was browser-verified after deployment.
- Added a Modern desktop navigation and section layout for Overview, Explore, Combat, Character, Skills, Inventory, Journal and Messages. The screens reuse the existing game panels, values, controls, messages and actions. Combat has a dedicated navigation entry and uses the existing combat/inventory switch.
- Added a Modern browser desktop stylesheet above 1100 px, with a dark green and gold palette, clearer panel typography, spacing and control states. The Modern/Classic toggle remains available. The existing mobile tabs remain the path below the desktop breakpoint; mobile CSS/JS behavior is retained, but an actual narrow viewport was not visually checked because the browser environment blocks DevTools and viewport resizing.
- `resources/js/ui-modern.js` stores the selected desktop section in its own UI preference. No game engine, saved game schema, data, formulas, stats, messages, or action handlers were changed. Android staging remains Classic and no APK was built or published.
- **Checks:** `node --check resources/js/ui-modern.js`, `git diff --check`, HTML parsing, CSS brace balance, and Android workflow YAML parsing passed. Live browser review confirmed the page loads after repair; Overview, Combat navigation, Inventory data/search/filter/actions, Settings popup, and Classic-to-Modern switching worked. The Village had no active enemy encounter, so live enemy combat actions were unavailable for this review.
- **Remaining verification:** Check a narrow/mobile browser viewport when a resizable browser is available, and check enemy combat actions in a combat zone. Android behavior remains governed by the existing separate Classic-only APK build.


### Modern desktop visual pass — 1 December 2026

- **Status:** Published on `main`. App source commit `dfb1ed16fa6e78f99d69e6dfc95dd1a282517d3e`; GitHub Pages run `46702607361` succeeded. The Android workflow run `46702609174` was skipped.
- Added an original village/shack illustration and atmospheric location-card treatment, plus stronger depth, warmer highlights, and clearer contrast across the Modern desktop status, section, quest, skill, and combat panels. The location art follows existing location names through the Modern UI layer. The new stylesheet is scoped to Modern layouts above 1100 px; Classic styling and the existing mobile implementation remain separate.
- No gameplay logic, saved data, stats, formulas, messages, or controls were changed. Android source, packaging, and APK releases were not changed.
- **Verification:** Live GitHub Pages review showed the new art and styling. Overview, Combat navigation, inventory data and actions, Settings popup, and Classic-to-Modern switching were checked. `node --check resources/js/ui-modern.js`, `git diff --check`, and CSS brace balance passed. The available browser viewport could not be resized and DevTools were blocked, so a narrow/mobile viewport was not visually rechecked. The starter save has no active enemy group, so live enemy combat actions were not available in this review.
- **Follow-up:** Check the new desktop presentation at a narrow/mobile viewport and verify active combat actions in a save/location with an enemy encounter.

### Android offline progress — implementation pending APK publication (1 December 2026)

- **Status:** Implemented on `feature/android-offline-progress` and awaiting publication to `main`. Signed APK build, release and physical-device validation are pending.
- Android saves now carry an optional absolute save timestamp. On Android, startup catches up the game's existing update ticks after the app has been closed or its WebView timer delayed. This reuses normal time, activity, sleep, reading, weather, skill, gathering, job, item and reward logic. Replay is capped at eight real-world hours per saved session; combat is paused. Existing saves receive a timestamp baseline on first open. Imported, backup-restored and cross-release saves reset the baseline to avoid replaying time from an earlier save copy. Autosaves and backups are suppressed during replay; the completed state is saved once.
- The Android-only startup marker gates the feature, so browser behavior remains unchanged. Existing save keys and game IDs are preserved; the timestamp is an optional save field.
- **Checks:** 16 mobile tests passed; source and compiled bundle syntax checks, esbuild, Android web staging and Capacitor sync passed. Local Gradle assembly could not download the Gradle distribution. CI APK build and physical-device tests remain pending.
- **Device checks still needed:** training, gathering, jobs, sleep, paused combat, legacy-save migration, import/restore baselines, repeat relaunch without duplicate progress, replay performance with a real save, and the eight-hour cap.


### Browser Modern Living World concept — 1 December 2026

- **Status:** Published on `main`. UI source commit `6137ad1cfd7941cc98fc91b388e8e714734c8354`, desktop-grid selector repair `9c377e7c913a340ed7775f51f887595becab3335`, and stylesheet cache refresh `06103eca40e7d5a07f3afa6494d30a8d360b0a91`. GitHub Pages run `46712148559` succeeded; Android workflow run `46712151544` was skipped.
- Saved the approved Overview and Combat references under `docs/design/modern-ui/`. Added original hero and field-scene assets and a Modern desktop presentation layer that reuses the game's existing location, status, quests, skills, inventory, combat and message panels and handlers. Overview and Combat receive distinct layouts. A CSS specificity repair keeps the live status and time panels in the header; the stylesheet URL was bumped to `v=2` to avoid a cached copy.
- Classic mode and the existing mobile styles are retained. No game logic, save structure/data, stats, formulas, messages, Android source, APK configuration or backend data changed. No Android release was triggered.
- **Checks:** `node --check resources/js/ui-modern.js`, CSS brace balance and whitespace checks, and stylesheet cache-reference check passed. Pages deployment succeeded. Initial live browser view showed the new artwork, but also exposed a collapsed desktop grid. After the repair, live reload hit game startup errors in this browser session (localStorage load error, null game fields and missing `prepareGame`); the corrected visual layout and game interactions could not be fully rechecked. The CSS-computed HUD position is fixed, but that is not a full visual validation. No narrow viewport or active enemy encounter was verified.
- **Pending:** Recheck Overview, Combat, Inventory, menus/popups and mobile layout in a clean browser game session without clearing or replacing the player's saved data. Check live enemy controls in an encounter. The published implementation should be treated as an initial design pass pending this browser validation.


## Browser startup repair and verification — 1 December 2026

- **Cause:** The deployed `index.html` had been reduced to a partial 40 KB page, omitting startup controls and fields used by the game bundle. Restored the complete 110 KB page and retained desktop navigation, living-world styling, and separate browser/Android bundle selection.
- **Data and scope:** No gameplay logic, saved-game format, save keys, or Android build configuration changed. Browser loads `browser-bundle.js`; Android staging continues to load `dist/bundle.js` when its existing startup marker is present.
- **Verified:** Pages reports “No issues in the loading process”; required options, combat, inventory, and status fields exist; Overview and Inventory navigation, Combat selection, and Settings popup open/close worked. No new game-script errors were recorded after deployment.
- **Release:** Commit `36697506957cb3930b036bd222b56e9cc03e2892`; Pages run `46719411543` succeeded; Android workflow was skipped. Narrow viewport and active enemy combat were not exercised. The cloud-browser profile had no existing player save.



### Modern desktop focused pages and live HUD — 1 December 2026

- **Status:** Browser-only Modern UI implementation on `main` in commits `9719b46b731d273e288760b9c24aab123eed04b9` and `043f9240d2e1a8a926ad836aea36781382ba1fcd`. The final cache and roadmap commit follows; Pages status is checked separately.
- Corrected the twelve-column grid conflict that squeezed Character, Skills, Inventory, Journal and Messages into one narrow column. These pages now fill the desktop content area with section headings. Inventory presents live item cards, search and quality filter, purse, sorting and category actions in a readable grid. The original status and world-time nodes are moved into the desktop header and restored to their original position in Classic and narrow layouts. Hero-name alignment was corrected after visual review.
- **Preservation:** Existing game values, inventory handlers, combat switch, menus, saves and gameplay code remain in place. The presentation code is scoped to browser Modern desktop above 1100 px; Android source and APK configuration were not changed. Commits use `[skip android]`.
- **Verified:** On the deployed game, Inventory and the other four focused pages measured 1110 px wide at a 1363 px viewport; inventory controls and cards rendered visibly. Combat navigation and stance/inventory controls were present in a new starter save, and Settings opened with its existing controls. Classic switching restored the original HUD parent, then Modern restored the desktop header. `node --check` and CSS brace balance passed. The starter save had no active enemy encounter. A narrow/mobile viewport was not visually exercised in the available cloud browser, so that remains a follow-up check.

### Android offline catch-up acceleration — 2 December 2026

- **Status:** Implemented on the current `main` source locally; Android publication is pending the signed CI build and physical-device validation.
- The existing Android-only offline replay now processes up to 600 normal one-second ticks per event-loop batch instead of 100, substantially reducing zero-delay timer turns during long catch-ups while still yielding for the UI overlay. The overlay now estimates the remaining real-time wait after the first batch, so a five-hour simulated gap is not presented as a five-hour phone wait.
- Repeated catch-up-only redraws are deferred for the game clock, health/stamina, effects, inventory summary, skill bars, activity panel, export tooltip, temperature and background-color presentation. The same update tick still performs the underlying time, activity, sleep, reading, weather, skill, gathering, job, item, reward and save-safe logic; one final refresh repaints the current state before the normal live timer resumes. Combat remains paused for offline sessions and existing import/backup/cross-release baseline rules remain intact.
- **Checks:** `node --check` for the source and compiled bundle, Android staging, `npm test` (16/16), and diff checks excluding intentional generated-bundle whitespace passed. The Android platform is generated in CI and is not present for local Gradle assembly here.
- **Device checks still needed:** install the signed build over the existing app, confirm the save remains, verify the faster replay for training/gathering/jobs/sleep/reading and rewards, confirm paused combat, check legacy/import/backup/cross-release baselines, relaunch without duplicate progress, and verify the eight-hour cap.

### Android Classic readability reflow — 2 December 2026

- **Status:** Shipped in signed Android build 51. Android source commit `41eff4ba88c63fc52c9ff161e504a6725eb25c46`; CI run `46807847573` and Pages run `46807845838` completed successfully; release tag `android-51`.
- Reflowed the Classic Android canvas from the wide 1800px desktop composition to a 1550px phone composition, allowing the existing game panels to render larger at the same landscape viewport. Hero/status, inventory, location/combat, journal/skills and messages retain their original DOM, values, controls and handlers.
- Increased Android-only typography, status bars, inventory rows, skill bars, message text and touch-target heights. Sorting, category, journal, skill and message controls receive dedicated readable touch rows. The existing message drawer opens expanded by default and can still be collapsed when the player wants more space; its content remains the original live event log.
- The viewport adapter continues to detect the safe width and visual viewport height on resize/orientation changes and fits the new canvas without page scrolling. Browser Modern/Classic CSS, Android package identity, save origin, game logic, data, formulas and save format remain unchanged.
- **Checks:** `node --check` for Android staging modules, `npm test` (16/16), `npm run prepare:web`, and `git diff --check` passed. The published APK SHA-256 is `77e06172af6700c3b9b6f88ae95f1e0b480603ebb8696660c8fd2cc892059048`; its release metadata matches package `com.darkz94.idlerpg`, version code 51, the existing certificate and the staged Android CSS/layout cache keys. A local headless browser binary was unavailable in this execution environment, so physical Android visual/touch validation remains outstanding.
- **Next:** install build 51 over the existing app in both landscape rotations, verify saved-data retention, confirm readable messages/inventory/skills/combat and popup touch targets, and check that the browser Modern UI remains unaffected.

### Android Classic clipping repair — 2 December 2026

- **Status:** Shipped in signed Android build 52. Android source commit `5abbd3d5f81561154b85d87372e9a389847d98ff`; CI run `46812683487` and Pages run `46812681309` completed successfully; release tag `android-52`.
- Reserved separate Android-only rows for the character controls, inventory/combat switch, inventory sorting/category controls, skill list/filter/sort/tabs and message categories. The village description now has its own scrollable readable area, while the message list remains scrollable above its category controls.
- This repair addresses the reported overlaps and cut-offs without changing the underlying DOM data, game actions, combat logic, stats, saves or browser UI. The phone width/height fitting adapter and the existing collapsible message drawer remain in place.
- **Checks:** `node --check` for Android staging modules, `npm test` (17/17), `npm run prepare:web`, Android CSS brace validation and `git diff --check` passed. The published APK SHA-256 is `d8c6e0c3a6b2137c456aa5de74aa85b0e6587faabb84579237701ab8dddb6481`; release metadata matches package `com.darkz94.idlerpg`, version code 52, the existing signing certificate and Android CSS cache key v15. Physical Android visual/touch validation remains outstanding until the new signed APK is installed.
- **Next:** install build 52 over build 51, verify both landscape rotations and save retention, then confirm the character tabs, inventory footer, location text, skills controls, message categories and combat switch no longer overlap.

### Android Classic wide landscape layout — 2 December 2026

- **Status:** Shipped in signed Android build 53. Android source commit `a929cd7c575cf1a99bdcac54da59bfbb1101e0f9`; CI run `46816666183` and Pages run `46816664734` completed successfully; release tag `android-53`.
- Expanded the Android-only Classic canvas to 2100 px so the fitted landscape layout can use the unused right side of wide phone screens without changing the browser UI. Hero and inventory now use a 620 px lane; location/combat and journal/skills receive wider lanes; the Messages panel expands to 650 px wide and 760 px tall with a larger scroll area and three-column category controls aligned to the skills panel.
- Reserved a dedicated Active effects row inside the Character panel and moved the inventory/combat switch down with the taller Hero/Character lane so Stats, Equipment and Tools no longer collide with the effects label or each other. Existing DOM, values, controls, save data, formulas and handlers are unchanged.
- Android staging cache keys advanced to `android.css?v=16` and `android-layout.js?v=6`. Browser Modern/Classic files, Android package identity, signing configuration and gameplay logic are untouched.
- **Checks:** `node --check` for Android staging modules, `npm test` (17/17), `npm run prepare:web`, Android CSS brace validation and `git diff --check` passed. The published APK SHA-256 is `b1a84a20c3b30b951e0671141f28cb2c1ecc92f6e08add6e47cb2a25944b0f0c`; release metadata matches package `com.darkz94.idlerpg`, version code 53, the existing signing certificate and Android CSS/layout cache keys v16/v6. Physical Android visual/touch validation remains outstanding until the new signed APK is installed.
- **Next:** install build 53 over build 52 in both landscape orientations, verify the wider Messages panel, Character tabs/effects row, inventory/combat switch and saved-data retention, and confirm the browser Modern UI remains unchanged.

### Android Classic message readability — 2 December 2026

- **Status:** Shipped in signed Android build 54. Android source commit `3705afc841165183f1fbce30c3d7889c0d3c1cbe`; CI run `46818344677` and Pages run `46818342720` completed successfully; release tag `android-54`.
- Increased Android-only message entry text to 26 px with larger line spacing and padding, removed the old 395 px message width cap, and let each message auto-size to its own content up to the widened 630 px content area. Short entries stay compact; longer entries wrap naturally. Notifications and export rewards use the same readable size while the existing message scroll and category controls remain in place.
- Android staging advances the stylesheet cache key to `android.css?v=17`. No browser files, game logic, message data, save format, controls or Android package configuration changed.
- **Checks:** `node --check` for Android staging modules, `npm test` (17/17), `npm run prepare:web`, Android CSS brace validation and `git diff --check` passed. The published APK SHA-256 is `5f9dc7f0d9b465f579937d03cba7fb7de951203613d2d160cac4a71533e6dad0`; release metadata matches package `com.darkz94.idlerpg`, version code 54, the existing signing certificate and Android CSS/layout cache keys v17/v6. Physical Android visual/touch validation remains outstanding until the new signed APK is installed.
- **Next:** install build 54 over build 53 in both landscape orientations and confirm short messages stay compact while longer messages wrap across the full panel without clipping.

### Android Classic Character stat-column repair — 2 December 2026

- **Status:** Shipped in signed Android build 55. Android source commit `af1d5d56127e429b2a72301f456e8a6e973caf05`; CI run `46832925816` and Pages run `46832923939` completed successfully; release tag `android-55`.
- Constrained the Android Character stats grid to two explicit 300 px columns and converted each stat row to a label/value grid. This keeps Agility, Intuition, Magic, attack speed, Crit multiplier and EP inside the widened panel at the larger Android type size instead of allowing the right-hand content to be clipped.
- Android staging advances the stylesheet cache key to `android.css?v=18`. No browser files, game logic, stats, values, save format, controls or package configuration changed.
- **Checks:** `node --check` for Android staging modules, `npm test` (17/17), `npm run prepare:web`, Android CSS brace validation and `git diff --check` passed. The published APK SHA-256 is `da9a17b5839632855f9b294f93b6634223bfed5037f825a72c148bec67012d5a`; release metadata matches package `com.darkz94.idlerpg`, version code 55, the existing signing certificate and Android CSS/layout cache keys v18/v6. Physical Android visual/touch validation remains outstanding until the new signed APK is installed.
- **Next:** install build 55 over build 54 in both landscape orientations and verify every Character stat label and value, including Agility, Intuition, Magic, attack speed, Crit multiplier and EP.

### Android Classic full panel clipping repair — 2 December 2026

- **Status:** Shipped in signed Android build 56. Android source commit `06fafd4e90d0d40e354d5e415ba231cb014e1a9a`; CI run `46837006653` and Pages run `46837004521` completed successfully; release tag `android-56`.
- Reviewed both supplied Android screenshots and repaired the remaining Character/Skills cut-offs: stat rows now use flex label/value pairs inside explicit columns; Equipment and Tools use the full two-column Character area with larger slot targets; the skills list ends before the hide/sort controls, with no overlap and readable sorting labels.
- Android staging advances the stylesheet cache key to `android.css?v=19`. No browser files, game logic, stats, values, save format, controls or package configuration changed.
- **Checks:** `node --check` for Android staging modules, `npm test` (17/17), `npm run prepare:web`, Android CSS brace validation and `git diff --check` passed. The published APK SHA-256 is `fffbaa8f3e0e7109551c3969aae6856ca92d45abb9f4d640e0e5e7bd78fcf4e7`; release metadata matches package `com.darkz94.idlerpg`, version code 56, the existing signing certificate and Android CSS/layout cache keys v19/v6. Physical Android visual/touch validation remains outstanding until the new signed APK is installed.
- **Next:** install build 56 over build 55 in both landscape orientations and verify Stats, Equipment, Tools and Skills, including every right-hand stat value and every skills control row.

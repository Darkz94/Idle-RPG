# Repository development instructions

- Read docs/IMPLEMENTATION_PLAN.md and docs/Idle-RPG-Development-Roadmap.docx before planning or implementing a development increment.
- **Never modify original stats or formulas without explicit prior player approval.** Protect all original character, enemy, equipment and skill values, XP curves, milestone rewards, combat formulas, prices, drop and gathering rates, crafting costs, activity timings and earnings, rewards, and progression unlocks. Read-only displays must use original values and calculations, not alternative formulas.
- The activity queue and smart activity automation are cancelled. Do not reintroduce them unless the player explicitly requests them.
- Preserve the original MIT licence and attribution, the existing gameplay and backwards-compatible saves. Do not change the upstream README without explicit authorization.
- Deliver small, independently testable changes. Keep Classic UI functional and test Modern UI in a browser before describing it as validated.
- At the end of each development increment, update BOTH roadmap files with current status, release/commit reference (or feature commit), actual tests and limitations, regressions/rollbacks, pending work and the next priority. Keep the Word file editable and valid. Do not silently leave the roadmap out of date.
- Preserve existing history. Mark changes as planned, shipped, validated or reverted accurately.

- All new visual development is Modern UI only. Scope new styles to body:not(.ui-classic); preserve the existing Classic appearance and native controls. Keep the approved artwork files, original item identities and component combinations intact.

- Android packaging is landscape-only (sensorLandscape), package ID com.darkz94.idlerpg. Keep mobile staging separate from the browser source; preserve Android save origin and signing identity for compatible updates. Do not claim APK availability until CI has built and verified it.

- Permanent Android release key must be user-owned and stored only in secure local backup and GitHub Actions secrets. Never commit or print it, rotate the signing identity, publish debug APKs as updates, or silently install. Verify signed APK and release metadata, and require a successful device update/save-retention test before marking updater validated.

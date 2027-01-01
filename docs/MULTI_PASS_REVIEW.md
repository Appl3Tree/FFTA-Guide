# Final Fantasy Tactics Advance — 6-Persona Independent Multi-Pass Review & Remediation Log (Wave 12)

All 6 independent specialist review passes were executed read-only against `O:/ffta-wave12/`, and **100% of Critical, High, Medium, and Low findings** were remediated and re-verified.

## Summary Verdict

| Pass | Specialist Role | Critical | High | Medium | Low | Post-Remediation Status |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | Senior Full-Stack Developer (`reviewer`) | 0 | 2 | 7 | 4 | All resolved |
| 2 | Principal UI/UX Designer (`reviewer`) | 0 | 5 | 7 | 2 | All resolved |
| 3 | Veteran FF 100% Completionist & Fact-Checker (`reviewer`) | 3 | 5 | 3 | 1 | All resolved |
| 4 | Application Security Engineer (`security-reviewer`) | 0 | 1 | 5 | 4 | All resolved |
| 5 | Performance Engineer (`reviewer`) | 0 | 3 | 3 | 2 | All resolved |
| 6 | QA & Accessibility Engineer (`reviewer`) | 0 | 3 | 5 | 1 | All resolved |

---

## Pass 1 — Senior Full-Stack Developer
- **[H1] Stale `fftaProgress.syncBaseline` surviving sign-out + Clear/Import → silent cloud wipe:** Fixed in `src/progress.tsx` (`replaceChecked` clears `fftaProgress.syncBaseline` when signed out; `loadCloudProgress` validates `stored.uid === uid` via `resolveSyncBaseline`) + regression tests in `test/progress-sync.test.mjs`.
- **[H2] Static `<meta>` CSP breaking `npm run dev`:** Moved CSP injection into build-only Vite `transformIndexHtml` plugin (`apply: "build"`) in `vite.config.ts`.
- **[M3] Unawaited follow-up `writeCloud()` during `signOut`:** Fixed with a bounded flush loop sharing `SIGN_OUT_FLUSH_MS` in `src/progress.tsx`.
- **[M4] `MAX_KEYS = 4000` vs Firestore `checked.size() <= 2000`:** Added `MAX_CHECKED_KEYS = 2000` and `MAX_EXPANDED_KEYS = 2000` in `src/progressSave.ts` + unit tests in `test/progress-save.test.mjs`.
- **[M5] Encyclopedia tab switches remounting `LazyEncyclopediaView`:** Changed React key to `key={encyclopediaNavSeq}` in `src/fftaprogression_guide.tsx`.
- **[M6] Command Palette Map Slot selection leaving map panel closed:** Added `onSelectMapPlacement` (`navigateToMapPlacement`) opening `panel:${blockKey}:map` and focusing `#map-slot-${slotNumber}`.
- **[M7] Ambiguous Encyclopedia jumps:** Added `targetId` through `CommandPalette` → `EncyclopediaView` with deterministic IDs, exact-match sorting, auto-open, and scroll/focus.
- **[M8] 23 `"Secret Item (<Equipment>)"` mission rewards dropped by `resolveEquipment`:** Updated `resolveEquipment` in `src/components/InlineDossiers.tsx` to extract parenthetical equipment names first (23/23 resolved).
- **[M9] Missing `ErrorBoundary` & silent lazy palette fallback:** Added `GuideErrorBoundary` in `src/App.tsx` and accessible loading fallback in `src/fftaprogression_guide.tsx`.
- **[L10–L13]** Guarded `Ctrl+K` against repeat/Alt/IME/active `<dialog>`, removed dead `onOpen`/`cinqueda`/fallback link code, deferred `URL.revokeObjectURL`, and added `id="global-mission-${num}"`.

## Pass 2 — Principal UI/UX Designer
- **[H1] Completed missions/captures/Blue Magic hiding info:** Replaced destructive `{!isChecked && ...}` with compact `<details>` disclosures on checked rows in `BlueMagicRow`, `CaptureRow`, `GlobalMissionRow`, and `SideMissionRow`.
- **[H2] `PerfectIvaliceSvg` cramped Row 3 / Reward Card #3 / mobile micro-text:** Widened `viewBox="0 0 980 462"`, added `14px` gaps on Row 3, 2-line `<tspan>` reward cards (`h: 72`), and focusable `overflow-x-auto` wrapper with `min-w-[680px] sm:min-w-0`.
- **[H3] Invisible dark `<progress>` track, low-contrast SVG halo, clipped accordion focus outline:** Added high-contrast ring/track on `.ffta-progress`, darkened light-mode SVG halo to `stroke-rose-700`, and replaced `focus-visible:outline-inset` with `focus-visible:-outline-offset-2`.
- **[H4] Late-story plot/boss spoilers unguarded:** Added spoiler-safe tactical briefings + `<details>` story reveals on Story Missions `#017`–`#024`, plus `"Show late-story bosses (#024)"` toggle in `EncyclopediaView` and redacted `#024` final bosses in `CommandPalette` until revealed or `#024` completed.
- **[H5] Cold `zinc`/`blue` `AccessibleDialog` & `AuthSyncControl`:** Migrated both to Ivalice parchment/indigo (`#fcfaf5` / `#191d2e`, `stone`/`slate`/`indigo`/`amber`), harmonized header pills, and removed duplicate local-status badge.
- **[M1–M7 & L1–L2]** Added synchronous `initTheme()` in `src/main.tsx` (zero FOUC), placed Story header & `Mark Complete` above strategy with empty circle when unchecked, fixed `ThemeToggle` ARIA semantics, rendered `*emphasis*` as styled `<em>`, auto-opened 26-slot map for non-schematic slots, scrubbed all dev jargon (`JSON v1/v2`, `Slot 1`, `capped at 30`, `entries indexed`, `Inline Guide`, `Node-Link Schematic`), used compact single-item snapshots in `AcquisitionGoalCard`, switched `TableSection` to `min-w-[300px] table-auto` + `<caption>`, and aligned `<main max-w-6xl>`.

## Pass 3 — Veteran Final Fantasy 100% Completionist & Fact-Checker
- **[C1] `Dragon Force` & `Goblin Punch` false learnable missions:** Split `Dragon Force` cleanly across `#066/#102` (both), `#031` (Human Blue Mage), `#034/#079/#088` (learn-only class-ribbon), and `#011/#022` (capture-only); removed `#055 White Flowers` from `Goblin Punch` learnable lists (retained on `Goblin` capture).
- **[C2] `#109 Snow Fairy` scheduled before `#225 Malboro Hunt` & missing `Eldena` chapter warnings:** Reordered `post-013` (`225` before `109`), added `Cyril Ice` negotiation `req_items` on `#109`, and added `Eldena` (`1`) to `post-006` and `post-007` `missables` with Viera-eligible join note.
- **[C3] 4 standalone missables omitted from Walkthrough tab:** Populated `missions: [4, 12, 48, 107]` on `lv3-def-less` and wired `placements` matching in `getAcquisitionGoalsForChapter` so `galmia-shoes` (`post-016`), `mindu-gem`, and `gastra-bow` (`post-017`) surface directly in their placement chapters.
- **[H4] Prerequisite-inverted missions in `ROUTE_STOPS`:** Moved `#106 Resistance` to `post-022` with `"Completed To Ambervale (#022)"`; verified `#071` has no in-game `Spiritstone` requirement and ordered `#071 → #072 → #073` cleanly with normalized `(#072)` prerequisite; moved `#165` ahead of `#129` in `post-015`.
- **[H5] `Illusionist`/`Alchemist` command law names:** Corrected `"Phantasm Tech"` → `"Phantasm Skill"` and `"Alchemy Tech"` → `"Alchemy Skill"` in `src/data/jobs.ts`.
- **[H6] Babus `Stop` protection:** Replaced `Ninja Tabi` with `Dark Gear / Star Armlet / Ribbon / Astra` in `src/data/bestiary.ts`.
- **[H7] Mission enemies & rewards:** Fixed `#077` (`Lilith x3`), `#079` (`+ Thundrake (Tiamat)`), `#080` (`+ Vampire (Lich)`), `#081` (`+ Templar (Grissom)`), `#141` (`Friend Badge`), and `#204` (`Silvril`, also merged into `REPEATABLE_ITEMS_RIGHT`).
- **[H8] Finite Genji steals omitted in mission checklists:** Added `#098` `Genji Armor` (`Templar (Buckles)`) and `#096` `Genji Shield` (`Ninja (Hanzou)`) to `extraDirectSources`.
- **[M9–M11 & L12]** Fixed `"Sensor / Mog Peek"` in `InlineDossiers.tsx`, fixed `#004` Cream Water weakness, added `#011` Thundrake capture / `#012` Jagd permadeath + Blue Mage hidden `Tulwar` / `#024` Ezel cutoff + unsaved-steal + focus-Remedi notes, gated `#024` final bosses in Encyclopedia & Command Palette, fixed `#015` `Genji Armor` holder (`Paladin`) in `equipment.ts`, and added `#031`/`#022` to `CAPTURE_REF` `Thundrake`.

## Pass 4 — Application Security Engineer (`security-reviewer`)
- **[H1] `firestore.rules` value/slug/delete hardening:** Scoped strictly to `match /users/{userId}/guides/ffta`, added `schemaVersion is int && schemaVersion == 1`, `checked.values().hasOnly([true])`, `checked.size() <= 2000`, and schema-guarded `allow delete`.
- **[M1] Client/Firestore key-count & `^__.*__$` mismatch:** Aligned `MAX_CHECKED_KEYS = 2000`, rejected empty & `/^__.*__$/` Firestore-reserved keys across `progressSave.ts` and `progress.tsx`.
- **[M2] CI Node 22 vs `firebase@^13.5.1` (`>=24.12.0`):** Updated `.github/workflows/deploy.yml` to `node-version: "24"` and added `"engines": { "node": ">=24.12.0" }` to `package.json`.
- **[M3–M4] Tightened production CSP + dev compatibility:** Injected exact build-time CSP via `vite.config.ts` (`connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com <authDomain>`, `frame-src 'self' <authDomain> https://accounts.google.com`, `img-src 'self' data:`, `style-src 'self'`, zero `*.firebaseio.com` / `*.googleapis.com` wildcards).
- **[M5] Unconfirmed silent cloud overwrite on JSON import:** Added `AccessibleDialog` import confirmation showing current vs. imported count, cloud-overwrite warning, and pre/post-await `uid` guard.
- **[L1–L4]** Restricted CI deploy & secret injection strictly to `refs/heads/main`, serialized `deploy` concurrency, fixed cross-user empty-cloud auto-seed via `resolveSyncBaseline`, updated `.gitignore` to `.env.*` + `!.env.example`, added `referrer` meta, and standardized `Object.create(null)` maps.

## Pass 5 — Performance Engineer
- **[H1] `encyclopedia-data` pulled into initial walkthrough load:** Lazy-loaded `InlineDossiers` in `src/fftaprogression_guide.tsx` and split `shops.ts` into `encyclopedia-shops` so `encyclopedia-data` is completely off the initial walkthrough critical path.
- **[H2] 300-row `Mission Reference` mount spike & O(300) checkbox re-renders:** Added `React.memo` on all row/dossier components with scalar `isChecked` + narrow `acqMask`, gated `<details>` inner bodies behind `onToggle` open state, and added search + 60-mission pagination in `Mission Reference`.
- **[H3] `EncyclopediaView` remounts, unfiltered 375-item cap drop, and cross-tab keystroke scans:** Fixed `key={encyclopediaNavSeq}`, precomputed lowercase `searchText`, gated filters on `currentTab`, gated closed card bodies behind `{isOpen && ...}`, and enforced 80-item pagination across filtered/search views.
- **[M1–M3 & L1–L2]** Added O(1) `Map` indexes in `jobs.ts` and `acquisitions.ts`, hoisted per-chapter static metadata to module scope, switched `CommandPalette` to sticky lazy mount + action descriptors (zero 974-closure rebuilds), replaced 7-subset Inter bundle with Latin-only `@font-face` (`-170.3 KB`), removed unused `@fontsource-variable/jetbrains-mono`, wrapped `equipment.ts` `catalog` in an IIFE, added `loading="lazy" decoding="async"` on `mapGif`, and used `checkVisibility` fast path in `AccessibleDialog`.

## Pass 6 — QA & Accessibility Engineer
- **[H1] Encyclopedia tablist focus loss & ARIA arrow-key navigation:** Fixed `key={encyclopediaNavSeq}`, implemented WAI-ARIA `tablist` roving `tabIndex` + `ArrowRight`/`ArrowLeft`/`Home`/`End`, kept all 4 `tabpanel` wrappers mounted with `hidden` + `tabIndex={0}`.
- **[H2] Chapter Jump `<select>` keyboard trap & `390x844` overflow:** Switched to controlled `<select>` + explicit `Jump` button with `min-w-0 flex-1 max-w-full`.
- **[H3] `CommandPalette` `aria-activedescendant`, `Home`/`End`, and focus transfer:** Set `tabIndex={-1}` on `role="option"`, preserved native `Home`/`End`, wired `restoreFocusOnClose={false}` on selection, and focused destination elements in `scrollToElement`.
- **[M4–M8 & L9]** Fixed heading hierarchy (`h1 → h2 → h3 → h4` with zero skipped levels), added `tabIndex={0}` scroll regions on `DifferenceList`, fixed backdrop drag-release + `onClose` sync, added mission/panel-specific `aria-label`s, touch-toggled status tooltip, `role="status"` live announcements, `min-h-10`/`size-10` touch targets, `<caption>` on reference tables, skip link + `role="banner"`, and `<div role="group">` on inline dossiers.

---

## T2-06 GameFAQs Loop Independent Multi-Pass Review & Remediation

Executed independent read-only review via `reviewer` (`FFTAReviewer`) and `security-reviewer` (`FFTASecurityReviewer`) after expanding the Bestiary (`40` → `91`), adding `MISSION_BATTLE_BRIEFS` (`60+` encounters), and fixing GameFAQs factual discrepancies.

- **Security Review (`FFTASecurityReviewer`):** **0 Critical, 0 High, 0 Medium, 0 Low.** Verified zero XSS/DOM sinks, strict build-time CSP (`vite.config.ts`), hardened `firestore.rules` (`/users/{userId}/guides/ffta`), prototype-pollution & key-cap defenses in `progressSave.ts`, and SHA-pinned minimal-permission GitHub Actions workflow.
- **Full-Stack, UX, Completionist, Performance & Accessibility Review (`FFTAReviewer`):** Identified **0 Critical, 3 High, 3 Medium, 3 Low** — **all 9 remediated and re-verified green**:
  - **[H1] Spoiler search matching in `EncyclopediaView.tsx`:** Matched hidden `spoiler: true` entries strictly against generic redacted terms (`REDACTED_SPOILER_SEARCH_TEXT`) so searching `"Remedi"`, `"Famfrit"`, `"Adrammelech"`, `"Mateus"`, or `"Babus"` before `#024` never reveals hidden boss counts; generalized banner/toggle labels to `"Late-story & postgame bosses"`.
  - **[H2] `#024 Royal Valley` gating in `GlobalMissionRow` & `CommandPalette`:** Concealed `#024` `Rewards`, `Enemies`, and `BattleBriefDossier` behind `"Reveal #024 enemy & final-boss info"` when `!storyCompleted && !isChecked`, and excluded `#024` spoiler enemies/rewards from `filteredGlobalMissions` and `CommandPalette` search indexing when `!storyCompleted` / `!revealLateBosses`.
  - **[H3] Unsaveable `#J10 Decision Time` steal on `Mirror Mail` in `src/acquisitions.ts`:** Replaced `#J10` with `#J04 Immunity Pass` (`Sage`) across `playerGuidance`, `extraDirectSources`, and `assessments`, and regenerated `docs/acquisition-audit.md`.
  - **[M4] Cross-file contradictions (`#005` Famfrit Sleep, `#026` Sword Breaker, `#024` Queen Remedi):** Aligned `guide.ts`, `companionData.ts`, and `bestiary.ts` (`Famfrit` vulnerable to Sleep while immune to KO/Petrify/Charm; Moogle `Thief` holds `Sword Breaker` in `#026`; Battle Queen `Remedi` / `Remedi's Ghost` neutral to all elements while `Li-Grim` absorbs Holy).
  - **[M5] Swapped/mismatched steal carriers (`#J01`, `#064`, `#J02`, `#J05`, `#055`):** Fixed `#J01` (`Warrior`: `Blood Sword`, `Defender`: `El Cid Sword`), `#064` (`White Mage`: `Snake Staff`, `Bishop`: `Cure Staff`, `Black Mage`: `Blaze Robe`, `Time Mage`: `Black Robe`), `#J02` (`Time Mage` named on `Thor Rod` → hidden `Princess Rod`), `#J05` (`Blue Mage official` `Harpe`), and `#055` (`Lv. 6 Goblin` in `BLUE_MAGIC_REF`).
  - **[M6] `docs/CONTENT_VERIFICATION.md` mission-key alignment:** Reconciled T2-06 battle-brief law and reserve-weapon lists verbatim against `src/data/missionBattleBriefs.ts`.
  - **[L7–L9 + Visual QA Polish]** Redacted `"Totema"` badge to `"Boss"` on concealed `CommandPalette` spoilers; cleaned `InlineDossiers` `aria-label` strings (`#000` / `#league-*` omitted) and kept job `Possible Moves:` visible on `Lizard Men!?`; removed editorial `"(reported)"` tag and added `Grissom (Paladin)` target on `#081`; suppressed duplicate `[Boss] [Boss]` family/category pill in `EncyclopediaView` and `InlineDossiers` caught during Chromium screenshot inspection.

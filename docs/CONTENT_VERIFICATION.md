# Final Fantasy Tactics Advance — Content Verification Log (Wave 12)

All gameplay claims, 300 mission records, 24 story strategies, 78 canonical acquisition goals, 20 Blue Magic spells, 20 capturable monsters, 40 Bestiary entries, 45 Job entries, 375 Equipment/Consumable entries, 5 Town Shops + 14 Upgrade Tiers, and the custom Perfect Ivalice node-connection SVG schematic were cross-checked against at least two independent primary authoritative sources (prioritizing ROM-extracted GBA tables when secondary wikis conflicted).

## Primary Authoritative Sources
1. **Terence Fergusson — FFTA Quests Guide v0.95 (ROM-extracted, GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/27277
2. **Terence Fergusson — FFTA Mechanics Guide v0.95 (ROM-extracted, GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26262
3. **jmirk — FFTA Thieves' Guild Guide v2.2 (GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/27821
4. **GlaziusFalconar — Mission Prizes FAQ v1.0 (GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26849
5. **The_Lost_Gamer — Shop Guide v1.3 (GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26352
6. **Crono09 — FFTA Gameplay Guide v1.04 (GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/62342
7. **AstroBlue — Region Create Setups FAQ v0.5 (IGN / GameFAQs)**: https://www.ign.com/articles/2003/11/24/final-fantasy-tactics-advance-region-create-setups-faq-430327
8. **\_deframer\_ & disfordes — Secret Character FAQs (GameFAQs / IGN)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26023
9. **Kikuichimonji3 — Blue Mage Guide v1.5 (GameFAQs)**: https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/25929
10. **Peter O. (Upokecenter) — ROM-extracted FFTA Equipment & Jobs Tables**, **DarthMarth/AlaskaFox Job FAQ** (`faqs/26178`), **EraDktor Weapon FAQ** (`faqs/29777`), **J_Dogg Equipment List** (`faqs/25659`), **Nyst Stealing Guide** (`faqs/25875`), **noz3r0 Walkthrough** (`faqs/25648`), and **Final Fantasy Wiki** (Fandom).

## Major Factual Corrections Applied
- **Story Missions (`#001`–`#024`)**:
  - `#002 Thesis Hunt`: Removed hallucinated `"Monster Mash"` reference (→ `#001 Herb Picking`) and fake Soldier `Mug` / Archer `Aim: Arm` claims (actual: `First Aid`/`Powerbreak`/`Magicbreak`, `Boost`/`Aim: Legs`).
  - `#003 The Cheetahs`: Replaced hallucinated enemy `"White Mage"` target with actual Lv. 5 `Black Mage`.
  - `#005 Twisted Flow`: Corrected `"Sleep on Famfrit"` hallucination (Totemas are immune to Sleep; Sleep the Floateyes/Ahrimans instead).
  - `#007 Diamond Rain`: Fixed `Icedrake x2` count and corrected false claim that Bomb teaches nothing (Bomb teaches `Blowup`).
  - `#008 Hot Awakening`: Corrected false `"standing adjacent stops Logos"` claim (`Logos` hits range 1–3; counter with Law forbidding Charm or Charm immunity).
  - `#009 Magic Wood`: Added missing `Sniper` to `enemies`, corrected Sniper danger (`Doubleshot`, `Beso Toxico`, `Aim: Armor`, `Return Fire`), noted hidden `Cinquedea` steal.
  - `#012`–`#024`: Completed all truncated `enemies` arrays; removed hallucinated `#015` `"Bishop"`, `#018` `"antilaw"` (actual: Advanced Law + automatic Red Card after ~2 rounds without clearing allies), `#019` enemy Sniper `"Aim: Wallet"` (note: `Aim: Wallet` is a real Sniper ability on `Hunt Bow`, 200 AP, just not carried by the `#019` enemy Sniper), `#020` subtitle `"Ambervale"` (→ `"Bervenia Palace"`), `#023` `"Ninja Tabi +6"` (→ `Move +2`, raising Assassin Move 4→6), and `#024` Li-Grim `"Ricca"` (→ `Wicca`).
- **Side Missions (`#025`–`#300`)**:
  - `#087 Free Bervenia!`: Replaced hallucinated FFT PS1 enemies (`Apanda x2`, `Archademon x2`) and wrong location (`Bervenia Palace`) with actual `Ahriman x2, Icedrake x2, Vampire (Gukko)` at `Cyril`.
  - `#034 Magewyrm` (`Delia Dunes`), `#063 Missing Prof` (`Tubola Cave`), `#066 A Dragon's Aid` (`Delia Dunes`), `#075 Free Cadoan!` (`Cadoan`), `#081 The Redwings` (no `Spiritstone` required), `#103`/`#132`/`#185` (`Silvril`, not `Mythril`), `#155 Honor Lost` (`Rusty Sword`, not `Broken Sword` — fixing downstream `#098`, `#285`, `#289`, `#290`), `#209 The Witness` (`1x Random Item (Type 3)`, not fixed `Lost Gun`), `#042` (`Acacia Hat`), plus 40+ scraped-string and typo fixes and `Silvril` added to the Repeatable Quest Items table.
- **Blue Magic (All 20 Spells)**:
  - Fixed `Blowup` (`Natural cast ONLY` — cannot be forced via Beastmaster `Control`), added explicit `Control` requirements to `Mighty Guard`, `Dragon Force`, `White Wind`, and `Angel Whisper`, deduplicated `Dragon Force` sources (8 missions) and `LV? S-Flare` in `ROUTE_STOPS`, and added permanent Lv. 48 missability warning on `LV3 Def-Less`.
- **Acquisitions (78 Verified Goals, 0 Unresolved)**:
  - Resolved all 63 previously-unverified goals against Shops (`Bracers` Sprohm 20+ turfs, `Masamune` Muscadet 24+ turfs, `Seventh Heaven` Baguba Port 28+ turfs), repeatable Type 4–7 pools, Clan Skill prizes (`Cinquedea` Negotiation 30, `Madu` Negotiation 40, `Cactus Stick` Magic 40, `Cachusha` Craft 30, `Angel Ring` Craft 20, `Longbarrel` Appraise 25), fixed rewards (`#285`, `#284`, `#094`), and re-recruitable character gear (`Ritz`, `Babus`, `Shara`).
  - Upgraded `Iceprism` (`#109` + `Cyril Ice`), `Lini` (`The Hero Gaol`), and `Cheney` (`Snake Shield`) to `permanent`; added `#J01` second `Zeus Mace` steal; fixed `#076` `Mog Knight`, `Gabbana Brothers`, `Smuggle Bust`, and `Ritz`/`Babus`/`Shara` recruit warnings; added 6 missing verified permanent/layout missables (`LV3 Def-Less`, `Galmia Shoes`, `Gastra Bow`, `Mindu Gem`, `Genji Helm`, `Rubber Suit`) while pinning 100% of legacy progress keys (`acquired-cinqueda`, `acquired-iceprism-sword`, `acquired-hades-bows`, `acquired-angel-rings`, `acquired-littlevilli`, `miss-global-1..71`).
- **ROM vs. Wiki Discrepancies Resolved**:
  - **Shops Upgrade 7 (22 turfs @ Cyril)**: Confirmed **`Estreledge`** (Terence Mechanics Guide + jmirk Thieves' Guild), NOT `Restorer` (erratum in The_Lost_Gamer's Shop Guide).
  - **Job Unlocks**: `Assassin` = **2 Elementalist + 1 Sniper A-ability**; `Gadgeteer` = **2 Thief A-abilities**; `Illusionist` & `Alchemist` = **3 White Mage + 5 Black Mage A-abilities**.
  - **Equipment**: Omitted non-GBA items (`Fell Sword`, `Lioton`, `Golden Helm`) rather than fabricating rows; reconciled `Peytral` DEF +28, `Leather Garb` DEF +18, `Tiptaptwo` SPD +15 + Nulls Slow, `Bug Soul` Nulls Blind, `Cureall` 350 Gil, `Adaman Vest` 1,400 Gil against ROM-extracted GBA tables.
- **Custom SVG (`PerfectIvaliceSvg.tsx`) Verification**:
  - Cross-checked node-for-node against AstroBlue's `Region Create Setups FAQ` and the actual GBA 26-slot `ffta-map.gif`: `#5 Ulei River` Sands Hub (`#4 Eluut`, `#2 Gotor` → `Galmia Shoes`, `#8 Jeraw`, `#6 Delia` → `Mindu Gem`); `#13 Roda Volcano` 2T+2W Hub (`#12 Nubswood`, `#14 Sprohm`, `Cyril`, `#17 Koringwood` → `Materia Blade`); `#22 Nargai Cave` 3F Hub + `Cyril` 2F+2M Hub (`#18 Aisenfield`, `Giza Plains`, `#23 Ozmonfield` → `Gastra Bow` & `Zeus Mace`); `#19 Lutia Pass` 4T Hub (`#14 Sprohm`, `Cyril`, `#24 Cadoan` → `Rubber Suit`, `#25 Baguba Port` → `Ribbon`).

## Pass 3 Completionist Fact-Check Remediation Log
- **Blue Magic & Capture Truth (`Dragon Force`, `Goblin Punch`, `Thundrake`)**:
  - Split `Dragon Force` sources cleanly across `acquisitions.ts`, `guide.ts`, and `bestiary.ts`: capturable + teaches `Dragon Force` (`#066 A Dragon's Aid`, `#102 Wyrms Awaken`), learnable from enemy Human Blue Mage while Thundrake is capture-only (`#031 Ruby Red`), learnable-only class-ribbon Thundrakes (`#034 Magewyrm`, `#079 Wind Sigil`, `#088 The Worldwyrm`), and capture-only Thundrakes with no `Dragon Force` (`#011 Pale Company`, `#022 To Ambervale`). Added `"Ruby Red (#031)"` and `"To Ambervale (#022)"` to `CAPTURE_REF` `Thundrake.missions`.
  - Removed `#055 White Flowers` from all `Goblin Punch` learnable mission lists (the Lv. 7 Goblin in `#055` has no A-abilities) while retaining `#055` in `Goblin` capture lists.
- **Chronological Walkthrough Ordering & Cutoffs (`ROUTE_STOPS` & `MISSION_REF`)**:
  - Reordered `post-013` so `#225 Malboro Hunt` (`Cyril Ice`) precedes `#109 Snow Fairy` (`Iceprism`), and added `req_items: ["Cyril Ice [Negotiation — required for Iceprism] (Malboro Hunt #225)"]` on `#109`.
  - Added `Eldena` (`missables: [1, 2]` in `post-006`, `missables: [1]` in `post-007`) and clarified that Eldena offers to join after Viera-eligible missions while holding `Elda's Cup`.
  - Moved `#106 Resistance` from `post-006` to `post-022` with `"Completed To Ambervale (#022)"` in its prerequisites.
  - Verified the Clan Borzoi chain (`#242` → `Borzoi's Plan` → `#071` → `#072` → `#073` → `Borzoi's End` → `#195` → `#074` → `#075` → `#076` → `#077` → `#198`): removed the spurious `Spiritstone` requirement from `#071 Nubswood Base` (Terence's Quest Guide lists `[UNUSED]`, and `#198` is downstream of `#071`–`#077`, confirmed by Devin Morgan/AstroBlue, noz3r0, and jmirk), placed `#242` → `#071` → `#072` in `post-006` ahead of `#073` → `#195` → `#074` → `#075` → `#076` in `post-007`, and normalized `#073.prerequisites` to `"Completed Lutia Mop-up (#072)"`.
  - Moved `#165 Hundred-Eye` before `#129 Danger Pass` in `post-015`.
- **Walkthrough Exposure of Standalone Missables & Finite Genji Steals**:
  - Populated `missions: [4, 12, 48, 107]` on `lv3-def-less` and added `placements` metadata (`Gotor Sands`, `Ozmonfield`, `Delia Dunes`) on `galmia-shoes`, `gastra-bow`, and `mindu-gem`, extending `getAcquisitionGoalsForChapter(missionNumbers, manualRecordIds = [], placements = [])` for automatic chapter surfacing.
  - Added direct steal entries for `genji-armor` (`#098 The Hero Blade`, `Templar (Buckles)`) and `genji-shield` (`#096 Shadow Clan`, `Ninja (Hanzou)`), and reconciled the `#015 Scouring Time` `Genji Armor` target to `Paladin` across `equipment.ts`, `acquisitions.ts`, and `guide.ts`.
- **Jobs, Bestiary, Mission Enemies/Rewards, & Story Strategies**:
  - Corrected `Illusionist` command to `"Phantasm Skill"` and `Alchemist` command to `"Alchemy Skill"` in `jobs.ts` (matching GBA FFTA's `"Skills"` Law category).
  - Replaced `Ninja Tabi` with `Dark Gear / Star Armlet / Ribbon / Astra` for Stop protection on Babus's `tacticalTip` in `bestiary.ts`.
  - Fixed `#077 Free Baguba!` (`Lilith x3 (Cindy, Mindy, Sandy)`), `#079 Wind Sigil` (`+ Thundrake (Tiamat)`), `#080 Earth Sigil` (`+ Vampire (Lich)`), `#081 The Redwings` (`+ Templar (Grissom)`), `#141 Young Love` (`Friend Badge`), and `#204 Seeking Silver` (`Silvril`).
  - Updated story strategies for `#004 Desert Peril` (Cream weak to Water, absorbs Thunder, neutral to Fire), `#011 Pale Company` (Thundrake `Capture` reminder), `#012 Jagd Hunt` (Jagd 3-turn/end-of-battle permadeath rule + Blue Mage's hidden `Tulwar`), and `#024 Royal Valley` (pre-`#024` Ezel `Reconciliation` cutoff, non-retained `#024` steals, and Battle 2 Queen Remedi focus-fire alignment with `bestiary.ts`).

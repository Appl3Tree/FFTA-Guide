import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ACQUISITION_GOALS, GLOBAL_MISSABLES, acquisitionDataDiagnostics, getAcquisitionCounts } from "../src/acquisitions.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "docs/acquisition-audit.md");
const counts = getAcquisitionCounts();
const diagnostics = acquisitionDataDiagnostics();
const legacyGoalCount = ACQUISITION_GOALS.filter((goal) => goal.recordIds.length > 0).length;
const standaloneGoalCount = ACQUISITION_GOALS.length - legacyGoalCount;

const escape = (value) => String(value ?? "—").replaceAll("|", "\\|").replaceAll("\n", " ");
const refs = (goal) => goal.references.map((ref) => `[${escape(ref.label)}](${ref.url})`).join(", ") || "—";
const sources = (goal) => [...goal.sources, ...goal.extraMissionSources].map((source) => {
  const mission = source.missions.length
    ? source.missions.map((number) => `#${String(number).padStart(3, "0")}`).join(", ")
    : source.placements?.length
      ? `${source.locationLabel || "World Map"} [placements: ${source.placements.join(", ")}]`
      : source.locationLabel || "un-numbered event";
  const target = source.target ? `; ${source.target}` : "";
  const qualifiers = [source.rarity, source.hidden ? "Hidden item" : undefined].filter(Boolean).join(", ");
  const rec = source.recordId !== undefined ? ` (record ${source.recordId})` : "";
  return `${mission}${target}; ${source.method}${qualifiers ? `; ${escape(qualifiers)}` : ""}; availability: ${escape(source.availability)}${rec} — ${escape(source.note)}`;
}).join("<br />") || "No mission source recorded; see item rationale.";

const riskLabel = (missability) => {
  if (missability === "permanent") return "permanent";
  if (missability === "conditional") return "conditional (layout/finite)";
  if (missability === "recoverable") return "recoverable (verified)";
  return "unverified risk";
};

const lines = [
  "# Acquisition audit",
  "",
  "> Generated from `src/acquisitions.ts` by `npm run audit:acquisitions`. Each canonical goal is listed once; all 71 legacy record IDs and their original checkbox keys remain preserved alongside newly verified permanent and map-layout missables.",
  "",
  "## Scope and current counts",
  "",
  `- ${GLOBAL_MISSABLES.length} original record IDs and ${diagnostics.entries} original item/opportunity entries map to ${legacyGoalCount} legacy canonical goals, plus ${standaloneGoalCount} newly added verified permanent/layout missables = **${ACQUISITION_GOALS.length} canonical acquisition goals** (${diagnostics.unresolvedGoals.length} unresolved).`,
  `- Permanent missables: ${counts.permanent}. These alone contribute to the permanent-missables tracker.`,
  `- Recommended acquisitions: ${counts.recommended}. All verified recoverable via Town Shops, repeatable Type 4–7 mission reward pools, guaranteed Clan Skill prizes, fixed mission rewards, or re-recruitable secret characters.`,
  `- Conditional / caution: ${counts.conditional}. Map-layout-dependent finite steals/treasures and timing/choice cautions.`,
  `- Optional / repeatable: ${counts.optional}. Easily repeated or infinitely shop-buyable early bonuses.`,
  "- Qualifiers such as `[Hidden]` and `(Rare)` are source metadata, not separate ownership goals.",
  "",
  "## Corrections and verified source rules",
  "",
  "- **Wyrmstone / Pallanza:** Quest Guide marks Wyrmstone `UNUSED` in A Dragon's Aid (#066). Carrying Wyrmstone (from Ruby Red #031) into any mission that does not consume it — including fast dispatch missions — triggers Pallanza's join offer.",
  "- **Lini & Cheney:** Upgraded to `permanent` — neither The Hero Gaol (#062) nor Snake Shield (#165) has any replacement source if discarded.",
  "- **Iceprism (`#109` Snow Fairy):** Upgraded to `permanent` — canonical name is `Iceprism` (Greatsword), requiring `Cyril Ice` (not 'Ice Cream') from repeatable Malboro Hunt (#225); sole single-player source.",
  "- **Lutia Mop-Up (#072) — Bracers, Hades Bow, Angel Ring:** Mission #072 is one-time (flee/reaccept exploit excluded), but all three have verified later single-player sources: Bracers at Sprohm Shop (20+ turfs) + recurring battles + Cid; Hades Bow in repeatable Type 5 rewards (#203, #239) + #029/#J03; Angel Ring guaranteed at Craft Lv. 20 + postgame Immunity Pass (#J04).",
  "- **Repeatable Type 4–7 random reward pools:** Verified in Terence's Quest Guide and GlaziusFalconar's Mission Prizes FAQ — Type 4 (`#120`, `#202`, `#226`, `#231`), Type 5 (`#203`, `#239`), Type 6 (`#057`, `#117`, `#119`, `#236`), Type 7 (`#043`, `#116`, `#118`).",
  "- **Shop-buyable steals:** Bracers (Sprohm, 20+ turfs), Masamune (Muscadet, 24+ turfs), and Seventh Heaven (Baguba Port, 28+ turfs) are infinitely purchasable late game.",
  "- **Postgame secret recruits (Ritz, Babus, Shara, Cid):** Verified via Secret Character FAQ — Ritz requires #107 Old Friends + Mortal Snow (re-recruitable via Ritz's Offer in Kingmoon; no link to Reconciliation); Babus recurs in Madmoon / Doned Here!; Shara recurs in Huntmoon via A Maiden's Cry; Cid unlocks after all 300 solo-completable numbered missions via Cleanup Time (#J01).",
  "- **Map-layout finite steals & newly added missables:** Materia Blade, Genji Armor (including #015 Templar and #098 Templar Buckles), Genji Shield (including #096 Assassin in Shadow Clan), Tulwar, Zeus Mace (including a second hidden steal in Cleanup Time #J01), and Silver Coat belong in the conditional group. Materia Blade is permanently missable if the #020 steal is missed and neither Treasure Hunt nor Catch is available. The six added goals are `LV3 Def-Less` (permanently missable per Human past Lv. 48; linked to #004, #012, #048, #107), `Galmia Shoes` (3 Sands Treasure Hunt at Gotor Sands), `Gastra Bow` (3 Fields at Ozmonfield or Lv. 50 Catch), `Mindu Gem` (4 Sands at Delia Dunes / 2 Bogs + 2 Caves or #J06), `Genji Helm` (#098, #J07, or 2 Fields + 2 Caves), and `Rubber Suit` (#013, #019, #023, #J03, or 3 Towns).",
  "- **Encounter & typo fixes:** Fire Sigil (#076) target corrected to Mog Knight; Wanted! (#026) corrected to Gabbana Brothers; Scouring Time (#015) Genji Armor target corrected to Templar; Shadow Clan (#096) Genji Shield target corrected to Assassin; Dragon Force split cleanly across capturable+learnable (#066, #102), enemy Human Blue Mage (#031), class-ribbon learnable-only (#034, #079, #088), and capture-only Thundrakes (#011, #022); White Flowers (#055) removed from Goblin Punch learnable sources (Lv. 6 Goblin has no A-abilities) while retained for Goblin capture; Smuggle Bust (#105), Missing Prof (#063), To Ambervale (#022), Magewyrm (#034), Wyrms Awaken (#102), Cinquedea, and Quiet Sands (#018) vs Present Day (#020) Battle 2 Llednar details verified.",
  "",
  "## Walkthrough timing and remaining conditions",
  "",
  "Chapter counters include canonical goals linked to missions listed in that progression interval, with numbered mission prerequisites checked against earlier intervals and earlier mission entries in the same interval. A source gated by a later numbered mission is not counted in an earlier mission row. Non-numbered requirements such as calendar or pub eligibility, map placements, required items, and cutscenes are retained on the mission reference; chapter counters do not infer whether the player has satisfied those conditions.",
  "",
  "## Source references",
  "",
  "- [Quest Guide (Terence Fergusson)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/27277)",
  "- [Mechanics Guide (Terence Fergusson)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26262)",
  "- [Thieves' Guild Guide (jmirk)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/27821)",
  "- [Mission Prizes FAQ (GlaziusFalconar)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26849)",
  "- [Shop Guide (The_Lost_Gamer)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26352)",
  "- [Stealing Guide (Nyst)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/25875)",
  "- [Secret Character FAQ (_deframer_)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/26023)",
  "- [Blue Mage Guide (Kikuichimonji3)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/25929)",
  "- [Gameplay Guide (Crono09)](https://gamefaqs.gamespot.com/gba/560436-final-fantasy-tactics-advance/faqs/62342)",
  "- [Final Fantasy Wiki (FFTA)](https://finalfantasy.fandom.com/wiki/Final_Fantasy_Tactics_Advance)",
  "",
  "## Goal-by-goal record",
  "",
  "| Canonical goal | Group / missability | Priority / verification | Original record IDs | Current sources and documented alternatives | Rationale | References |",
  "| --- | --- | --- | --- | --- | --- | --- |",
];

for (const goal of ACQUISITION_GOALS) {
  const sourcesAndAlternatives = [sources(goal), `Alternatives: ${escape(goal.alternatives.join(" "))}`].join("<br /><br />");
  const recIds = goal.recordIds.length ? goal.recordIds.join(", ") : "—";
  lines.push(`| ${escape(goal.item)} | ${escape(goal.group)} / ${escape(riskLabel(goal.missability))} | ${escape(goal.priority)} / ${escape(goal.verification)} | ${recIds} | ${sourcesAndAlternatives} | ${escape(goal.rationale || goal.summary)} | ${refs(goal)} |`);
}

lines.push(
  "",
  "## Progress compatibility",
  "",
  "All existing `miss-global-1..71`, `acquired-<id>`, `blue-<name>`, and `cap-<name>` keys remain 100% preserved across localStorage, v1/v2 save exports, and Firestore `/users/{uid}/guides/ffta`. Corrected display names pin their legacy canonical IDs (`cinqueda` for Cinquedea, `iceprism-sword` for Iceprism, `hades-bows` for Hades Bow, `angel-rings` for Angel Ring, `r4-anti-law` for R4 Antilaw, `littlevilli` for Littlevili) so zero saved user progress is lost. `LV3 Def-Less` uses `blue-lv3-def-less` so it shares one checkbox with the Blue Magic Reference panel.",
  "",
);

await mkdir(dirname(output), { recursive: true });
await writeFile(output, lines.join("\n"), "utf8");
console.log(`Wrote ${output}`);

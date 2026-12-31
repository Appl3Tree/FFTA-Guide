import assert from "node:assert/strict";
import test from "node:test";
import {
  ACQUISITION_GOALS,
  GLOBAL_MISSABLES,
  acquisitionCheckedKey,
  acquisitionDataDiagnostics,
  acquisitionProgressKey,
  canonicalAcquisitionId,
  getAcquisitionCounts,
  getAcquisitionGoalByRecordId,
  getAcquisitionGoalsForChapter,
  getAcquisitionGoalsForDirectMission,
  getAcquisitionPreparationsForMission,
  getAcquisitionGoalsForMission,
  getAcquisitionProgressCounts,
  getAcquisitionPlayerCopy,
  getAcquisitionSourceMissions,
  getChronologicallyAvailableMissionNumbers,
} from "../src/acquisitions.ts";

const byId = new Map(ACQUISITION_GOALS.map((goal) => [goal.id, goal]));

const LEGACY_CHECKED_KEYS = [
  "acquired-adaman-blade", "acquired-aegis-shield", "acquired-angel-rings", "acquired-arch-sword",
  "acquired-babus", "acquired-bangaa-helm", "acquired-bone-plate", "acquired-bracers",
  "acquired-brint-set", "acquired-cachusha", "acquired-cactus-stick", "acquired-calling-gun",
  "acquired-cheer-staff", "acquired-cheney", "acquired-chill-rod", "acquired-cid",
  "acquired-cinqueda", "acquired-dark-gear", "blue-dragon-force", "acquired-eldena",
  "acquired-ezel", "acquired-femme-fatale", "acquired-free-bervenia-087", "acquired-full-life-ability",
  "acquired-galmia-set", "acquired-genji-armlets", "acquired-genji-armor", "acquired-genji-shield",
  "cap-goblin", "blue-goblin-punch", "acquired-gupti-aga", "acquired-hades-bows",
  "acquired-iceprism-sword", "acquired-life-crosier", "acquired-lini", "acquired-littlevilli",
  "acquired-longbarrel", "acquired-lordly-robe", "acquired-lotus-mace", "acquired-madu",
  "acquired-mandragora", "acquired-masamune", "acquired-master-bow", "acquired-materia-blade",
  "acquired-max-s-oathbow", "acquired-maximillian", "acquired-mirage-vest", "acquired-mirror-mail",
  "acquired-nike-bow", "acquired-nirvana-staff", "acquired-orichalcum", "acquired-outsider",
  "acquired-pallanza", "acquired-petalchaser", "acquired-quin", "acquired-r4-anti-law",
  "acquired-ribbon", "acquired-ritz", "acquired-save-the-queen", "acquired-scorpion-tail",
  "acquired-seventh-heaven", "acquired-shara", "acquired-silver-coat", "acquired-spring-staff",
  "acquired-steal-weapon-ability", "acquired-stopshot-ability", "acquired-sword-breaker", "cap-thundrake",
  "acquired-tulwar", "acquired-venus-blade", "acquired-vigilante", "acquired-zeus-mace",
];

test("all 71 legacy records, 104 entries, and 6 new missables resolve to 78 verified canonical goals", () => {
  const report = acquisitionDataDiagnostics();
  assert.equal(report.records, 71);
  assert.equal(report.entries, 104);
  assert.equal(report.goals, 78);
  assert.deepEqual(report.duplicateIds, []);
  assert.deepEqual(report.duplicateRecordIds, []);
  assert.deepEqual(report.missingRecordIds, []);
  assert.deepEqual(report.unmappedEntries, []);
  assert.deepEqual(report.invalidMissionNumbers, []);
  assert.deepEqual(report.permanentGoalsWithoutVerifiedEvidence, []);
  assert.deepEqual(report.unresolvedGoals, []);
  for (const record of GLOBAL_MISSABLES) {
    for (const item of record.missable) {
      assert.ok(byId.has(canonicalAcquisitionId(item)), `missing ${record.id}: ${item}`);
    }
  }
});

test("canonicalization pins legacy IDs while displaying corrected in-game item names", () => {
  assert.equal(canonicalAcquisitionId("Chill Rod [Hidden]"), "chill-rod");
  assert.equal(canonicalAcquisitionId("Cactus Stick (Rare) [Hidden]"), "cactus-stick");
  assert.equal(canonicalAcquisitionId("Steal Weapon ability"), canonicalAcquisitionId("Steal Weapon Ability"));
  assert.equal(canonicalAcquisitionId("Cinquedea"), "cinqueda");
  assert.equal(canonicalAcquisitionId("Cinqueda [Hidden]"), "cinqueda");
  assert.equal(canonicalAcquisitionId("Iceprism"), "iceprism-sword");
  assert.equal(canonicalAcquisitionId("Iceprism Sword (Rare)"), "iceprism-sword");
  assert.equal(canonicalAcquisitionId("Hades Bow"), "hades-bows");
  assert.equal(canonicalAcquisitionId("Hades Bows"), "hades-bows");
  assert.equal(canonicalAcquisitionId("Angel Ring"), "angel-rings");
  assert.equal(canonicalAcquisitionId("Angel Rings"), "angel-rings");
  assert.equal(canonicalAcquisitionId("R4 Antilaw"), "r4-anti-law");
  assert.equal(canonicalAcquisitionId("R4 Anti-Law"), "r4-anti-law");
  assert.equal(canonicalAcquisitionId("Littlevili"), "littlevilli");
  assert.equal(canonicalAcquisitionId("Littlevilli"), "littlevilli");
  assert.equal(canonicalAcquisitionId("LV3 Def-Less"), "lv3-def-less");
  assert.notEqual(canonicalAcquisitionId("Goblin"), canonicalAcquisitionId("Goblin Punch"));

  assert.equal(byId.get("cinqueda").item, "Cinquedea");
  assert.equal(byId.get("iceprism-sword").item, "Iceprism");
  assert.equal(byId.get("hades-bows").item, "Hades Bow");
  assert.equal(byId.get("angel-rings").item, "Angel Ring");
  assert.equal(byId.get("littlevilli").item, "Littlevili");

  const currentCheckedKeys = new Set(ACQUISITION_GOALS.map(acquisitionCheckedKey));
  for (const legacyKey of LEGACY_CHECKED_KEYS) {
    assert.ok(currentCheckedKeys.has(legacyKey), `broken legacy progress key: ${legacyKey}`);
  }
});

test("duplicate encounter appearances share one goal and one progress key", () => {
  const madu = byId.get("madu");
  assert.ok(madu);
  assert.deepEqual(madu.recordIds, [18, 55, 66, 67]);
  assert.equal(ACQUISITION_GOALS.filter((goal) => goal.id === "madu").length, 1);
  assert.equal(getAcquisitionGoalsForMission(19).filter((goal) => goal.id === "madu").length, 1);
  assert.equal(acquisitionProgressKey(madu), "acquired:madu");
});

test("all 78 goals have verified counts and accurate missability classifications", () => {
  const counts = getAcquisitionCounts();
  assert.deepEqual(counts, { permanent: 11, recommended: 47, conditional: 18, optional: 2 });

  const permanent = ACQUISITION_GOALS.filter((goal) => goal.group === "permanent");
  assert.deepEqual(permanent.map((goal) => goal.id).sort(), [
    "cheney",
    "dragon-force",
    "eldena",
    "galmia-shoes",
    "goblin",
    "goblin-punch",
    "iceprism-sword",
    "lini",
    "lv3-def-less",
    "quin",
    "thundrake",
  ]);
  assert.ok(permanent.every((goal) => goal.verification === "verified" && goal.missability === "permanent"));
  assert.ok(ACQUISITION_GOALS.every((goal) => goal.verification === "verified" && goal.missability !== "unverified"));
  assert.equal(ACQUISITION_GOALS.filter((goal) => goal.kind === "steal" && goal.group === "recommended").length, 47);
  assert.ok(ACQUISITION_GOALS.filter((goal) => goal.group === "recommended").every((goal) => goal.missability === "recoverable"));
});

test("map-layout finite steals and newly added conditional goals stay marked conditional", () => {
  for (const id of [
    "tulwar",
    "zeus-mace",
    "silver-coat",
    "genji-armor",
    "genji-shield",
    "genji-helm",
    "rubber-suit",
    "gastra-bow",
    "mindu-gem",
  ]) {
    const goal = byId.get(id);
    assert.ok(goal, `missing ${id}`);
    assert.equal(goal.group, "conditional", `${id} should be conditional`);
    assert.equal(goal.missability, "conditional", `${id} missability should be conditional`);
    assert.equal(goal.verification, "verified");
    assert.ok(goal.alternatives.length > 0);
  }

  const materiaBlade = byId.get("materia-blade");
  assert.equal(materiaBlade.group, "conditional");
  assert.equal(materiaBlade.missability, "permanent");
  assert.equal(materiaBlade.verification, "verified");

  const zeusMace = byId.get("zeus-mace");
  assert.ok(zeusMace.sources.some((s) => s.missions.includes(14) && s.hidden));
  assert.ok(zeusMace.sources.some((s) => s.locationLabel === "Cleanup Time (#J01)" && s.hidden && /Sage/i.test(s.target)));
});

test("verified shop, repeatable-pool, clan-skill, and re-recruitable steals are recoverable", () => {
  assert.equal(byId.get("bracers").group, "optional");
  assert.equal(byId.get("bracers").missability, "recoverable");
  assert.equal(byId.get("hades-bows").group, "recommended");
  assert.equal(byId.get("hades-bows").missability, "recoverable");
  assert.equal(byId.get("angel-rings").group, "recommended");
  assert.equal(byId.get("angel-rings").missability, "recoverable");

  for (const id of [
    "masamune", "seventh-heaven", "chill-rod", "sword-breaker", "steal-weapon-ability",
    "cinqueda", "madu", "cachusha", "cactus-stick", "longbarrel", "adaman-blade",
    "calling-gun", "bangaa-helm", "maximillian", "save-the-queen", "lotus-mace",
    "mirage-vest", "aegis-shield", "ribbon", "femme-fatale", "brint-set", "galmia-set",
  ]) {
    const goal = byId.get(id);
    assert.ok(goal, `missing ${id}`);
    assert.equal(goal.group, "recommended", `${id} should be recommended`);
    assert.equal(goal.missability, "recoverable", `${id} should be recoverable`);
    assert.equal(goal.verification, "verified");
  }
});

test("mission links resolve and repeated opportunities reuse goal state", () => {
  const chill = getAcquisitionGoalsForMission(45).find((goal) => goal.id === "chill-rod");
  assert.ok(chill);
  assert.equal(getAcquisitionGoalsForMission(61).filter((goal) => goal.id === "chill-rod").length, 1);
  assert.ok(getAcquisitionGoalsForMission(123).some((goal) => goal.id === "eldena"));
  assert.ok(getAcquisitionGoalsForMission(168).some((goal) => goal.id === "eldena"));
  assert.ok(getAcquisitionGoalsForMission(62).some((goal) => goal.id === "lini"));
  assert.ok(getAcquisitionGoalsForMission(165).some((goal) => goal.id === "cheney"));
  assert.ok(getAcquisitionGoalsForMission(98).some((goal) => goal.id === "genji-helm"));
  assert.ok(getAcquisitionGoalsForDirectMission(98).some((goal) => goal.id === "genji-armor"));
  assert.ok(getAcquisitionGoalsForDirectMission(96).some((goal) => goal.id === "genji-shield"));
  assert.ok(getAcquisitionGoalsForMission(13).some((goal) => goal.id === "rubber-suit"));
  assert.ok(getAcquisitionGoalsForMission(19).some((goal) => goal.id === "rubber-suit"));
  assert.ok(getAcquisitionGoalsForMission(23).some((goal) => goal.id === "rubber-suit"));
  assert.ok(getAcquisitionGoalsForMission(11).some((goal) => goal.id === "thundrake"));
  assert.ok(!getAcquisitionGoalsForMission(11).some((goal) => goal.id === "dragon-force"));
  assert.ok(!getAcquisitionGoalsForMission(22).some((goal) => goal.id === "dragon-force"));
  assert.ok(getAcquisitionGoalsForMission(66).some((goal) => goal.id === "dragon-force"));
  assert.ok(getAcquisitionGoalsForMission(31).some((goal) => goal.id === "dragon-force"));
  assert.ok(getAcquisitionGoalsForMission(55).some((goal) => goal.id === "goblin"));
  assert.ok(!getAcquisitionGoalsForMission(55).some((goal) => goal.id === "goblin-punch"));
  assert.ok(getAcquisitionGoalsForMission(44).some((goal) => goal.id === "goblin-punch"));
  assert.ok(getAcquisitionGoalsForMission(4).some((goal) => goal.id === "lv3-def-less"));
  assert.ok(getAcquisitionGoalsForMission(12).some((goal) => goal.id === "lv3-def-less"));
  assert.ok(getAcquisitionGoalsForMission(48).some((goal) => goal.id === "lv3-def-less"));
  assert.ok(getAcquisitionGoalsForMission(107).some((goal) => goal.id === "lv3-def-less"));
});

test("Dragon Force, Goblin Punch, Genji Armor (#098), and Genji Shield (#096) sources match FFTA unit tables", () => {
  const dragonForce = byId.get("dragon-force");
  assert.deepEqual(getAcquisitionSourceMissions(dragonForce).sort((a, b) => a - b), [31, 34, 66, 79, 88, 102]);
  const thundrake = byId.get("thundrake");
  assert.deepEqual(getAcquisitionSourceMissions(thundrake).sort((a, b) => a - b), [11, 22, 31, 66, 102]);

  const goblinPunch = byId.get("goblin-punch");
  assert.deepEqual(getAcquisitionSourceMissions(goblinPunch).sort((a, b) => a - b), [32, 37, 44, 49]);
  const goblin = byId.get("goblin");
  assert.deepEqual(getAcquisitionSourceMissions(goblin).sort((a, b) => a - b), [32, 37, 44, 49, 55]);

  const genjiArmor = byId.get("genji-armor");
  assert.ok(genjiArmor.sources.some((source) => source.missions.includes(98) && source.target === "Templar (Buckles)"));
  assert.ok(genjiArmor.sources.some((source) => source.missions.includes(15) && source.target === "Paladin"));

  const genjiShield = byId.get("genji-shield");
  assert.ok(genjiShield.sources.some((source) => source.missions.includes(96) && source.target === "Ninja (Hanzou)"));

  for (const goal of ACQUISITION_GOALS) {
    assert.equal(goal.checkedKey, acquisitionCheckedKey(goal), `${goal.id} precomputed checkedKey matches helper`);
  }
});

test("chapter placement matching exposes standalone Treasure Hunt missables without breaking legacy callers", () => {
  assert.ok(!getAcquisitionGoalsForChapter([]).some((goal) => goal.id === "galmia-shoes"));
  const post016 = getAcquisitionGoalsForChapter([], [], ["Gotor Sands", "Jagd Ahli"]);
  assert.ok(post016.some((goal) => goal.id === "galmia-shoes"), "Galmia Shoes surfaces when Gotor Sands is placed");
  assert.ok(!post016.some((goal) => goal.id === "gastra-bow"));
  assert.ok(!post016.some((goal) => goal.id === "mindu-gem"));

  const post017 = getAcquisitionGoalsForChapter([], [], ["Delia Dunes", "Ozmonfield"]);
  assert.ok(post017.some((goal) => goal.id === "gastra-bow"), "Gastra Bow surfaces when Ozmonfield is placed");
  assert.ok(post017.some((goal) => goal.id === "mindu-gem"), "Mindu Gem surfaces when Delia Dunes is placed");
  assert.ok(!post017.some((goal) => goal.id === "galmia-shoes"));

  const withLv3 = getAcquisitionGoalsForChapter([4]);
  assert.ok(withLv3.some((goal) => goal.id === "lv3-def-less"), "LV3 Def-Less surfaces during early Antlion chapters");
});

test("chapter membership uses only sources available in the chapter and deduplicates repeated goals", () => {
  const firstOpportunity = getAcquisitionGoalsForChapter([45]);
  const laterOpportunity = getAcquisitionGoalsForChapter([61]);
  assert.equal(firstOpportunity.filter((goal) => goal.id === "chill-rod").length, 1);
  assert.ok(!firstOpportunity.some((goal) => goal.id === "longbarrel"));
  assert.equal(laterOpportunity.filter((goal) => goal.id === "chill-rod").length, 1);
  assert.ok(laterOpportunity.some((goal) => goal.id === "longbarrel"));
  assert.deepEqual(getAcquisitionSourceMissions(byId.get("chill-rod"), [45]), [45]);
  assert.deepEqual(getAcquisitionSourceMissions(byId.get("chill-rod"), [61]), [61]);
  assert.ok(!getAcquisitionGoalsForChapter([31]).some((goal) => goal.id === "pallanza"), "obtaining the setup item does not prematurely count Pallanza as acquired");
  assert.equal(getAcquisitionPreparationsForMission(31).find(({ goal }) => goal.id === "pallanza")?.source.method, "Obtain Wyrmstone as a mission item");
  assert.deepEqual(getAcquisitionSourceMissions(byId.get("pallanza"), [31]), [], "setup-item source does not link as the recruitment source");
  assert.equal(getAcquisitionGoalsForChapter([45], [17]).filter((goal) => goal.id === "chill-rod").length, 1, "source and legacy record references remain one canonical goal");
  assert.ok(getAcquisitionGoalsForChapter([], [7]).some((goal) => goal.id === "ezel"), "manual cutoff record remains assigned to its endgame chapter");
});

test("chronology filters mission acquisition sources until numbered prerequisites are available", () => {
  const prerequisites = new Map([
    [31, ["Completed Wyrms Awaken (#102)"]],
    [45, ["Completed Mission (#044)"]],
    [32, ["Obtained The Hero Gaol", "Bardmoon only"]],
  ]);
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([31], [17], prerequisites), []);
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([45], [], prerequisites), []);
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([45], [44], prerequisites), [45]);
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([31, 102, 66], [17], new Map([
    [31, ["Completed Wyrms Awaken (#102)"]],
    [66, ["Completed Wyrms Awaken (#102)"]],
  ])), [102, 66], "a prerequisite later in the same block does not expose its acquisition early");
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([102, 31, 66], [17], new Map([
    [31, ["Completed Wyrms Awaken (#102)"]],
    [66, ["Completed Wyrms Awaken (#102)"]],
  ])), [102, 31, 66], "same-interval prerequisite can be completed before the gated source mission");
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([31, 31], [102], prerequisites), [31]);
  assert.deepEqual(getChronologicallyAvailableMissionNumbers([32], [], prerequisites), [32], "non-numeric requirements stay attached to their mission rather than being guessed");
  const earlyMissionSources = getChronologicallyAvailableMissionNumbers([45], [], prerequisites);
  assert.ok(!getAcquisitionGoalsForChapter(earlyMissionSources).some((goal) => goal.id === "chill-rod"));
});

test("canonical progress counts are exclusive and respond to check and uncheck", () => {
  const chill = byId.get("chill-rod");
  const quin = byId.get("quin");
  const tulwar = byId.get("tulwar");
  const littlevilli = byId.get("littlevilli");
  const goals = [chill, quin, tulwar, littlevilli, chill];
  const key = acquisitionCheckedKey(chill);
  assert.equal(key, "acquired-chill-rod");

  const checked = { [key]: true, "quest-global-45": true, "miss-global-7": true };
  const completed = getAcquisitionProgressCounts(goals, checked);
  assert.deepEqual(completed.total, { permanent: 1, recommended: 1, conditional: 1, optional: 1 });
  assert.deepEqual(completed.completed, { permanent: 0, recommended: 1, conditional: 0, optional: 0 });
  assert.deepEqual(getAcquisitionProgressCounts(goals, {}), {
    total: { permanent: 1, recommended: 1, conditional: 1, optional: 1 },
    completed: { permanent: 0, recommended: 0, conditional: 0, optional: 0 },
  });
  assert.equal(getAcquisitionProgressCounts([chill], { "quest-global:45": true }).completed.recommended, 0, "mission completion alone never implies item ownership");
  assert.equal(ACQUISITION_GOALS.filter((goal) => goal.group === "permanent").length, 11);
  assert.equal(ACQUISITION_GOALS.filter((goal) => goal.group === "recommended").length, 47);
  assert.equal(ACQUISITION_GOALS.filter((goal) => goal.group === "conditional").length, 18);
  assert.equal(ACQUISITION_GOALS.filter((goal) => goal.group === "optional").length, 2);
});

test("source rarity and hidden-item qualifiers remain visible metadata", () => {
  const hiddenChill = byId.get("chill-rod").sources.find((source) => source.missions.includes(45));
  const rareCactus = byId.get("cactus-stick").sources.find((source) => source.missions.includes(10));
  const hiddenZeusJ01 = byId.get("zeus-mace").sources.find((source) => source.locationLabel === "Cleanup Time (#J01)");
  assert.equal(hiddenChill.hidden, true);
  assert.equal(rareCactus.rarity, "Rare");
  assert.equal(rareCactus.hidden, true);
  assert.equal(hiddenZeusJ01.hidden, true);
});

test("player-facing guidance covers all 78 goals without exposing audit language", () => {
  const missionName = (number) => `Mission #${String(number).padStart(3, "0")}`;
  const prohibited = /verification|verified|unverified|documented|assessment|legacy record|repeatability|source confidence|audit/i;
  assert.equal(ACQUISITION_GOALS.length, 78);
  for (const goal of ACQUISITION_GOALS) {
    const copy = getAcquisitionPlayerCopy(goal, missionName);
    assert.ok(copy.label, `${goal.id} needs a player-facing label`);
    assert.ok(copy.instruction, `${goal.id} needs an actionable instruction`);
    assert.ok(!copy.instruction.startsWith("Check this opportunity"), `${goal.id} needs item-specific guidance`);
    assert.ok(!prohibited.test(JSON.stringify(copy)), `${goal.id} exposes research terminology`);
  }
});

test("source citations stay with the research data, outside player-facing copy", () => {
  const chill = byId.get("chill-rod");
  const copy = getAcquisitionPlayerCopy(chill);
  assert.ok(chill.references.length > 0, "research references remain available internally");
  assert.equal(Object.hasOwn(copy, "references"), false);
});

test("recruitment instructions do not turn cutoff missions into false acquisition alternatives", () => {
  for (const id of ["eldena", "pallanza", "quin", "littlevilli", "iceprism-sword", "r4-anti-law", "free-bervenia-087", "galmia-shoes", "gastra-bow", "mindu-gem"]) {
    const copy = getAcquisitionPlayerCopy(byId.get(id));
    assert.deepEqual(copy.otherOpportunities, [], `${id} should not repeat its own mission as another opportunity`);
  }
  const goblin = getAcquisitionPlayerCopy(byId.get("goblin"), (n) => `Quest ${n}`);
  assert.deepEqual(goblin.otherOpportunities, ["Quest 32", "Quest 37", "Quest 44", "Quest 49", "Quest 55"]);
  const goblinPunch = getAcquisitionPlayerCopy(byId.get("goblin-punch"), (n) => `Quest ${n}`);
  assert.deepEqual(goblinPunch.otherOpportunities, ["Quest 32", "Quest 37", "Quest 44", "Quest 49"]);
  const dragonForce = getAcquisitionPlayerCopy(byId.get("dragon-force"), (n) => `Quest ${n}`);
  assert.deepEqual(dragonForce.otherOpportunities, ["Quest 31", "Quest 34", "Quest 66", "Quest 79", "Quest 88", "Quest 102"]);
  const lv3DefLess = getAcquisitionPlayerCopy(byId.get("lv3-def-less"), (n) => `Quest ${n}`);
  assert.deepEqual(lv3DefLess.otherOpportunities, ["Quest 4", "Quest 12", "Quest 48", "Quest 107"]);
});

test("player copy gives contextual steal targets, timing, and accurate alternatives", () => {
  const missionName = (number) => ({
    10: "Emerald Keep (#010)",
    12: "Jagd Hunt (#012)",
    14: "Golden Clock (#014)",
    23: "Over the Hill (#023)",
    45: "Frosty Mage (#045)",
    61: "Hit Again! (#061)",
    72: "Lutia Mop-Up (#072)",
  }[number] ?? `Mission #${String(number).padStart(3, "0")}`);

  const chillRod = byId.get("chill-rod");
  const chillGlobal = getAcquisitionPlayerCopy(chillRod, missionName);
  assert.equal(chillGlobal.label, "Strongly Recommended");
  assert.match(chillGlobal.instruction, /Steal from Nu Mou Black Mage during Frosty Mage/);
  assert.match(chillGlobal.note, /Type 6/i);
  assert.match(chillGlobal.otherOpportunities.join(" "), /Hit Again! \(#061\)/);
  const chillLaterMission = getAcquisitionPlayerCopy(chillRod, missionName, 61);
  assert.match(chillLaterMission.instruction, /Hit Again! \(#061\)/);
  assert.doesNotMatch(chillLaterMission.instruction, /hidden/i);

  const tulwar = getAcquisitionPlayerCopy(byId.get("tulwar"), missionName, 12);
  assert.match(tulwar.instruction, /Steal from Blue Mage during Jagd Hunt/);
  assert.match(tulwar.note, /Treasure Hunt/i);

  const zeus = getAcquisitionPlayerCopy(byId.get("zeus-mace"), missionName);
  assert.match(zeus.instruction, /Golden Clock \(#014\)/);
  assert.deepEqual(zeus.otherOpportunities, ["Steal from Sage (Item) during Cleanup Time (#J01) (hidden)."]);

  const angelRing = getAcquisitionPlayerCopy(byId.get("angel-rings"), missionName, 72);
  assert.equal(angelRing.label, "Strongly Recommended");
  assert.match(angelRing.instruction, /Steal from Black Mage/);
  assert.match(angelRing.note, /Craft Lv\. 20/i);

  const bracers = getAcquisitionPlayerCopy(byId.get("bracers"), missionName, 72);
  assert.equal(bracers.label, "Optional");
  assert.match(bracers.note, /Sprohm Shop/i);

  const littlevilli = getAcquisitionPlayerCopy(byId.get("littlevilli"), missionName);
  assert.equal(littlevilli.label, "Optional");
  assert.match(littlevilli.instruction, /replay the mission/i);

  const aegis = getAcquisitionPlayerCopy(byId.get("aegis-shield"), missionName);
  assert.match(aegis.instruction, /Emerald Keep \(#010\)/);
  assert.deepEqual(aegis.otherOpportunities, [
    "Steal from Paladin during Mission #060 (Rare).",
    "Steal from Soldier during Mission #104 (Rare).",
  ], "global guidance puts the earliest listed chance first and orders later chances chronologically");
});

test("Lutia Mop-Up acquisition targets are modeled as steals, not generic mission rewards", () => {
  for (const [id, target] of [["angel-rings", "Black Mage"], ["bracers", "Sniper"], ["hades-bows", "Sniper"]]) {
    const goal = byId.get(id);
    assert.equal(goal.kind, "steal");
    assert.equal(goal.sources[0].target, target);
    assert.deepEqual(goal.sources[0].missions, [72]);
  }
});

test("Blue Magic and captures reuse their existing completion keys, including LV3 Def-Less", () => {
  const goblinPunch = byId.get("goblin-punch");
  const dragonForce = byId.get("dragon-force");
  const lv3DefLess = byId.get("lv3-def-less");
  const goblin = byId.get("goblin");
  const thundrake = byId.get("thundrake");
  assert.equal(acquisitionProgressKey(goblinPunch), "blue:Goblin Punch");
  assert.equal(acquisitionProgressKey(dragonForce), "blue:Dragon Force");
  assert.equal(acquisitionProgressKey(lv3DefLess), "blue:LV3 Def-Less");
  assert.equal(acquisitionCheckedKey(lv3DefLess), "blue-lv3-def-less");
  assert.equal(acquisitionProgressKey(goblin), "cap:Goblin");
  assert.equal(acquisitionProgressKey(thundrake), "cap:Thundrake");

  const sharedCheckedState = {
    [acquisitionCheckedKey(goblinPunch)]: true,
    [acquisitionCheckedKey(lv3DefLess)]: true,
    [acquisitionCheckedKey(goblin)]: true,
  };
  const sharedCounts = getAcquisitionProgressCounts([goblinPunch, lv3DefLess, goblin], sharedCheckedState);
  assert.equal(sharedCounts.total.permanent, 3);
  assert.equal(sharedCounts.completed.permanent, 3, "learning/capturing in their existing trackers completes the linked goal");
  assert.equal(getAcquisitionGoalByRecordId(13).id, "goblin-punch");
  assert.equal(getAcquisitionGoalByRecordId(14).id, "thundrake");
});

test("verified factual corrections and typo fixes remain intact in legacy records", () => {
  const byRec = new Map(GLOBAL_MISSABLES.map((record) => [record.id, record]));
  assert.match(byRec.get(3).note, /UNUSED/i);
  assert.match(byRec.get(4).warning, /Missing Prof \(#063\)/);
  assert.match(byRec.get(8).note, /Mortal Snow/);
  assert.match(byRec.get(9).note, /Doned Here/);
  assert.match(byRec.get(10).note, /A Maiden's Cry/);
  assert.doesNotMatch(byRec.get(11).warning, /anything anything/i);
  assert.match(byRec.get(14).note, /To Ambervale/);
  assert.match(byRec.get(15).note, /Magewyrm/);
  assert.match(byRec.get(15).note, /Wyrms Awaken/);
  assert.match(byRec.get(19).missable[0], /Cinquedea/);
  assert.doesNotMatch(byRec.get(20).note, /obatained/i);
  assert.equal(byRec.get(23).warning, "Target: Mog Knight");
  assert.match(byRec.get(28).note, /Gabbana Brothers/);
  assert.match(byRec.get(37).note, /in Stolen Scoop \(#104\)/);
  assert.match(byRec.get(39).note, /in Smuggle Bust \(#105\)/);
  assert.match(byRec.get(68).note, /Cyril Ice/);
  assert.doesNotMatch(byRec.get(68).note, /Ice Cream/i);
  assert.match(byRec.get(69).note, /one-time/i);
  assert.match(byRec.get(69).note, /not treated as a normal/i);
  assert.match(byRec.get(70).note, /Phoenix Down/);
});

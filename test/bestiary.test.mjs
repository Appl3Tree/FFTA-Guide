import assert from "node:assert/strict";
import test from "node:test";
import {
  BESTIARY,
  BESTIARY_FAMILIES,
  lookupBestiaryByEnemyString,
} from "../src/data/bestiary.ts";
import { CAPTURE_REF, MISSION_REF, SPECIAL_MISSION_REF } from "../src/data/guide.ts";
import { JOBS } from "../src/data/jobs.ts";

const byId = new Map(BESTIARY.map((entry) => [entry.id, entry]));

const LEGACY_BESTIARY_IDS = [
  "bomb", "grenade", "antlion", "jawbreaker", "firewyrm", "icedrake", "thundrake",
  "sprite", "titania", "jelly", "ice-flan", "cream", "floateye", "ahriman",
  "goblin", "red-cap", "lamia", "lilith", "malboro", "big-malboro",
  "red-panther", "coeurl", "toughskin", "blade-biter", "tonberry", "masterberry",
  "zombie", "vampire", "reaker", "famfrit", "ultima-crystal", "adrammelech",
  "exodus-fruit", "mateus", "babus", "llednar", "ritz", "shara",
  "queen-remedi", "li-grim",
];

const EXPECTED_SPOILER_IDS = [
  "queen-remedi",
  "li-grim",
  "famfrit-deph",
  "adrammelech-deph",
  "mateus-deph",
  "remedis-ghost",
];

const EXPECTED_JOB_IDS = [
  "soldier", "paladin", "fighter", "thief", "ninja", "white-mage", "black-mage",
  "illusionist", "blue-mage", "archer", "hunter", "warrior", "dragoon", "defender",
  "gladiator", "white-monk", "bishop", "templar", "time-mage", "alchemist",
  "beastmaster", "morpher", "sage", "fencer", "elementalist", "red-mage",
  "summoner", "assassin", "sniper", "animist", "mog-knight", "gunner",
  "juggler", "gadgeteer",
];

// Explicitly non-bestiary enemy strings in MISSION_REF / SPECIAL_MISSION_REF:
// - Tutorial #-1 Snowball Fight schoolyard roles (non-lethal intro)
// - Memories replay summary placeholder
const NON_BESTIARY_ENEMY_STRINGS = new Set([
  "Nurse",
  "D.J. (Guiness)",
  "PE Head (Colin)",
  "PE Head (Lyle)",
  "Same three battles as #024 Royal Valley",
]);

const VALID_ELEMENTS = new Set([
  "Fire", "Ice", "Lightning", "Water", "Earth", "Wind", "Holy", "Dark",
]);

const VALID_CATEGORIES = new Set(["monster", "totema", "boss", "job"]);

test("preserves all 40 legacy IDs, enforces unique IDs/names, and maintains valid category & spoiler invariants", () => {
  for (const id of LEGACY_BESTIARY_IDS) {
    assert.ok(byId.has(id), `missing preserved legacy BestiaryEntry ID: ${id}`);
  }

  assert.equal(byId.size, BESTIARY.length, "duplicate BestiaryEntry IDs found");

  const normalizedNames = new Set();
  for (const entry of BESTIARY) {
    const key = entry.name.trim().toLowerCase().replace(/\s+/g, " ");
    assert.ok(!normalizedNames.has(key), `duplicate normalized name: ${entry.name}`);
    normalizedNames.add(key);

    assert.ok(VALID_CATEGORIES.has(entry.category), `${entry.id}: invalid category ${entry.category}`);
    assert.ok(Number.isInteger(entry.move) && entry.move >= 0, `${entry.id}: invalid move ${entry.move}`);
    assert.ok(Number.isInteger(entry.jump) && entry.jump >= 0, `${entry.id}: invalid jump ${entry.jump}`);
    if (entry.evade !== undefined) {
      assert.ok(Number.isInteger(entry.evade) && entry.evade >= 0, `${entry.id}: invalid evade ${entry.evade}`);
    }
    assert.ok(entry.locations.length > 0 && entry.locations.every((loc) => loc.trim().length > 0), `${entry.id}: empty locations`);
    assert.ok(entry.tacticalTip.trim().length > 0, `${entry.id}: empty tacticalTip`);

    // Elemental affinities must use valid FFTA elements with no contradictions across buckets.
    const seenElements = new Set();
    for (const bucket of [entry.weaknesses, entry.absorbs, entry.nulls, entry.halves]) {
      for (const element of bucket) {
        assert.ok(VALID_ELEMENTS.has(element), `${entry.id}: invalid element ${element}`);
        assert.ok(!seenElements.has(element), `${entry.id}: conflicting element ${element}`);
        seenElements.add(element);
      }
    }
  }

  // Exact family index sync
  assert.deepEqual(
    BESTIARY_FAMILIES,
    Array.from(new Set(BESTIARY.map((entry) => entry.family))),
  );

  // Exact 20 capturable Monster Bank species matching CAPTURE_REF
  const capturable = BESTIARY.filter((entry) => entry.capturable);
  assert.equal(capturable.length, 20);
  const capturableNames = new Set(capturable.map((entry) => entry.name.toLowerCase()));
  for (const row of CAPTURE_REF) {
    assert.ok(capturableNames.has(row.monster.toLowerCase()), `missing capturable species ${row.monster}`);
  }

  // Exact 6 late-story/postgame spoiler-gated entries, and early Totemas do not leak #024 finale names
  const spoilerIds = BESTIARY.filter((entry) => entry.spoiler).map((entry) => entry.id);
  assert.deepEqual(spoilerIds, EXPECTED_SPOILER_IDS);

  // #096 Shadow Clan: Genji Shield is worn by the Assassin escort, not Hanzou
  const hanzou = byId.get("hanzou");
  assert.ok(hanzou);
  assert.match(hanzou.notableSteals?.join(" ") ?? "", /Genji Shield \(Kikuichimonji Assassin\)/i);
  assert.doesNotMatch(hanzou.notableSteals?.[0] ?? "", /Genji Shield/i);
  for (const earlyTotemaId of ["famfrit", "adrammelech", "mateus"]) {
    const entry = byId.get(earlyTotemaId);
    assert.equal(entry?.spoiler, undefined);
    assert.doesNotMatch(entry?.locations.join(" ") ?? "", /Royal Valley|Remedi|Li-Grim/i);
  }

  // Allies Ezel and Cid must not be listed as enemies
  assert.equal(byId.get("ezel"), undefined);
  assert.equal(byId.get("cid"), undefined);
  assert.equal(lookupBestiaryByEnemyString("Ezel"), undefined);
  assert.equal(lookupBestiaryByEnemyString("Cid"), undefined);
});

test("all 34 enemy job archetypes and stationary objects match verified ROM / jobs.ts mobility & evade", () => {
  const jobEntries = BESTIARY.filter((entry) => entry.category === "job");
  assert.equal(jobEntries.length, 34);
  assert.deepEqual(jobEntries.map((entry) => entry.id), EXPECTED_JOB_IDS);

  for (const entry of jobEntries) {
    const matchingJobs = JOBS.filter((job) => job.name === entry.name);
    assert.ok(matchingJobs.length > 0, `${entry.id}: no matching JOBS record for ${entry.name}`);

    for (const job of matchingJobs) {
      assert.equal(entry.move, job.move, `${entry.id}: move mismatch vs ${job.race} ${job.name}`);
      assert.equal(entry.jump, job.jump, `${entry.id}: jump mismatch vs ${job.race} ${job.name}`);
    }

    const evades = new Set(matchingJobs.map((job) => job.evade));
    assert.ok(evades.has(entry.evade), `${entry.id}: evade ${entry.evade} not in ${[...evades].join("/")}`);
    if (evades.size > 1) {
      // Thief differs between Human (65) and Moogle (70); tip must note both values plainly.
      for (const value of evades) {
        assert.match(entry.tacticalTip, new RegExp(`\\b${value}\\b`), `${entry.id}: race evade ${value} not noted`);
      }
    }
    if (matchingJobs.length > 1) {
      for (const job of matchingJobs) {
        assert.match(entry.tacticalTip, new RegExp(job.race, "i"), `${entry.id}: shared race ${job.race} not noted`);
      }
    }
  }

  // Stationary battle objects and Totema crystals keep numeric 0/0 Move/Jump
  for (const [id, evade] of [
    ["magic-device", 0],
    ["odd-statue", 0],
    ["mystery-box", 60],
    ["ultima-crystal", 0],
    ["exodus-fruit", 0],
  ]) {
    const entry = byId.get(id);
    assert.ok(entry, `missing stationary entry ${id}`);
    assert.equal(entry.move, 0);
    assert.equal(entry.jump, 0);
    assert.equal(entry.evade, evade);
  }

  const judge = byId.get("corrupt-judge");
  assert.ok(judge);
  assert.equal(judge.move, 3);
  assert.equal(judge.jump, 2);
  assert.equal(judge.evade, 40);
});

test("enforces all verified factual corrections and elemental consistency", () => {
  // Big Malboro Soundwave strips Auto-Life/Regen/Conceal/Shell/Protect, NOT Astra
  const bigMalboro = byId.get("big-malboro");
  assert.ok(bigMalboro);
  for (const status of ["Auto-Life", "Regen", "Conceal", "Shell", "Protect"]) {
    assert.match(bigMalboro.tacticalTip, new RegExp(status));
  }
  assert.match(bigMalboro.tacticalTip, /does not remove Astra/i);
  assert.doesNotMatch(bigMalboro.tacticalTip, /including Astra/i);

  // Masterberry appears in #039 The Wanderer and Bloodthirsters, NOT Jagd Emissaries
  const masterberry = byId.get("masterberry");
  assert.ok(masterberry);
  const masterLocs = masterberry.locations.join(" ");
  assert.match(masterLocs, /#039 The Wanderer/);
  assert.match(masterLocs, /Bloodthirsters/);
  assert.doesNotMatch(masterLocs, /Jagd Emissaries/i);

  // #055 White Flowers Goblin is Lv. 6, not Lv. 7
  const goblin = byId.get("goblin");
  assert.ok(goblin);
  assert.match(goblin.blueMagic?.note ?? "", /Lv\. 6 Goblin/);
  assert.match(goblin.locations.join(" "), /Lv\. 6 Goblin/);
  assert.doesNotMatch(`${goblin.blueMagic?.note ?? ""} ${goblin.locations.join(" ")}`, /Lv\. 7/);

  // Famfrit is NOT immune to Sleep
  const famfrit = byId.get("famfrit");
  assert.ok(famfrit);
  assert.doesNotMatch(famfrit.tacticalTip, /immune to Sleep/i);
  assert.match(famfrit.tacticalTip, /Sheep Count|Sleep/i);

  // Verified elemental affinities & no contradiction with tacticalTip
  const cream = byId.get("cream");
  assert.deepEqual(cream?.weaknesses, ["Water"]);
  assert.deepEqual(cream?.absorbs, ["Lightning"]);

  const bomb = byId.get("bomb");
  assert.deepEqual(bomb?.weaknesses, ["Ice"]);
  assert.deepEqual(bomb?.absorbs, ["Fire"]);

  const remedi = byId.get("queen-remedi");
  assert.deepEqual(remedi?.weaknesses, []);
  assert.deepEqual(remedi?.absorbs, []);
  assert.deepEqual(remedi?.nulls, []);
  assert.deepEqual(remedi?.halves, []);
  assert.doesNotMatch(remedi?.tacticalTip ?? "", /\b(?:resists|absorbs|nulls|halves)\s+Holy/i);

  const liGrim = byId.get("li-grim");
  assert.deepEqual(liGrim?.absorbs, ["Holy"]);

  // #015 Genji Armor carrier is Templar, not Paladin
  const templar = byId.get("templar");
  assert.match((templar?.notableSteals ?? []).join(" "), /#015 Scouring Time:.*Genji Armor/);

  // #J10 Decision Time does not save, so it must not be listed as a keepable steal source
  const judge = byId.get("corrupt-judge");
  assert.doesNotMatch((judge?.notableSteals ?? []).join(" "), /#J10|Decision Time/i);
  assert.match(judge?.missableWarning ?? "", /#J10 Decision Time.*NOT kept/i);
});

test("player-facing copy stays plain 13+ GBA English with zero FFTA2 bleed or developer jargon", () => {
  const forbidden =
    /\b(?:Hume|Robe of Lords|Gaius Caligae|Hauteclaire|Spring Gun|Araise|Phantasm Tech|Alchemy Tech|Cinqueda|Cachusa|Ricca|GameFAQs|canonical|ROM[- ]verified|datamined|decompiled|single-source|corroborated|dossiers?|provenance|unverified|PONR)\b/i;

  for (const entry of BESTIARY) {
    const texts = [
      entry.name,
      entry.family,
      ...entry.abilities,
      entry.blueMagic?.spell ?? "",
      entry.blueMagic?.note ?? "",
      ...(entry.notableSteals ?? []),
      ...entry.locations,
      entry.missableWarning ?? "",
      entry.tacticalTip,
    ];
    for (const text of texts) {
      const match = text.match(forbidden);
      assert.equal(match, null, `${entry.id}: forbidden term ${JSON.stringify(match?.[0])} in ${JSON.stringify(text)}`);
    }
  }
});

test("resolves critical boss, Deph, object, Corrupt Judge, Official, and fallback enemy strings accurately", () => {
  const cases = [
    ["Deph (Famfrit)", "famfrit-deph"],
    ["Deph (Adrammelech)", "adrammelech-deph"],
    ["Deph x2 (Mateus)", "mateus-deph"],
    ["Totema (Famfrit)", "famfrit"],
    ["Totema (Adrammelech)", "adrammelech"],
    ["Totema (Mateus)", "mateus"],
    ["Ultima Crystal x8", "ultima-crystal"],
    ["Avatar x8 (Exodus Fruit)", "exodus-fruit"],
    ["Queen Remedi", "queen-remedi"],
    ["Battle Queen", "queen-remedi"],
    ["Remedi’s Ghost (Battle Queen)", "remedis-ghost"],
    ["Remedi's Ghost (Battle Queen)", "remedis-ghost"],
    ["Remedi's Ghost", "remedis-ghost"],
    ["Li-Grim", "li-grim"],
    ["Alchemist (Diaghilev)", "diaghilev"],
    ["Paladin (Raven)", "dread-raven"],
    ["Paladin (Grissom)", "grissom"],
    ["Paladin (Glasm)", "grissom"],
    ["Assassin x2 (Celia, Redy)", "celia-redy"],
    ["Ninja x3 (Hanzou)", "hanzou"],
    ["Paladin (Dark Knight)", "dark-blade-paladin"],
    ["Templar (Buckles)", "buckles"],
    ["Gladiator (Gagatoh)", "gagatoh"],
    ["Bladesmith (Gagat)", "gagatoh"],
    ["Corrupt Judge (Mike)", "corrupt-judge"],
    ["Corrupt Judge (Reinhold)", "corrupt-judge"],
    ["Corrupt Judge x3", "corrupt-judge"],
    ["Illusionist (official)", "illusionist"],
    ["Hunter (official)", "hunter"],
    ["Blue Mage (official)", "blue-mage"],
    ["Thief (official)", "thief"],
    ["Ninja (official)", "ninja"],
    ["Black Mage (official)", "black-mage"],
    ["Black Mage (Gelato)", "black-mage"],
    ["Mog Knight (Big Gabbana)", "mog-knight"],
    ["Juggler (Lil’ Gabbana)", "juggler"],
    ["Mombomb", "mombomb"],
    ["Magic Device", "magic-device"],
    ["Magic Device x2", "magic-device"],
    ["Odd Statue", "odd-statue"],
    ["Odd Statue x2", "odd-statue"],
    ["Mystery Box", "mystery-box"],
    ["Mystery Box x2", "mystery-box"],
  ];

  for (const [input, expectedId] of cases) {
    const resolved = lookupBestiaryByEnemyString(input);
    assert.equal(resolved?.id, expectedId, `${JSON.stringify(input)} -> expected ${expectedId}, got ${resolved?.id}`);
  }

  // Non-bestiary / invalid / prototype-key inputs return undefined
  for (const bad of ["", "   ", "toString", "constructor", ...NON_BESTIARY_ENEMY_STRINGS]) {
    assert.equal(lookupBestiaryByEnemyString(bad), undefined, `expected undefined for ${JSON.stringify(bad)}`);
  }
});

test("resolves every distinct combat enemy string in MISSION_REF and SPECIAL_MISSION_REF", () => {
  const distinctEnemyStrings = new Set();
  for (const mission of MISSION_REF) {
    for (const enemy of mission.enemies ?? []) distinctEnemyStrings.add(enemy);
  }
  for (const mission of SPECIAL_MISSION_REF) {
    for (const enemy of mission.enemies ?? []) distinctEnemyStrings.add(enemy);
  }

  const unresolved = [];
  for (const enemy of distinctEnemyStrings) {
    const hit = lookupBestiaryByEnemyString(enemy);
    if (NON_BESTIARY_ENEMY_STRINGS.has(enemy)) {
      assert.equal(hit, undefined, `non-bestiary string should stay undefined: ${enemy}`);
    } else if (!hit) {
      unresolved.push(enemy);
    }
  }

  assert.deepEqual(unresolved, [], `unresolved combat enemy strings: ${unresolved.join(", ")}`);
  assert.ok(distinctEnemyStrings.size >= 180, `unexpectedly small enemy catalog: ${distinctEnemyStrings.size}`);
});

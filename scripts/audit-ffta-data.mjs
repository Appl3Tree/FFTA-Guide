// Run from any directory: node --experimental-strip-types scripts/audit-ffta-data.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import {
  ACQUISITION_GOALS, GLOBAL_MISSABLES, canonicalAcquisitionId, getAcquisitionPlayerCopy,
} from "../src/acquisitions.ts";
import { BESTIARY } from "../src/data/bestiary.ts";
import { EQUIPMENT, lookupEquipmentByName } from "../src/data/equipment.ts";
import { JOBS } from "../src/data/jobs.ts";
import { MISSION_BATTLE_BRIEFS } from "../src/data/missionBattleBriefs.ts";
import { SHOP_NOTES, SHOP_UPGRADE_TIERS, TOWN_SHOPS } from "../src/data/shops.ts";
import { ROUTE_STOPS, SPECIAL_MISSION_REF } from "../src/data/guide.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceDir = join(root, "src");
const guidePath = join(sourceDir, "data", "guide.ts");
const errors = [];
function nonempty(value) {
  return typeof value === "string" && value.trim().length > 0;
}
function normalized(value) {
  return typeof value === "string" ? value.trim().toLowerCase().replace(/\s+/g, " ") : value;
}
function validMission(value) {
  return Number.isInteger(value) && value >= 1 && value <= 300;
}

function unique(values, label) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) errors.push(`${label}: duplicate ${JSON.stringify(value)}`);
    seen.add(value);
  }
  return seen;
}

function completeRange(values, first, last, label) {
  const seen = unique(values, label);
  const missing = [];
  for (let value = first; value <= last; value++) {
    if (!seen.has(value)) missing.push(value);
  }
  const invalid = [...seen].filter((value) => !Number.isInteger(value) || value < first || value > last);
  if (missing.length) errors.push(`${label}: missing ${missing.join(", ")}`);
  if (invalid.length) errors.push(`${label}: invalid entries ${invalid.map(String).join(", ")}`);
}

function count(rows, expected, label, atLeast = false) {
  if (atLeast ? rows.length < expected : rows.length !== expected) {
    errors.push(`${label}: expected ${atLeast ? "at least " : ""}${expected}, found ${rows.length}`);
  }
}

function checkFields(record, fields, label) {
  for (const field of fields) {
    if (!nonempty(record[field])) errors.push(`${label}: missing ${field}`);
  }
}

function checkStrings(values, label) {
  if (!Array.isArray(values) || !values.length || values.some((value) => !nonempty(value))) {
    errors.push(`${label}: expected nonempty text entries`);
  }
}

const guide = ts.createSourceFile(guidePath, readFileSync(guidePath, "utf8"), ts.ScriptTarget.Latest, true);
const dataDeclarations = new Map([
  ["MISSION_REF", []], ["BLUE_MAGIC_REF", []], ["CAPTURE_REF", []], ["MAP_PLACEMENTS", []], ["ROUTE_STOPS", []],
]);
const typos = /\b(?:Monster Mash|Ricca|Apanda|Archademon|Gabbama|obatained|anything\s+anything|Acadia Hat|Magewrym|To Amberavle|Firewrym|Smuggler Bust|Ice Cream(?! Man\b)|Phantasm Tech|Alchemy Tech|Naga x3|Friend Pin)\b/i;
const playerJargon = /\b(?:unverified|verified|verification|documented|repeatability|audit|legacy records?|source confidence|assessment)\b/i;

function location(file, offset) {
  const { line, character } = file.getLineAndCharacterOfPosition(offset);
  return `${relative(root, file.fileName)}:${line + 1}:${character + 1}`;
}

function walk(node, visit) {
  visit(node);
  node.forEachChild((child) => walk(child, visit));
}

function checkStyles(file, node) {
  if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name) && node.name.text === "style") {
    errors.push(`${location(file, node.getStart(file))}: inline style attribute; use a CSS class instead`);
  }
}

walk(guide, (node) => {
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
    dataDeclarations.get(node.name.text)?.push(node.initializer);
  }
  if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node)) {
    const match = node.text.match(typos);
    if (match) errors.push(`${location(guide, node.getStart(guide))}: unexpected walkthrough text ${JSON.stringify(match[0])}`);
  }
  checkStyles(guide, node);
});

function* sourceFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(path);
    else if (entry.isFile()) yield path;
  }
}

for (const path of sourceFiles(sourceDir)) {
  if (path === guidePath) continue;
  if (/\.[cm]?[jt]sx?$/.test(path)) {
    const file = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
    walk(file, (node) => checkStyles(file, node));
  } else if (/\.(?:html|svg)$/.test(path)) {
    const text = readFileSync(path, "utf8");
    for (const match of text.matchAll(/<[a-z][\w:-]*(?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*?\s+style\s*=/gi)) {
      const line = text.slice(0, match.index).split("\n").length;
      errors.push(`${relative(root, path)}:${line}: inline style attribute; use a CSS class instead`);
    }
  }
}

function unwrap(node) {
  while (node && (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node))) {
    node = node.expression;
  }
  return node;
}

function data(name, isLiteral) {
  const [first, ...rest] = dataDeclarations.get(name);
  const initializer = unwrap(first);
  if (!initializer || rest.length || !isLiteral(initializer)) {
    errors.push(`Walkthrough: expected one literal ${name} declaration`);
    return undefined;
  }
  return initializer;
}

function propertyName(node) {
  return ts.isIdentifier(node) || ts.isStringLiteralLike(node) ? node.text : undefined;
}

function field(row, name) {
  if (!row || !ts.isObjectLiteralExpression(row)) return undefined;
  const match = row.properties.find((prop) => ts.isPropertyAssignment(prop) && propertyName(prop.name) === name);
  return match ? unwrap(match.initializer) : undefined;
}

function elements(node) {
  return node && ts.isArrayLiteralExpression(node) ? node.elements : [];
}

function number(node) {
  if (node && ts.isNumericLiteral(node)) return Number(node.text);
  if (node && ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) {
    return -Number(node.operand.text);
  }
  return NaN;
}

function stringValue(node) {
  return node && ts.isStringLiteralLike(node) ? node.text : undefined;
}

function namedRows(rows, key, expected, label) {
  count(rows, expected, label);
  const names = rows.map((row) => stringValue(field(row, key)));
  checkStrings(names, `${label} names`);
  unique(names.map(normalized), `${label} names`);
}

const missions = elements(data("MISSION_REF", ts.isArrayLiteralExpression));
const missionNumbers = missions.map((row) => number(field(row, "number")));
function isNumberedMission(value) {
  return value !== -1 && value !== 0;
}
completeRange(missionNumbers.filter(isNumberedMission), 1, 300, "Numbered missions");
unique(missionNumbers.filter((value) => !isNumberedMission(value)), "Tutorial missions");
const missionNames = new Map();
for (const mission of missions) {
  const id = number(field(mission, "number"));
  const name = stringValue(field(mission, "name"));
  if (!nonempty(name)) errors.push(`Mission ${id}: missing name`);
  else missionNames.set(id, name);
  const strategy = field(mission, "strategy");
  if (id === 19 && strategy && /\bAim:\s*Wallet\b/i.test(strategy.getText(guide))) {
    errors.push(`${location(guide, strategy.getStart(guide))}: the #019 Sniper does not have Aim: Wallet`);
  }
  const enemies = elements(field(mission, "enemies")).map(stringValue);
  const rewards = elements(field(mission, "reward")).map(stringValue);
  if (id === 77 && !enemies.some((entry) => /Lilith/i.test(entry ?? ""))) {
    errors.push("Mission #077 Free Baguba!: expected Lilith x3 (Cindy, Mindy, Sandy)");
  }
  if (id === 79 && !enemies.some((entry) => /Thundrake/i.test(entry ?? ""))) {
    errors.push("Mission #079 Wind Sigil: missing Thundrake (Tiamat)");
  }
  if (id === 80 && !enemies.includes("Zombie (Lich)")) {
    errors.push("Mission #080 Earth Sigil: missing Zombie (Lich)");
  }
  if (id === 81 && !enemies.includes("Paladin (Grissom)")) {
    errors.push("Mission #081 The Redwings: missing Paladin (Grissom)");
  }
  if (id >= 25 && id <= 300) {
    if (!/^\d+ Gil$/.test(stringValue(field(mission, "cost")) ?? "")) errors.push(`Mission #${id}: missing base fee`);
    checkStrings(rewards, `Mission #${id} rewards`);
    const type = stringValue(field(mission, "type"));
    if (id >= 113) {
      if (!/^\d+ (?:days?|battles?|enem(?:y|ies))$/.test(stringValue(field(mission, "dispatch_time")) ?? "")) {
        errors.push(`Mission #${id}: missing dispatch duration`);
      }
    } else {
      if (!/^(?:Forever|\d+ days)$/.test(stringValue(field(mission, "available_for")) ?? "")) {
        errors.push(`Mission #${id}: missing accepted battle deadline`);
      }
      if (type !== "Dispatch") checkStrings(enemies, `Mission #${id} enemies`);
    }
  }
  if (id === 141 && !rewards.some((entry) => /Friend Badge/i.test(entry ?? ""))) {
    errors.push("Mission #141 Young Love: expected Friend Badge reward");
  }
  if (id === 204 && !rewards.some((entry) => /Silvril/i.test(entry ?? ""))) {
    errors.push("Mission #204 Seeking Silver: expected Silvril reward");
  }
}

const specialIds = unique(SPECIAL_MISSION_REF.map((mission) => mission.id), "Unnumbered mission IDs");
const routedSpecialIds = new Set();
for (const stop of ROUTE_STOPS) {
  for (const id of stop.specialMissions ?? []) {
    if (!specialIds.has(id)) errors.push(`${stop.key}: unknown unnumbered mission ${id}`);
    if (routedSpecialIds.has(id)) errors.push(`${stop.key}: duplicate unnumbered mission ${id}`);
    routedSpecialIds.add(id);
  }
}
for (const mission of SPECIAL_MISSION_REF) {
  const label = `Unnumbered mission ${mission.id}`;
  checkFields(mission, ["name", "strategy", "cost"], label);
  checkStrings(mission.prerequisites, `${label} prerequisites`);
  checkStrings(mission.reward, `${label} rewards`);
  if (mission.type === "Dispatch") checkFields(mission, ["dispatch_time"], label);
  else checkStrings(mission.enemies, `${label} enemies`);
  if (!routedSpecialIds.has(mission.id)) errors.push(`${label}: missing from the route`);
}
completeRange(SPECIAL_MISSION_REF.filter((mission) => mission.group === "judges").map((mission) => Number(mission.id.slice(1))), 1, 10, "Corrupt Judge missions");

const spells = elements(data("BLUE_MAGIC_REF", ts.isArrayLiteralExpression));
namedRows(spells, "name", 20, "Blue Magic");
for (const spell of spells) {
  const spellName = stringValue(field(spell, "name"));
  const label = `Blue Magic ${spellName}`;
  const from = elements(field(spell, "from")).map(stringValue);
  checkStrings(from, `${label} monsters`);
  unique(from.map(normalized), `${label} monsters`);
  const sources = elements(field(spell, "sources"));
  const sourceMissionIds = [];
  unique(sources.map((source) => {
    const type = stringValue(field(source, "type"));
    const name = stringValue(field(source, "name"));
    if (!nonempty(type) || !nonempty(name)) errors.push(`${label}: malformed source`);
    const mission = type === "Mission" && name?.match(/#(\d+)\b/);
    if (mission) {
      const id = Number(mission[1]);
      if (!validMission(id)) errors.push(`${label}: invalid source mission #${id}`);
      else sourceMissionIds.push(id);
      return `Mission #${id}`;
    }
    return `${type}: ${normalized(name)}`;
  }), `${label} sources`);
  if (normalized(spellName) === "goblin punch" && sourceMissionIds.includes(55)) {
    errors.push("Blue Magic Goblin Punch: #055 White Flowers Goblin has no A-abilities and must not be listed as learnable");
  }
  if (normalized(spellName) === "dragon force" && (sourceMissionIds.includes(11) || sourceMissionIds.includes(22))) {
    errors.push("Blue Magic Dragon Force: #011 and #022 Thundrakes lack Dragon Force and must not be listed as learnable");
  }
}

const captures = elements(data("CAPTURE_REF", ts.isArrayLiteralExpression));
namedRows(captures, "monster", 20, "Captures");
const mapEntries = data("MAP_PLACEMENTS", ts.isObjectLiteralExpression)?.properties ?? [];
const placements = mapEntries.filter(ts.isPropertyAssignment);
count(placements, 26, "Map placements");
unique(placements.map((placement) => normalized(propertyName(placement.name))), "Map placement keys");
const placementRows = placements.map((placement) => unwrap(placement.initializer));
namedRows(placementRows, "title", 26, "Map placements");
completeRange(placementRows.map((placement) => number(field(placement, "number"))), 1, 26, "Map slots");

const blocks = elements(data("ROUTE_STOPS", ts.isArrayLiteralExpression));
const blockSpells = blocks.flatMap((block) => elements(field(block, "blue")).map(stringValue));
if (blockSpells.filter((spell) => normalized(spell) === "lv? s-flare").length > 1) errors.push("Walkthrough blocks: duplicate LV? S-Flare");
completeRange(blocks.flatMap((block) => elements(field(block, "sidequests")).map(number)).filter(isNumberedMission), 1, 300, "Numbered missions in walkthrough blocks");

const routeOrder = new Map();
const routeBlockByMission = new Map();
let routeIndex = 0;
for (const block of blocks) {
  const blockKey = stringValue(field(block, "key"));
  for (const missionNode of elements(field(block, "sidequests"))) {
    const id = number(missionNode);
    if (isNumberedMission(id)) {
      routeOrder.set(id, routeIndex++);
      routeBlockByMission.set(id, blockKey);
    }
  }
}
const assertRouteBefore = (first, second, reason) => {
  if (!(routeOrder.get(first) < routeOrder.get(second))) {
    errors.push(`ROUTE_STOPS ordering: #${first} must appear before #${second} (${reason})`);
  }
};
assertRouteBefore(225, 109, "Malboro Hunt supplies Cyril Ice needed for Snow Fairy Iceprism negotiation");
assertRouteBefore(165, 129, "Hundred-Eye is a prerequisite for Danger Pass");
assertRouteBefore(71, 72, "Nubswood Base is a prerequisite for Lutia Mop-up");
assertRouteBefore(72, 73, "Lutia Mop-up is a prerequisite for Borzoi Falling");
assertRouteBefore(172, 123, "Frozen Spring supplies Dragon Bone for Hungry Ghost");
assertRouteBefore(123, 168, "Recruit Eldena before Caravan Guard spends the Cup");
assertRouteBefore(167, 145, "Mad Alchemist supplies the only Mythril Pick");
assertRouteBefore(207, 131, "Metal Hunt supplies Adamantite for the first Adaman Alloy");
assertRouteBefore(131, 285, "Blade & Turtle needs Adaman Alloy");
assertRouteBefore(131, 297, "Armor & Turtle needs Adaman Alloy");
assertRouteBefore(261, 87, "Jagd Dorsa unlocks the Gukko's Return rumor");
if (routeBlockByMission.get(106) !== "post-022") {
  errors.push(`ROUTE_STOPS ordering: #106 Resistance must be in post-022 (found ${JSON.stringify(routeBlockByMission.get(106))})`);
}

completeRange(GLOBAL_MISSABLES.map((record) => record.id), 1, 71, "Legacy acquisition records");
const legacyRecords = new Set(GLOBAL_MISSABLES.map((record) => record.id));
count(ACQUISITION_GOALS, 78, "Canonical acquisition goals");
unique(ACQUISITION_GOALS.map((goal) => goal.id), "Acquisition goal IDs");
const goalById = new Map(ACQUISITION_GOALS.map((goal) => [goal.id, goal]));
for (const record of GLOBAL_MISSABLES) {
  for (const id of record.mission ?? []) if (!validMission(id)) errors.push(`Acquisition record ${record.id}: invalid mission ${id}`);
  checkStrings(record.missable, `Acquisition record ${record.id} items`);
  const typo = [record.warning, record.note, ...record.missable].map((entry) => entry?.match(typos)).find(Boolean);
  if (typo) errors.push(`Acquisition record ${record.id}: unexpected text ${JSON.stringify(typo[0])}`);
  for (const item of record.missable) {
    const goal = goalById.get(canonicalAcquisitionId(item));
    if (!goal?.recordIds.includes(record.id)) errors.push(`Acquisition record ${record.id}: ${item} is not mapped to its goal`);
  }
}

for (const goal of ACQUISITION_GOALS) {
  const label = `Acquisition ${goal.id}`;
  checkFields(goal, ["id", "item"], label);
  if (goal.verification !== "verified") errors.push(`${label}: ${goal.verification} verification`);
  if (!goal.references.length) errors.push(`${label}: missing references`);
  for (const id of goal.recordIds) if (!legacyRecords.has(id)) errors.push(`${label}: unknown legacy record ${id}`);
  const contexts = new Set([undefined]);
  for (const source of [...goal.sources, ...goal.extraMissionSources]) {
    for (const id of source.missions) {
      if (!validMission(id)) errors.push(`${label}: invalid mission ${id}`);
      else contexts.add(id);
    }
  }
  for (const context of contexts) {
    const copy = getAcquisitionPlayerCopy(goal, (id) => `${missionNames.get(id) ?? "Mission"} (#${String(id).padStart(3, "0")})`, context);
    const match = [copy.label, copy.instruction, copy.note, ...copy.details, ...copy.otherOpportunities]
      .map((entry) => entry?.match(playerJargon) ?? entry?.match(typos))
      .find(Boolean);
    if (match) errors.push(`${label}${context === undefined ? "" : ` (#${context})`}: unexpected player copy ${JSON.stringify(match[0])}`);
  }
}

function auditEntries(rows, label, fields) {
  unique(rows.map((row) => row.id), `${label} IDs`);
  for (const row of rows) checkFields(row, ["id", "name", ...fields], `${label} ${row.id}`);
}

count(BESTIARY, 91, "Bestiary", true);
auditEntries(BESTIARY, "Bestiary", ["family", "tacticalTip"]);
unique(BESTIARY.map((entry) => normalized(entry.name)), "Bestiary names");
count(BESTIARY.filter((entry) => entry.category === "monster"), 32, "Bestiary monsters", true);
count(BESTIARY.filter((entry) => entry.category === "totema"), 8, "Bestiary Totema");
count(BESTIARY.filter((entry) => entry.category === "boss"), 17, "Bestiary bosses", true);
count(BESTIARY.filter((entry) => entry.category === "job"), 34, "Bestiary enemy jobs");
for (const entry of BESTIARY) checkStrings(entry.locations, `Bestiary ${entry.id} locations`);

const specialMissionIdSet = new Set(SPECIAL_MISSION_REF.map((mission) => mission.id));
const briefEntries = Object.entries(MISSION_BATTLE_BRIEFS);
count(briefEntries, 60, "Mission battle briefs", true);
for (const [key, brief] of briefEntries) {
  const numKey = /^-?\d+$/.test(key) ? Number(key) : null;
  if (numKey !== null) {
    if (!missionNames.has(numKey)) {
      errors.push(`Mission battle brief ${key}: unknown mission number`);
    }
  } else if (!specialMissionIdSet.has(key)) {
    errors.push(`Mission battle brief ${key}: unknown special mission ID`);
  }
  if (brief.law) checkStrings([brief.law], `Mission battle brief ${key} law`);
  if (brief.warnings) checkStrings(brief.warnings, `Mission battle brief ${key} warnings`);
  for (const steal of brief.steals ?? []) {
    if (steal.target) checkStrings([steal.target], `Mission battle brief ${key} steal target`);
    if (steal.gear) checkStrings(steal.gear, `Mission battle brief ${key} steal gear`);
    if (steal.skills) checkStrings(steal.skills, `Mission battle brief ${key} steal skills`);
    if (steal.reserve) {
      checkStrings([steal.reserve.equipped, steal.reserve.item], `Mission battle brief ${key} reserve`);
    }
  }
}
const babus = BESTIARY.find((entry) => entry.id === "babus");
if (babus && /\bNinja Tabi\b/i.test(babus.tacticalTip)) {
  errors.push("Bestiary babus: Ninja Tabi does not grant Stop protection");
}
const capturable = new Set(BESTIARY.filter((entry) => entry.capturable).map((entry) => normalized(entry.name)));
for (const row of captures) {
  const name = stringValue(field(row, "monster"));
  if (!capturable.has(normalized(name))) errors.push(`Capture ${name}: no capturable Bestiary entry`);
}

count(JOBS, 45, "Jobs", true);
auditEntries(JOBS, "Jobs", ["unlockRequirements", "command", "growthProfile", "roleTip"]);
unique(JOBS.map((job) => `${job.race}: ${normalized(job.name)}`), "Job names by race");
for (const job of JOBS) {
  if (/\b(?:Phantasm Tech|Alchemy Tech)\b/i.test(job.command)) {
    errors.push(`Job ${job.id}: invalid command name ${JSON.stringify(job.command)}`);
  }
}
const jobCounts = { Human: 11, Bangaa: 7, "Nu Mou": 8, Viera: 8, Moogle: 8, Secret: 3 };
for (const [race, minimum] of Object.entries(jobCounts)) {
  count(JOBS.filter((job) => job.race === race), minimum, `${race} jobs`, true);
}

count(EQUIPMENT, 120, "Equipment", true);
auditEntries(EQUIPMENT, "Equipment", ["category", "stats"]);
unique(EQUIPMENT.map((entry) => normalized(entry.name)), "Equipment names");
count(EQUIPMENT.filter((entry) => entry.group === "Consumable"), 14, "Consumables");
for (const entry of EQUIPMENT) checkStrings(entry.sources, `Equipment ${entry.id} sources`);

count(TOWN_SHOPS, 5, "Town shops");
auditEntries(TOWN_SHOPS, "Town shops", ["unlockCondition", "cheapRace", "exclusiveNotes"]);
const townNames = unique(TOWN_SHOPS.map((shop) => shop.name), "Town shop names");
completeRange(SHOP_UPGRADE_TIERS.map((tier) => tier.tier), 0, 13, "Shop upgrade tiers");
unique(SHOP_UPGRADE_TIERS.flatMap((tier) => tier.unlockedItems.map(normalized)), "New shop stock");
const stockedIds = new Set();
for (const tier of SHOP_UPGRADE_TIERS) {
  checkFields(tier, ["requirement"], `Shop tier ${tier.tier}`);
  checkStrings(tier.unlockedItems, `Shop tier ${tier.tier} stock`);
  for (const item of tier.unlockedItems) {
    const equipment = lookupEquipmentByName(item);
    if (!equipment) errors.push(`Shop tier ${tier.tier}: ${item} is missing from Equipment`);
    else {
      stockedIds.add(equipment.id);
      if (equipment.shopTier !== `Tier ${tier.tier} · ${tier.requirement}`) {
        errors.push(`Shop tier ${tier.tier}: ${item} has mismatched shopTier ${JSON.stringify(equipment.shopTier)}`);
      }
    }
  }
  if (tier.tier < 3) continue;
  const special = tier.townSpecial;
  const town = special && TOWN_SHOPS.find((shop) => shop.name === special.town);
  const unlock = town?.turfUnlocks.find((entry) => entry.tier === tier.tier);
  if (!special || !unlock || unlock.item !== special.item || unlock.requirement !== tier.requirement || !tier.unlockedItems.includes(special.item)) {
    errors.push(`Shop tier ${tier.tier}: missing or inconsistent town special`);
  }
}
for (const entry of EQUIPMENT) {
  if (entry.shopTier !== undefined && !stockedIds.has(entry.id)) {
    errors.push(`Equipment ${entry.id}: has shopTier ${JSON.stringify(entry.shopTier)} but is not stocked in SHOP_UPGRADE_TIERS`);
  }
}
for (const shop of TOWN_SHOPS) {
  unique(shop.turfUnlocks.map((unlock) => unlock.tier), `${shop.name} turf upgrade tiers`);
  for (const unlock of shop.turfUnlocks) {
    checkFields(unlock, ["requirement", "item", "category"], `${shop.name} tier ${unlock.tier}`);
    const tier = SHOP_UPGRADE_TIERS.find((entry) => entry.tier === unlock.tier);
    if (tier?.townSpecial?.town !== shop.name || tier.townSpecial.item !== unlock.item) {
      errors.push(`${shop.name} tier ${unlock.tier}: unexpected turf unlock ${unlock.item}`);
    }
    if (lookupEquipmentByName(unlock.item)?.category !== unlock.category) errors.push(`${shop.name} tier ${unlock.tier}: wrong equipment category for ${unlock.item}`);
  }
}
for (const town of ["Cyril", "Sprohm", "Cadoan", "Baguba Port", "Muscadet"]) {
  if (!townNames.has(town)) errors.push(`Town shops: missing ${town}`);
}
checkStrings(SHOP_NOTES, "Shop notes");

if (errors.length) {
  console.error(`FFTA data audit failed (${errors.length} problems):\n${errors.map((error) => `- ${error}`).join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`FFTA data audit passed: ${ACQUISITION_GOALS.length} acquisition goals, ${BESTIARY.length} bestiary entries, ${JOBS.length} jobs, ${EQUIPMENT.length} items, ${TOWN_SHOPS.length} shops, and ${missionNumbers.filter(isNumberedMission).length} numbered missions.`);
}

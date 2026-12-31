import assert from "node:assert/strict";
import test from "node:test";
import { ACQUISITION_GOALS, acquisitionCheckedKey } from "../src/acquisitions.ts";
import {
  COMPANION_STORAGE_KEY,
  DEFAULT_COMPANION,
  createCompanionStore,
  parseCompanionState,
} from "../src/companionStore.ts";
import { BESTIARY } from "../src/data/bestiary.ts";
import {
  BOSS_QUICK_CARDS,
  INLINE_SHOP_WINDOWS,
  PRE_CUTOFF_GATES,
  ROUTE_TACTICAL_ALERTS,
  TURF_SHOP_TIERS,
  getBlueMagicRecovery,
  getCaptureRecovery,
  getGoalRecovery,
  shopSpecialKey,
} from "../src/data/companionData.ts";
import { lookupEquipmentByName } from "../src/data/equipment.ts";
import { BLUE_MAGIC_REF, CAPTURE_REF, MISSION_REF, ROUTE_STOPS } from "../src/data/guide.ts";
import { SHOP_UPGRADE_TIERS } from "../src/data/shops.ts";
import {
  computePlaystyleProgress,
  evaluateAllCutoffGates,
  evaluateCutoffGate,
  formatStopLabel,
  getGateItems,
  getNextCutoffSummary,
  getNextUncheckedStopKey,
  getPlaystyleRouteStops,
  getPlaystyleTrackedKeys,
  getStepPrimaryCheckKeys,
} from "../src/lib/companionLogic.ts";
import {
  parseCloudProgressDoc,
  reconcileSyncState,
} from "../src/progressSave.ts";

function createMockHost() {
  const data = new Map();
  const listeners = new Set();
  const storage = {
    get length() {
      return data.size;
    },
    key(index) {
      return [...data.keys()][index] ?? null;
    },
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
    clear() {
      data.clear();
    },
  };
  return {
    data,
    host: {
      localStorage: storage,
      addEventListener(_type, listener) {
        listeners.add(listener);
      },
      removeEventListener(_type, listener) {
        listeners.delete(listener);
      },
    },
    dispatchStorage(key) {
      for (const listener of listeners) {
        listener({ key });
      }
    },
  };
}

test("companion store persists local-only telemetry under ff-guides:companion:ffta and syncs across tabs", () => {
  const { data, host, dispatchStorage } = createMockHost();
  const store = createCompanionStore(host);
  assert.deepEqual(store.getSnapshot(), DEFAULT_COMPANION);

  let notifications = 0;
  const unsubscribe = store.subscribe(() => {
    notifications += 1;
  });

  store.update({
    playstyle: "platinum",
    focusMode: true,
    currentLabel: "Emerald Keep (#010) · Salikawood",
    nextCutoff: "Before #014 Golden Clock (Iceprism Negotiation) (1 permanent · 5 left)",
  });

  assert.equal(notifications, 1);
  assert.equal(store.getSnapshot().playstyle, "platinum");
  assert.equal(store.getSnapshot().focusMode, true);
  assert.ok(store.getSnapshot().updatedAt > 0);

  const persisted = JSON.parse(data.get(COMPANION_STORAGE_KEY));
  assert.equal(COMPANION_STORAGE_KEY, "ff-guides:companion:ffta");
  assert.equal(persisted.playstyle, "platinum");
  assert.equal(persisted.focusMode, true);
  assert.equal(persisted.currentLabel, "Emerald Keep (#010) · Salikawood");
  assert.match(persisted.nextCutoff, /Iceprism/);

  // Simulate another browser tab updating playstyle & focusMode
  data.set(
    COMPANION_STORAGE_KEY,
    JSON.stringify({
      playstyle: "story",
      focusMode: false,
      currentLabel: "Herb Picking (#001)",
      nextCutoff: null,
      updatedAt: Date.now() + 50,
    }),
  );
  dispatchStorage(COMPANION_STORAGE_KEY);
  assert.equal(notifications, 2);
  assert.equal(store.getSnapshot().playstyle, "story");
  assert.equal(store.getSnapshot().focusMode, false);

  unsubscribe();
});

test("companion store degrades gracefully when window.localStorage getter itself throws SecurityError", () => {
  const hostileHost = {};
  Object.defineProperty(hostileHost, "localStorage", {
    get() {
      throw new Error("SecurityError: storage disabled in sandboxed iframe");
    },
  });

  const store = createCompanionStore(hostileHost);
  assert.equal(store.getSnapshot().playstyle, "100%");
  store.update({ playstyle: "story", focusMode: true });
  assert.equal(store.getSnapshot().playstyle, "story");
  assert.equal(store.getSnapshot().focusMode, true);
  assert.deepEqual(parseCompanionState("{malformed json"), DEFAULT_COMPANION);
});

test("strict cloud sync isolation: adopting a cloud snapshot never overwrites local playstyle or focusMode", () => {
  const { data, host } = createMockHost();
  const companion = createCompanionStore(host);
  companion.update({ playstyle: "story", focusMode: true, currentLabel: "Twisted Flow (#005)" });

  // Simulate local progress + cloud adoption writing fftaProgress.checked and fftaProgress.syncBaseline
  const localChecked = { "quest-global-1": true };
  const cloudDoc = {
    guideSlug: "ffta",
    schemaVersion: 1,
    checked: {
      "quest-global-1": true,
      "quest-global-2": true,
      "quest-global-3": true,
      "blue-goblin-punch": true,
    },
  };

  const parsedCloud = parseCloudProgressDoc(cloudDoc, "ffta");
  assert.ok(parsedCloud);
  assert.equal("playstyle" in parsedCloud, false);
  assert.equal("focusMode" in parsedCloud, false);

  const reconciled = reconcileSyncState(localChecked, parsedCloud, localChecked);
  assert.equal(reconciled.status, "resolved");

  // Persist cloud-adopted progress into the same browser storage
  host.localStorage.setItem("fftaProgress.checked", JSON.stringify(reconciled.next));
  host.localStorage.setItem(
    "fftaProgress.syncBaseline",
    JSON.stringify({ uid: "uid-1", checked: parsedCloud }),
  );

  // Reload companion store after signed-in cloud adoption
  const reloadedCompanion = createCompanionStore(host);
  assert.equal(reloadedCompanion.getSnapshot().playstyle, "story");
  assert.equal(reloadedCompanion.getSnapshot().focusMode, true);
  assert.equal(reloadedCompanion.getSnapshot().currentLabel, "Twisted Flow (#005)");
  assert.equal(data.has(COMPANION_STORAGE_KEY), true);
});

test("playstyle modes dynamically recalculate deduplicated completion percentages and never hide permanent missables in Story mode", () => {
  const storyKeys = getPlaystyleTrackedKeys("story");
  const platinumKeys = getPlaystyleTrackedKeys("platinum");
  const fullKeys = getPlaystyleTrackedKeys("100%");

  // Story = 24 story battles + 11 permanent goals + Materia Blade (missability: permanent) = 36
  assert.equal(storyKeys.length, 36);
  // Platinum = 300 numbered missions + 29 permanent/conditional goals = 329
  assert.equal(platinumKeys.length, 329);
  // True 100% = 300 missions + 20 Blue Magic + 20 Captures + 73 non-overlapping goals + 11 Turf Specials = 424
  assert.equal(fullKeys.length, 424);

  // Every permanent missable goal MUST remain tracked in Story mode
  const permanentGoals = ACQUISITION_GOALS.filter(
    (goal) => goal.group === "permanent" || goal.missability === "permanent",
  );
  const storyKeySet = new Set(storyKeys);
  for (const goal of permanentGoals) {
    assert.ok(
      storyKeySet.has(acquisitionCheckedKey(goal)),
      `Story mode must track permanent missable ${goal.id}`,
    );
  }

  // Story route stops must include all 24 story missions AND every Pre-Cutoff Gate stop
  const storyStopKeys = new Set(getPlaystyleRouteStops("story").map((stop) => stop.key));
  for (let num = 1; num <= 24; num += 1) {
    assert.ok(storyStopKeys.has(String(num).padStart(3, "0")));
  }
  for (const gate of PRE_CUTOFF_GATES) {
    assert.ok(storyStopKeys.has(gate.routeStopKey), `Story mode must never hide gate ${gate.id}`);
  }

  // Identical checked progress produces different percentages across Story / Platinum / True 100%
  const sampleChecked = Object.fromEntries(
    Array.from({ length: 12 }, (_, idx) => [`quest-global-${idx + 1}`, true]),
  );
  const storyProg = computePlaystyleProgress("story", sampleChecked);
  const platProg = computePlaystyleProgress("platinum", sampleChecked);
  const fullProg = computePlaystyleProgress("100%", sampleChecked);

  assert.equal(storyProg.done, 12);
  assert.equal(storyProg.percent, Math.round((12 / 36) * 100));
  assert.equal(platProg.done, 12);
  assert.equal(platProg.percent, Math.round((12 / 329) * 100));
  assert.equal(fullProg.done, 12);
  assert.equal(fullProg.percent, Math.round((12 / 424) * 100));
  assert.ok(storyProg.percent > platProg.percent && platProg.percent >= fullProg.percent);
});

test("Story mode keeps the shops, map placements, and Ezel preparation in the route", () => {
  const storyStops = getPlaystyleRouteStops("story");
  const storyStopKeys = new Set(storyStops.map((stop) => stop.key));
  for (const stop of ROUTE_STOPS) {
    if (stop.placements?.length) assert.ok(storyStopKeys.has(stop.key), `Missing placement stop ${stop.key}`);
  }
  for (const { routeStopKey, title } of [...INLINE_SHOP_WINDOWS, ...ROUTE_TACTICAL_ALERTS]) {
    assert.ok(storyStopKeys.has(routeStopKey), `Missing Story stop for ${title}`);
  }
  assert.ok(storyStops.find((stop) => stop.key === "post-022")?.sidequests.includes(106));
  assert.ok(storyStops.find((stop) => stop.key === "post-023")?.sidequests.includes(56));
});

test("Platinum and True 100% never show 100% when one tracked item is unchecked", () => {
  for (const [mode, lastKey] of [["platinum", "quest-global-300"], ["100%", shopSpecialKey(7)]]) {
    const checked = Object.fromEntries(getPlaystyleTrackedKeys(mode).map((key) => [key, key !== lastKey]));
    const progress = computePlaystyleProgress(mode, checked);
    assert.equal(progress.done, progress.total - 1);
    assert.equal(progress.percent, 99);
    assert.equal(computePlaystyleProgress(mode, { ...checked, [lastKey]: true }).percent, 100);
  }
});

test("Gate Release Invariant: skipping any single route item or Tier 7 Estreledge keeps the gate open; checking all turns it Safe to Advance", () => {
  // 1. True 100% gate at post-020 (includes Quin #063, Materia Blade, and Tier 7 Estreledge!)
  const post020Gate = PRE_CUTOFF_GATES.find((gate) => gate.id === "gate-post-020");
  assert.ok(post020Gate);
  const post020Items = getGateItems(post020Gate, "100%");
  const estreledgeKey = shopSpecialKey(7);
  assert.ok(
    post020Items.some((item) => item.key === estreledgeKey),
    "post-020 gate in True 100% must enforce Tier 7 Estreledge",
  );

  // Check every item EXCEPT Tier 7 Estreledge
  const missingEstreledge = Object.fromEntries(
    post020Items.filter((item) => item.key !== estreledgeKey).map((item) => [item.key, true]),
  );
  const evalMissingEstreledge = evaluateCutoffGate(post020Gate, "100%", missingEstreledge);
  assert.equal(evalMissingEstreledge.isSafeToAdvance, false);
  assert.equal(evalMissingEstreledge.remainingItems.length, 1);
  assert.equal(evalMissingEstreledge.remainingItems[0].key, estreledgeKey);
  assert.equal(evalMissingEstreledge.checkedItems.length, post020Items.length - 1);

  // Checking the skipped item flips the gate to Safe to Advance (0 remaining)
  const allChecked = { ...missingEstreledge, [estreledgeKey]: true };
  const evalSafe = evaluateCutoffGate(post020Gate, "100%", allChecked);
  assert.equal(evalSafe.isSafeToAdvance, true);
  assert.equal(evalSafe.remainingItems.length, 0);
  assert.equal(evalSafe.checkedItems.length, post020Items.length);

  // Reversible undo: unchecking any item re-opens the gate immediately
  const afterUndo = { ...allChecked };
  delete afterUndo["acquired-quin"];
  const evalAfterUndo = evaluateCutoffGate(post020Gate, "100%", afterUndo);
  assert.equal(evalAfterUndo.isSafeToAdvance, false);
  assert.equal(evalAfterUndo.remainingItems.length, 1);
  assert.equal(evalAfterUndo.remainingItems[0].key, "acquired-quin");
  assert.equal(evalAfterUndo.permanentRemainingCount, 1);

  // 2. Pre-#024 gate: Story mode can advance without Ezel (since Reconciliation remains open postgame),
  //    while True permanent missables (e.g. Quin) still block Story mode AND True 100% still tracks Ezel through postgame.
  const ponrGate = PRE_CUTOFF_GATES.find((gate) => gate.id === "gate-post-023");
  const postgameGate = PRE_CUTOFF_GATES.find((gate) => gate.id === "gate-post-024");
  assert.ok(ponrGate && ponrGate.isHardPointOfNoReturn && postgameGate);
  const ponrItems = getGateItems(ponrGate, "story");
  assert.ok(!ponrItems.some((item) => item.key === "acquired-ezel"));
  const allStoryCheckedWithoutEzel = Object.fromEntries(ponrItems.map((item) => [item.key, true]));
  assert.equal(evaluateCutoffGate(ponrGate, "story", allStoryCheckedWithoutEzel).isSafeToAdvance, true);

  const missingQuin = { ...allStoryCheckedWithoutEzel };
  delete missingQuin["acquired-quin"];
  const evalMissingQuin = evaluateCutoffGate(ponrGate, "story", missingQuin);
  assert.equal(evalMissingQuin.isSafeToAdvance, false);
  assert.deepEqual(
    evalMissingQuin.remainingItems.map((item) => item.key),
    ["acquired-quin"],
  );

  // True 100% still tracks Ezel across the endgame gate
  assert.ok(getPlaystyleTrackedKeys("100%").includes("acquired-ezel"));
  const fullItems = [
    ...getGateItems(ponrGate, "100%"),
    ...getGateItems(postgameGate, "100%"),
  ];
  assert.ok(fullItems.some((item) => item.key === "acquired-ezel"));
});

test("all 7 Pre-Cutoff Gates partition the entire True 100% route with zero missed missions, Blue Magic, captures, goals, or turf specials", () => {
  const coveredKeys = new Set();
  for (const gate of PRE_CUTOFF_GATES) {
    for (const item of getGateItems(gate, "100%")) {
      coveredKeys.add(item.key);
    }
  }

  for (const key of getPlaystyleTrackedKeys("100%")) {
    assert.ok(coveredKeys.has(key), `True 100% key ${key} is missing from Pre-Cutoff Gates`);
  }

  // When every True 100% key is checked, every gate is Safe to Advance and nextCutoff is null
  const completeSave = Object.fromEntries(
    getPlaystyleTrackedKeys("100%").map((key) => [key, true]),
  );
  const allEvals = evaluateAllCutoffGates("100%", completeSave);
  assert.ok(allEvals.every((entry) => entry.isSafeToAdvance));
  assert.equal(getNextCutoffSummary("100%", completeSave), null);

  // On a fresh save, nextCutoff points to the first gate and nextUncheckedStopKey starts at 001
  const freshCutoff = getNextCutoffSummary("story", {}, "001");
  assert.ok(freshCutoff);
  assert.equal(freshCutoff.evaluation.gate.id, "gate-post-006");
  assert.equal(getNextUncheckedStopKey("story", {}), "001");

  // Focus Mode Complete Step & Advance marks only single story missions, never bulk-checking intervals
  assert.deepEqual(getStepPrimaryCheckKeys("005"), ["quest-global-5"]);
  assert.deepEqual(getStepPrimaryCheckKeys("post-015"), []);
  assert.equal(
    formatStopLabel(ROUTE_STOPS.find((s) => s.key === "005")),
    "Twisted Flow (#005) · Ulei River",
  );
  assert.equal(
    formatStopLabel(ROUTE_STOPS.find((s) => s.key === "post-006")),
    "After #006 → Before #007",
  );
});

test("inline shop windows cover all Tiers 0–13 accurately, highlight Estreledge, respect battle/turf thresholds & Muscadet delay", () => {
  const validStopKeys = new Set(ROUTE_STOPS.map((stop) => stop.key));
  const coveredTiers = new Set();

  for (const win of INLINE_SHOP_WINDOWS) {
    assert.ok(validStopKeys.has(win.routeStopKey), `Unknown stop key ${win.routeStopKey}`);
    for (const tier of win.tiers) coveredTiers.add(tier);
    for (const buy of win.recommendedBuys) {
      const equip = lookupEquipmentByName(buy.item);
      assert.ok(equip, `Recommended buy ${buy.item} in ${win.id} not found in EQUIPMENT`);
    }
  }

  // Every tier 0..13 from SHOP_UPGRADE_TIERS must be mapped inline
  for (const tier of SHOP_UPGRADE_TIERS) {
    assert.ok(coveredTiers.has(tier.tier), `Shop Tier ${tier.tier} missing from INLINE_SHOP_WINDOWS`);
  }
  assert.deepEqual([...TURF_SHOP_TIERS], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);

  // Tiers 1 & 2 must be battle-count driven, not false fixed mission unlocks
  const tier1Win = INLINE_SHOP_WINDOWS.find((w) => w.tiers.includes(1));
  const tier2Win = INLINE_SHOP_WINDOWS.find((w) => w.tiers.includes(2));
  assert.equal(tier1Win?.thresholdKind, "battles");
  assert.equal(tier2Win?.thresholdKind, "battles");
  assert.ok(tier1Win?.recommendedBuys.some((b) => b.item === "Blue Saber"));
  assert.ok(tier1Win?.recommendedBuys.some((b) => b.item === "Ranger Bow"));

  // Tier 7 Estreledge must be mapped at Cyril (22 turfs)
  const estreledgeWin = INLINE_SHOP_WINDOWS.find((w) => w.tiers.includes(7));
  assert.ok(estreledgeWin);
  assert.equal(estreledgeWin.townId, "cyril");
  assert.ok(estreledgeWin.recommendedBuys.some((b) => b.item === "Estreledge" && b.highlight));

  // Muscadet placement at post-014 must carry delayed activation until #017
  const muscadetDelay = INLINE_SHOP_WINDOWS.find((w) => w.routeStopKey === "post-014");
  assert.ok(muscadetDelay);
  assert.equal(muscadetDelay.thresholdKind, "delayed");
  assert.equal(muscadetDelay.delayedUntilMission, 17);
});

test("Boss Quick-Cards, Route Tactical Alerts, and Recovery badges are complete and joined to canonical Bestiary & Route Stops", () => {
  const validStopKeys = new Set(ROUTE_STOPS.map((stop) => stop.key));
  const bestiaryIds = new Set(BESTIARY.map((entry) => entry.id));
  const validMissions = new Set(MISSION_REF.map((mission) => mission.number));

  for (const alert of ROUTE_TACTICAL_ALERTS) {
    assert.ok(validStopKeys.has(alert.routeStopKey), `Alert ${alert.id} references unknown stop ${alert.routeStopKey}`);
  }

  // #024 Royal Valley non-retained steals warning must be explicitly marked not-saved
  const rvAlert = ROUTE_TACTICAL_ALERTS.find((a) => a.routeStopKey === "024");
  assert.ok(rvAlert);
  assert.equal(rvAlert.recovery, "not-saved");

  // Every Boss Quick-Card joins to a real Bestiary entry and populates all 5 scannable fields
  const coveredBossMissions = new Set();
  for (const card of BOSS_QUICK_CARDS) {
    assert.ok(validMissions.has(card.missionNumber));
    assert.ok(bestiaryIds.has(card.bestiaryId), `Unknown bestiaryId ${card.bestiaryId}`);
    assert.ok(card.weakness.trim().length > 0);
    assert.ok(card.immuneOrAbsorb.trim().length > 0);
    assert.ok(card.mustStealOrBlueMagic.trim().length > 0);
    assert.ok(card.strategy.trim().length > 0);
    assert.ok(card.killMoveWarning.trim().length > 0);
    coveredBossMissions.add(card.missionNumber);
  }
  for (const expectedMission of [5, 8, 10, 11, 15, 18, 20, 23, 24]) {
    assert.ok(
      coveredBossMissions.has(expectedMission),
      `Missing Boss Quick-Card for story mission #${expectedMission}`,
    );
  }

  // Recovery badge classification spot checks across Blue Magic, Captures, and Acquisitions
  assert.equal(getBlueMagicRecovery("Goblin Punch"), "permanent");
  assert.equal(getBlueMagicRecovery("Dragon Force"), "permanent");
  assert.equal(getBlueMagicRecovery("LV3 Def-Less"), "permanent");
  assert.equal(getBlueMagicRecovery("White Wind"), "recoverable");
  assert.equal(BLUE_MAGIC_REF.filter((b) => getBlueMagicRecovery(b.name) === "permanent").length, 3);

  assert.equal(getCaptureRecovery("Goblin"), "permanent");
  assert.equal(getCaptureRecovery("Thundrake"), "permanent");
  assert.equal(getCaptureRecovery("Red Cap"), "recoverable");
  assert.equal(CAPTURE_REF.filter((c) => getCaptureRecovery(c.monster) === "permanent").length, 2);

  const byId = new Map(ACQUISITION_GOALS.map((g) => [g.id, g]));
  assert.equal(getGoalRecovery(byId.get("eldena")), "permanent");
  assert.equal(getGoalRecovery(byId.get("ezel")), "recoverable");
  assert.equal(getGoalRecovery(byId.get("materia-blade")), "permanent");
  assert.equal(getGoalRecovery(byId.get("tulwar")), "conditional");
  assert.equal(getGoalRecovery(byId.get("cinqueda")), "recoverable");
  assert.equal(getGoalRecovery(byId.get("ritz")), "recoverable");
  assert.equal(getGoalRecovery(byId.get("babus")), "recoverable");
  assert.equal(getGoalRecovery(byId.get("shara")), "recoverable");
  assert.equal(getGoalRecovery(byId.get("littlevilli")), "recoverable");
});

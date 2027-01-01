import assert from "node:assert/strict";
import test from "node:test";
import { MISSION_REF, SPECIAL_MISSION_REF } from "../src/data/guide.ts";
import {
  MISSION_BATTLE_BRIEFS,
  getMissionBattleBrief,
} from "../src/data/missionBattleBriefs.ts";

const numberedIds = new Set(MISSION_REF.map((mission) => mission.number));
const specialIds = new Set(SPECIAL_MISSION_REF.map((mission) => mission.id));

test("every MISSION_BATTLE_BRIEFS key matches a real numbered or special mission with non-empty content", () => {
  const entries = Object.entries(MISSION_BATTLE_BRIEFS);
  assert.ok(entries.length >= 60, `expected at least 60 battle briefs, got ${entries.length}`);

  for (const [key, brief] of entries) {
    const isNumeric = /^\d+$/.test(key);
    if (isNumeric) {
      assert.ok(numberedIds.has(Number(key)), `unknown numbered mission brief key: ${key}`);
      assert.equal(getMissionBattleBrief(Number(key)), brief);
    } else {
      assert.ok(specialIds.has(key), `unknown special mission brief key: ${key}`);
      assert.equal(getMissionBattleBrief(key), brief);
    }

    const hasContent =
      Boolean(brief.law) ||
      Boolean(brief.warnings && brief.warnings.length > 0) ||
      Boolean(brief.steals && brief.steals.length > 0);
    assert.ok(hasContent, `battle brief ${key} has no law, warnings, or steals`);

    for (const steal of brief.steals ?? []) {
      const hasStealData =
        Boolean(steal.gear && steal.gear.length > 0) ||
        Boolean(steal.skills && steal.skills.length > 0) ||
        Boolean(steal.reserve);
      assert.ok(hasStealData, `battle brief ${key} has empty steal entry`);
      if (steal.reserve) {
        assert.ok(steal.reserve.equipped.trim().length > 0, `battle brief ${key}: empty reserve.equipped`);
        assert.ok(steal.reserve.item.trim().length > 0, `battle brief ${key}: empty reserve.item`);
      }
    }
  }
});

test("battle briefs encode verified GameFAQs steals, hidden weapons, Jagd rules, and #J10 no-save caveat", () => {
  const m15 = getMissionBattleBrief(15);
  assert.ok(m15?.steals?.some((s) => /Templar/i.test(s.target ?? "") && s.gear?.includes("Genji Armor")));

  const m06 = getMissionBattleBrief(6);
  assert.ok(m06?.steals?.some((s) => s.reserve?.equipped === "Predator" && s.reserve?.item === "Arch Sword"));

  const m17 = getMissionBattleBrief(17);
  assert.ok(m17?.steals?.some((s) => s.reserve?.equipped === "Ragnarok" && s.reserve?.item === "Arch Sword"));

  const m20 = getMissionBattleBrief(20);
  assert.ok(
    m20?.steals?.some(
      (s) => /Mog Knight/i.test(s.target ?? "") && s.reserve?.equipped === "Pearl Blade" && s.reserve?.item === "Materia Blade",
    ),
  );

  const m96 = getMissionBattleBrief(96);
  assert.ok(m96?.warnings?.some((w) => /permadeath|revive/i.test(w)));
  assert.ok(m96?.warnings?.some((w) => /Hanzou/i.test(w)));
  assert.ok(m96?.steals?.some((s) => /Assassin/i.test(s.target ?? "") && s.gear?.includes("Genji Shield")));

  const j01 = getMissionBattleBrief("J01");
  assert.ok(j01?.steals?.some((s) => s.reserve?.item === "Zeus Mace"));

  const j10 = getMissionBattleBrief("J10");
  assert.ok(j10?.warnings?.some((w) => /cannot be kept|without saving/i.test(w)));
});

test("battle brief copy stays plain 13+ English with zero developer jargon", () => {
  const banned = /\b(?:telemetry|payload|schema|runtime|render|endpoint|firestore|refactor|FFTA2|Grimoire of the Rift|Seeq|Gria|Ravana|Vaan|Penelo|TODO|TBD)\b/i;
  for (const [key, brief] of Object.entries(MISSION_BATTLE_BRIEFS)) {
    const strings = [
      brief.law ?? "",
      ...(brief.warnings ?? []),
      ...(brief.steals ?? []).flatMap((s) => [
        s.target ?? "",
        ...(s.gear ?? []),
        ...(s.skills ?? []),
        s.reserve?.equipped ?? "",
        s.reserve?.item ?? "",
      ]),
    ];
    for (const text of strings) {
      assert.doesNotMatch(text, banned, `battle brief ${key} contains forbidden jargon: ${text}`);
    }
  }
});

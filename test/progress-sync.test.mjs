import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_CHECKED_KEYS,
  describeSyncConflict,
  parseCloudProgressDoc,
  reconcileSyncState,
  resolveSyncBaseline,
} from "../src/progressSave.ts";

const nullMap = (entries) => Object.assign(Object.create(null), entries);

test("identical snapshots do not require a cloud write, including empty progress", () => {
  for (const checked of [{}, { "quest-global-45": true, "blue-goblin-punch": true }]) {
    const result = reconcileSyncState(checked, { ...checked }, null);
    assert.equal(Object.getPrototypeOf(result.next), null);
    assert.deepEqual(result, {
      status: "resolved",
      next: nullMap(checked),
      shouldWriteCloud: false,
    });
  }
});

test("local progress can seed a missing document", () => {
  const local = { "quest-global-1": true, "acquired-cinqueda": true };
  const emptyCloud = parseCloudProgressDoc(undefined, "ffta");
  assert.equal(Object.getPrototypeOf(emptyCloud), null);
  assert.deepEqual(reconcileSyncState(local, emptyCloud, {}), {
    status: "resolved",
    next: nullMap(local),
    shouldWriteCloud: true,
  });
});

test("a local uncheck, including clearing the last check, is kept when cloud matches the baseline", () => {
  const baseline = { "quest-global-1": true, "quest-global-2": true };
  for (const local of [{ "quest-global-1": true }, {}]) {
    assert.deepEqual(reconcileSyncState(local, { ...baseline }, baseline), {
      status: "resolved",
      next: nullMap(local),
      shouldWriteCloud: true,
    });
  }
});

test("remote additions and unchecks download without a redundant write", () => {
  const baseline = { "quest-global-1": true, "quest-global-2": true };
  for (const cloud of [
    { ...baseline, "blue-white-wind": true },
    { "quest-global-1": true },
    {},
  ]) {
    assert.deepEqual(reconcileSyncState({ ...baseline }, cloud, baseline), {
      status: "resolved",
      next: nullMap(cloud),
      shouldWriteCloud: false,
    });
  }
});

test("divergence asks for a choice; merging retains additions and respects unchecks on either side", () => {
  const baseline = { "quest-global-1": true, "quest-global-2": true, "quest-global-3": true };
  const local = { "quest-global-1": true, "quest-global-3": true, "blue-acid": true };
  const cloud = { "quest-global-1": true, "quest-global-2": true, "cap-goblin": true };
  const result = reconcileSyncState(local, cloud, baseline);
  assert.equal(result.status, "conflict");
  assert.equal(Object.getPrototypeOf(result.conflict.local), null);
  assert.equal(Object.getPrototypeOf(result.conflict.cloud), null);
  assert.equal(Object.getPrototypeOf(result.conflict.merged), null);
  assert.deepEqual(result, {
    status: "conflict",
    conflict: {
      local: nullMap(local),
      cloud: nullMap(cloud),
      onlyLocal: ["blue-acid", "quest-global-3"],
      onlyCloud: ["cap-goblin", "quest-global-2"],
      merged: nullMap({ "quest-global-1": true, "blue-acid": true, "cap-goblin": true }),
    },
  });
});

test("without a baseline, different snapshots require consent, even if one is empty", () => {
  const local = { "quest-global-1": true, "blue-acid": true };
  const cloud = { "quest-global-1": true, "cap-goblin": true };
  const result = reconcileSyncState(local, cloud, null);
  assert.equal(result.status, "conflict");
  assert.deepEqual(result.conflict.merged, nullMap({
    "quest-global-1": true, "blue-acid": true, "cap-goblin": true,
  }));
  assert.equal(reconcileSyncState({}, cloud, null).status, "conflict");
  assert.equal(reconcileSyncState(local, {}, null).status, "conflict");
});

test("sign-out followed by clear or import clears baseline so next sign-in requires conflict choice", () => {
  const cloud = { "quest-global-1": true, "acquired-cinqueda": true };

  // After signed-out Clear Progress (`replaceChecked({})` removes stored baseline)
  const baselineAfterClear = resolveSyncBaseline("user-a", true, null);
  assert.equal(baselineAfterClear, null);
  const clearResult = reconcileSyncState({}, cloud, baselineAfterClear);
  assert.equal(clearResult.status, "conflict");
  assert.deepEqual(clearResult.conflict.onlyCloud, ["acquired-cinqueda", "quest-global-1"]);

  // After signed-out Import Save (`replaceChecked(imported)` removes stored baseline)
  const importedLocal = { "quest-global-99": true };
  const baselineAfterImport = resolveSyncBaseline("user-a", true, null);
  assert.equal(baselineAfterImport, null);
  const importResult = reconcileSyncState(importedLocal, cloud, baselineAfterImport);
  assert.equal(importResult.status, "conflict");
  assert.deepEqual(importResult.conflict.onlyLocal, ["quest-global-99"]);
  assert.deepEqual(importResult.conflict.onlyCloud, ["acquired-cinqueda", "quest-global-1"]);
});

test("cross-user shared browser on a brand-new empty cloud account requires conflict choice", () => {
  const userALocal = { "quest-global-1": true, "blue-goblin-punch": true };
  const userABaseline = { uid: "user-a", checked: userALocal };
  const emptyCloud = parseCloudProgressDoc(undefined, "ffta");

  // User B signs into a brand-new empty account while User A's baseline & local data remain.
  const crossUserBaseline = resolveSyncBaseline("user-b", false, userABaseline);
  assert.equal(crossUserBaseline, null);
  const crossUserResult = reconcileSyncState(userALocal, emptyCloud, crossUserBaseline);
  assert.equal(crossUserResult.status, "conflict");
  assert.deepEqual(crossUserResult.conflict.onlyLocal, ["blue-goblin-punch", "quest-global-1"]);

  // If local progress is empty on the shared browser, User B resolves cleanly without conflict.
  const emptyLocalResult = reconcileSyncState({}, emptyCloud, crossUserBaseline);
  assert.deepEqual(emptyLocalResult, {
    status: "resolved",
    next: nullMap({}),
    shouldWriteCloud: false,
  });

  // Fresh browser or same user still seeds a brand-new empty cloud document automatically.
  const freshBaseline = resolveSyncBaseline("user-b", false, null);
  assert.equal(Object.getPrototypeOf(freshBaseline), null);
  assert.deepEqual(freshBaseline, nullMap({}));
  assert.deepEqual(reconcileSyncState(userALocal, emptyCloud, freshBaseline), {
    status: "resolved",
    next: nullMap(userALocal),
    shouldWriteCloud: true,
  });

  const sameUserBaseline = resolveSyncBaseline("user-a", false, userABaseline);
  assert.deepEqual(sameUserBaseline, nullMap({}));
});

test("incompatible cloud documents are rejected, not interpreted as empty saves", () => {
  const checked = { "quest-global-1": true };
  const compatible = { schemaVersion: 1, guideSlug: "ffta", checked };
  const parsedCompatible = parseCloudProgressDoc(compatible, "ffta");
  assert.equal(Object.getPrototypeOf(parsedCompatible), null);
  assert.deepEqual(parsedCompatible, nullMap(checked));
  assert.deepEqual(parseCloudProgressDoc(undefined, "ffta"), nullMap({}));
  for (const incompatible of [
    { ...compatible, schemaVersion: 2 },
    { ...compatible, schemaVersion: undefined },
    { ...compatible, guideSlug: "ff8" },
    { ...compatible, checked: ["quest-global-1"] },
  ]) {
    assert.equal(parseCloudProgressDoc(incompatible, "ffta"), null);
  }
});

test("reserved own keys and Firestore-reserved keys never become checks or appear in conflict differences", () => {
  const dirtyLocal = JSON.parse('{"blue-acid":true,"__proto__":true,"__name__":true,"__x__":true,"constructor":true,"prototype":true,"toString":true,"":true}');
  const dirtyCloud = JSON.parse('{"cap-goblin":true,"hasOwnProperty":true,"valueOf":true,"__proto__":true,"__name__":true,"__y__":true}');
  assert.deepEqual(
    parseCloudProgressDoc({ schemaVersion: 1, guideSlug: "ffta", checked: dirtyCloud }, "ffta"),
    nullMap({ "cap-goblin": true }),
  );
  assert.deepEqual(reconcileSyncState(dirtyLocal, dirtyCloud, null), {
    status: "conflict",
    conflict: {
      local: nullMap({ "blue-acid": true }),
      cloud: nullMap({ "cap-goblin": true }),
      onlyLocal: ["blue-acid"],
      onlyCloud: ["cap-goblin"],
      merged: nullMap({ "blue-acid": true, "cap-goblin": true }),
    },
  });
});

test("describeSyncConflict caps merged result safely at MAX_CHECKED_KEYS", () => {
  const local = Object.fromEntries(
    Array.from({ length: 1500 }, (_, i) => [`quest-local-${i}`, true]),
  );
  const cloud = Object.fromEntries(
    Array.from({ length: 1000 }, (_, i) => [`quest-cloud-${i}`, true]),
  );
  const conflict = describeSyncConflict(local, cloud, null);
  assert.equal(Object.getPrototypeOf(conflict.merged), null);
  assert.equal(Object.keys(conflict.merged).length, MAX_CHECKED_KEYS);
});

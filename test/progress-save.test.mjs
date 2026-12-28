import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_CHECKED_KEYS,
  MAX_EXPANDED_KEYS,
  MAX_KEY_LENGTH,
  MAX_KEYS,
  MAX_SAVE_BYTES,
  buildProgressSave,
  isProgressKey,
  parseProgressSave,
  sanitizeCheckedMap,
} from "../src/progressSave.ts";

const nullMap = (entries) => Object.assign(Object.create(null), entries);

test("v1 saves round-trip without rewriting their checked progress", () => {
  const legacy = {
    format: "ffta-progress-v1",
    slot: 1,
    checked: [
      "acquired-chill-rod",
      "acquired-cinqueda",
      "acquired-iceprism-sword",
      "acquired-hades-bows",
      "acquired-angel-rings",
      "acquired-littlevilli",
      "blue-goblin-punch",
      "cap-goblin",
      "miss-global-17",
      "quest-global-45",
    ],
  };
  const parsed = parseProgressSave(JSON.stringify(legacy));
  assert.equal(parsed.version, 1);
  assert.deepEqual(buildProgressSave(parsed.checked, {}, {}, 1), legacy);
  assert.equal(parsed.expanded, undefined);
  assert.equal(parsed.panelView, undefined);
});

test("v2 export and import preserve acquisition keys and panel/block expansion", () => {
  const checked = {
    "acquired-chill-rod": true,
    "acquired-eldena": true,
    "blue-goblin-punch": true,
    "cap-goblin": true,
    "miss-global-17": true,
    "quest-global-45": true,
    "acquired-not-checked": false,
  };
  const exported = buildProgressSave(
    checked,
    { "post-006": true, "001": false },
    {
      "panel:global:acquisitions:recommended": true,
      "panel:post-006:blueNow": true,
    },
  );
  assert.equal(exported.format, "ffta-progress-v2");
  assert.deepEqual(
    exported.checked.sort(),
    [
      "acquired-chill-rod",
      "acquired-eldena",
      "blue-goblin-punch",
      "cap-goblin",
      "miss-global-17",
      "quest-global-45",
    ].sort(),
  );
  const parsed = parseProgressSave(JSON.stringify(exported));
  assert.equal(parsed.version, 2);
  assert.equal(Object.getPrototypeOf(parsed.checked), null);
  assert.equal(Object.getPrototypeOf(parsed.expanded), null);
  assert.equal(Object.getPrototypeOf(parsed.panelView), null);
  assert.deepEqual(parsed.expanded, nullMap({ "post-006": true }));
  assert.deepEqual(parsed.panelView, nullMap({
    "panel:global:acquisitions:recommended": true,
    "panel:post-006:blueNow": true,
  }));
  assert.equal(parsed.checked["acquired-chill-rod"], true);
  assert.equal(parsed.checked["blue-goblin-punch"], true);
  assert.equal(parsed.checked["cap-goblin"], true);
  assert.equal(parsed.checked["miss-global-17"], true);
  assert.equal(parsed.checked["quest-global-45"], true);
});

test("duplicate keys in v1 and v2 saves are deduplicated cleanly", () => {
  const v1 = {
    format: "ffta-progress-v1",
    slot: 1,
    checked: ["quest-global-1", "quest-global-1", "blue-acid", "blue-acid"],
  };
  const parsedV1 = parseProgressSave(JSON.stringify(v1));
  assert.equal(Object.getPrototypeOf(parsedV1.checked), null);
  assert.deepEqual(parsedV1.checked, nullMap({
    "quest-global-1": true,
    "blue-acid": true,
  }));

  const v2 = {
    format: "ffta-progress-v2",
    slot: 1,
    checked: ["cap-goblin", "cap-goblin"],
    expanded: [
      "post-001",
      "post-001",
      "panel:post-001:blueNow",
      "panel:post-001:blueNow",
    ],
  };
  const parsedV2 = parseProgressSave(JSON.stringify(v2));
  assert.deepEqual(parsedV2.checked, nullMap({ "cap-goblin": true }));
  assert.deepEqual(parsedV2.expanded, nullMap({ "post-001": true }));
  assert.deepEqual(parsedV2.panelView, nullMap({ "panel:post-001:blueNow": true }));
});

test("saves larger than 1 MiB are rejected before parsing", () => {
  assert.equal(MAX_SAVE_BYTES, 1024 * 1024);

  const oversizedAscii = " ".repeat(MAX_SAVE_BYTES + 1);
  assert.throws(
    () => parseProgressSave(oversizedAscii),
    /maximum allowed size/i,
  );

  // Multi-byte UTF-8 characters whose UTF-16 length is < 1 MiB but UTF-8 byte length > 1 MiB
  const multiBytePadding = "é".repeat(Math.floor(MAX_SAVE_BYTES / 2) + 16);
  const oversizedUtf8 = JSON.stringify({
    format: "ffta-progress-v1",
    slot: 1,
    checked: [],
    note: multiBytePadding,
  });
  assert.ok(oversizedUtf8.length < MAX_SAVE_BYTES);
  assert.throws(
    () => parseProgressSave(oversizedUtf8),
    /maximum allowed size/i,
  );
});

test("reserved prototype and Firestore-reserved keys are rejected in checked and expanded arrays", () => {
  const reservedKeys = [
    "__proto__",
    "__name__",
    "__x__",
    "____",
    "constructor",
    "prototype",
    "toString",
    "valueOf",
    "hasOwnProperty",
    "CONSTRUCTOR",
  ];

  assert.equal(isProgressKey(""), false);
  for (const badKey of reservedKeys) {
    assert.equal(isProgressKey(badKey), false, `Expected isProgressKey("${badKey}") to be false`);

    const v1Payload = JSON.stringify({
      format: "ffta-progress-v1",
      slot: 1,
      checked: ["quest-global-1", badKey],
    });
    assert.throws(
      () => parseProgressSave(v1Payload),
      /unsafe or invalid key/i,
      `Expected v1 checked key ${badKey} to be rejected`,
    );

    const v2Payload = JSON.stringify({
      format: "ffta-progress-v2",
      slot: 1,
      checked: ["quest-global-1"],
      expanded: ["001", badKey],
    });
    assert.throws(
      () => parseProgressSave(v2Payload),
      /unsafe or invalid key/i,
      `Expected v2 expanded key ${badKey} to be rejected`,
    );
  }
});

test("buildProgressSave and sanitizeCheckedMap strip reserved, Firestore-reserved, and unsafe keys", () => {
  const dirtyChecked = JSON.parse(
    '{"quest-global-1":true,"":true,"__proto__":true,"__name__":true,"__x__":true,"constructor":true,"prototype":true,"bad key!":true}',
  );
  const dirtyExpanded = JSON.parse(
    '{"post-001":true,"panel:post-001:blueNow":true,"__proto__":true,"__name__":true,"toString":true}',
  );
  const sanitized = sanitizeCheckedMap(dirtyChecked);
  assert.equal(Object.getPrototypeOf(sanitized), null);
  assert.deepEqual(sanitized, nullMap({ "quest-global-1": true }));

  const built = buildProgressSave(dirtyChecked, dirtyExpanded, {
    "panel:post-001:blueNow": true,
    prototype: true,
    __x__: true,
  });
  assert.deepEqual(built.checked, ["quest-global-1"]);
  assert.deepEqual(built.expanded, ["post-001", "panel:post-001:blueNow"]);
});

test("MAX_CHECKED_KEYS (2000), MAX_EXPANDED_KEYS (2000), and combined MAX_KEYS (4000) are enforced", () => {
  assert.equal(MAX_CHECKED_KEYS, 2000);
  assert.equal(MAX_EXPANDED_KEYS, 2000);
  assert.equal(MAX_KEYS, 4000);

  const exactChecked = Array.from(
    { length: MAX_CHECKED_KEYS },
    (_, index) => `quest-global-${index}`,
  );
  const exactExpanded = Array.from(
    { length: MAX_EXPANDED_KEYS },
    (_, index) => `post-${index}`,
  );
  const exactCheckedMap = Object.fromEntries(exactChecked.map((key) => [key, true]));
  const exactExpandedMap = Object.fromEntries(exactExpanded.map((key) => [key, true]));

  // Boundary: 2,000 checked + 2,000 expanded (= 4,000 combined) succeeds.
  const builtMax = buildProgressSave(exactCheckedMap, exactExpandedMap, {});
  assert.equal(builtMax.checked.length, MAX_CHECKED_KEYS);
  assert.equal(builtMax.expanded.length, MAX_EXPANDED_KEYS);
  const parsedMax = parseProgressSave(JSON.stringify(builtMax));
  assert.equal(Object.keys(parsedMax.checked).length, MAX_CHECKED_KEYS);
  assert.equal(Object.keys(parsedMax.expanded).length, MAX_EXPANDED_KEYS);

  // 2,001 checked keys is rejected in v1/v2 parse and v1/v2 build.
  const tooManyChecked = [...exactChecked, `quest-global-${MAX_CHECKED_KEYS}`];
  const tooManyCheckedMap = Object.fromEntries(tooManyChecked.map((key) => [key, true]));
  assert.throws(
    () => parseProgressSave(JSON.stringify({ format: "ffta-progress-v1", slot: 1, checked: tooManyChecked })),
    /maximum key count/i,
  );
  assert.throws(
    () => parseProgressSave(JSON.stringify({
      format: "ffta-progress-v2", slot: 1, checked: tooManyChecked, expanded: [],
    })),
    /maximum key count/i,
  );
  assert.throws(
    () => buildProgressSave(tooManyCheckedMap, {}, {}, 1),
    /maximum key count/i,
  );
  assert.throws(
    () => buildProgressSave(tooManyCheckedMap, {}, {}, 2),
    /maximum key count/i,
  );

  // sanitizeCheckedMap caps safely at MAX_CHECKED_KEYS.
  const capped = sanitizeCheckedMap(tooManyCheckedMap);
  assert.equal(Object.getPrototypeOf(capped), null);
  assert.equal(Object.keys(capped).length, MAX_CHECKED_KEYS);

  // 2,001 expanded keys is rejected in v2 parse and build.
  const tooManyExpanded = [...exactExpanded, `post-${MAX_EXPANDED_KEYS}`];
  const tooManyExpandedMap = Object.fromEntries(tooManyExpanded.map((key) => [key, true]));
  assert.throws(
    () => parseProgressSave(JSON.stringify({
      format: "ffta-progress-v2", slot: 1, checked: [], expanded: tooManyExpanded,
    })),
    /maximum key count/i,
  );
  assert.throws(
    () => buildProgressSave({}, tooManyExpandedMap, {}, 2),
    /maximum key count/i,
  );

  const tooLongKey = "a".repeat(MAX_KEY_LENGTH + 1);
  assert.throws(
    () =>
      parseProgressSave(
        JSON.stringify({
          format: "ffta-progress-v1",
          slot: 1,
          checked: [tooLongKey],
        }),
      ),
    /unsafe or invalid key/i,
  );

  for (const invalidKey of ["", "quest global 1", "<script>", "a/b", "a.b"]) {
    assert.throws(
      () =>
        parseProgressSave(
          JSON.stringify({
            format: "ffta-progress-v1",
            slot: 1,
            checked: [invalidKey],
          }),
        ),
      /unsafe or invalid key/i,
      `Expected key "${invalidKey}" to be rejected`,
    );
  }
});

test("malformed or unsupported saves fail without returning partial progress", () => {
  assert.throws(() => parseProgressSave("{}"), /Invalid save format/);
  assert.throws(() => parseProgressSave("[]"), /Invalid save format/);
  assert.throws(() => parseProgressSave("not-json"));
  assert.throws(
    () =>
      parseProgressSave(
        JSON.stringify({
          format: "ffta-progress-v1",
          slot: 2,
          checked: [],
        }),
      ),
    /Invalid save format/,
  );
  assert.throws(
    () =>
      parseProgressSave(
        JSON.stringify({
          format: "ffta-progress-v3",
          slot: 1,
          checked: [],
          expanded: [],
        }),
      ),
    /Invalid save format/,
  );
  assert.throws(
    () =>
      parseProgressSave(
        JSON.stringify({
          format: "ffta-progress-v2",
          slot: 1,
          checked: [],
          expanded: [true],
        }),
      ),
    /Invalid save format/,
  );
});

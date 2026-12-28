export const MAX_SAVE_BYTES = 1024 * 1024;
export const MAX_CHECKED_KEYS = 2000;
export const MAX_EXPANDED_KEYS = 2000;
export const MAX_KEYS = MAX_CHECKED_KEYS + MAX_EXPANDED_KEYS;
export const MAX_KEY_LENGTH = 160;

export type CheckedMap = Record<string, boolean>;

export type ProgressSaveV1 = {
  format: "ffta-progress-v1";
  slot: 1;
  checked: string[];
};

export type ProgressSaveV2 = {
  format: "ffta-progress-v2";
  slot: 1;
  checked: string[];
  expanded: string[];
};

export type ParsedProgressSave = {
  version: 1 | 2;
  checked: CheckedMap;
  expanded?: Record<string, boolean>;
  panelView?: Record<string, boolean>;
};

export type SyncConflict = {
  local: CheckedMap;
  cloud: CheckedMap;
  merged: CheckedMap;
  onlyLocal: string[];
  onlyCloud: string[];
};

type SyncReconciliationResult =
  | { status: "resolved"; next: CheckedMap; shouldWriteCloud: boolean }
  | { status: "conflict"; conflict: SyncConflict };

const reservedKeys = new Set([
  "__proto__",
  "constructor",
  "prototype",
  "tostring",
  "valueof",
  "hasownproperty",
  "isprototypeof",
  "propertyisenumerable",
  "tolocalestring",
  "__definegetter__",
  "__definesetter__",
  "__lookupgetter__",
  "__lookupsetter__",
]);

const FIRESTORE_RESERVED_KEY = /^__.*__$/;

function createNullMap(): CheckedMap {
  return Object.create(null) as CheckedMap;
}

export function isProgressKey(key: string): boolean {
  return key.length > 0 && !FIRESTORE_RESERVED_KEY.test(key) && !reservedKeys.has(key.toLowerCase());
}

export function isSaveKey(key: unknown): key is string {
  return typeof key === "string" && key.length <= MAX_KEY_LENGTH &&
    /^[a-z0-9:_-]+$/i.test(key) && isProgressKey(key);
}

export function isDataMap(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
}

export function sanitizeCheckedMap(value: unknown): CheckedMap {
  const checked = createNullMap();
  if (isDataMap(value)) {
    let count = 0;
    for (const key of Object.keys(value)) {
      if (value[key] === true && isSaveKey(key)) {
        if (count >= MAX_CHECKED_KEYS) break;
        checked[key] = true;
        count += 1;
      }
    }
  }
  return checked;
}

// Sync snapshots are normalized: absence is the only representation of an unchecked item.
export function isSameChecked(a: CheckedMap, b: CheckedMap): boolean {
  if (a === b) return true;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key));
}

export function describeSyncConflict(
  local: CheckedMap,
  cloud: CheckedMap,
  baseline: CheckedMap | null,
): SyncConflict {
  const safeLocal = sanitizeCheckedMap(local);
  const safeCloud = sanitizeCheckedMap(cloud);
  const safeBaseline = baseline === null ? null : sanitizeCheckedMap(baseline);
  const onlyLocal = Object.keys(safeLocal).filter((key) => !Object.hasOwn(safeCloud, key)).sort();
  const onlyCloud = Object.keys(safeCloud).filter((key) => !Object.hasOwn(safeLocal, key)).sort();
  const merged = createNullMap();
  let mergedCount = 0;
  for (const key of Object.keys(safeLocal)) {
    if (!Object.hasOwn(safeCloud, key) && safeBaseline && Object.hasOwn(safeBaseline, key)) {
      continue;
    }
    if (mergedCount >= MAX_CHECKED_KEYS) break;
    merged[key] = true;
    mergedCount += 1;
  }
  for (const key of onlyCloud) {
    if (safeBaseline && Object.hasOwn(safeBaseline, key)) continue;
    if (mergedCount >= MAX_CHECKED_KEYS) break;
    merged[key] = true;
    mergedCount += 1;
  }
  return { local: safeLocal, cloud: safeCloud, merged, onlyLocal, onlyCloud };
}

export function parseCloudProgressDoc(data: unknown, expectedGuideSlug: string): CheckedMap | null {
  if (data === undefined) return createNullMap();
  if (!isDataMap(data) || !Object.hasOwn(data, "guideSlug") || data.guideSlug !== expectedGuideSlug ||
      !Object.hasOwn(data, "schemaVersion") || data.schemaVersion !== 1 ||
      !Object.hasOwn(data, "checked") || !isDataMap(data.checked)) {
    return null;
  }
  return sanitizeCheckedMap(data.checked);
}

export function resolveSyncBaseline(
  uid: string,
  cloudExists: boolean,
  storedBaseline: unknown,
): CheckedMap | null {
  const storedUid = isDataMap(storedBaseline) &&
    Object.hasOwn(storedBaseline, "uid") &&
    typeof storedBaseline.uid === "string" &&
    storedBaseline.uid.length > 0
    ? storedBaseline.uid
    : null;

  if (!cloudExists) {
    // Only seed a brand-new empty cloud document automatically when this browser's
    // baseline does not belong to a different account.
    return !storedUid || storedUid === uid ? createNullMap() : null;
  }

  if (storedUid === uid && isDataMap(storedBaseline) &&
      Object.hasOwn(storedBaseline, "checked") && isDataMap(storedBaseline.checked)) {
    return sanitizeCheckedMap(storedBaseline.checked);
  }

  return null;
}

export function reconcileSyncState(
  local: CheckedMap,
  cloud: CheckedMap,
  baseline: CheckedMap | null = null,
): SyncReconciliationResult {
  const safeLocal = sanitizeCheckedMap(local);
  const safeCloud = sanitizeCheckedMap(cloud);
  if (isSameChecked(safeLocal, safeCloud)) {
    return { status: "resolved", next: safeLocal, shouldWriteCloud: false };
  }

  const safeBaseline = baseline === null ? null : sanitizeCheckedMap(baseline);
  if (safeBaseline !== null) {
    if (isSameChecked(safeCloud, safeBaseline)) {
      return { status: "resolved", next: safeLocal, shouldWriteCloud: true };
    }
    if (isSameChecked(safeLocal, safeBaseline)) {
      return { status: "resolved", next: safeCloud, shouldWriteCloud: false };
    }
  }

  return { status: "conflict", conflict: describeSyncConflict(safeLocal, safeCloud, safeBaseline) };
}

export function buildProgressSave(
  checked: Record<string, boolean>,
  expanded: Record<string, boolean>,
  panelView: Record<string, boolean>,
  version: 1,
): ProgressSaveV1;
export function buildProgressSave(
  checked: Record<string, boolean>,
  expanded: Record<string, boolean>,
  panelView: Record<string, boolean>,
  version?: 2,
): ProgressSaveV2;
export function buildProgressSave(
  checked: Record<string, boolean>,
  expanded: Record<string, boolean>,
  panelView: Record<string, boolean>,
  version: 1 | 2 = 2,
): ProgressSaveV1 | ProgressSaveV2 {
  const checkedKeys = Object.keys(checked).filter((key) => checked[key] === true && isSaveKey(key));
  if (checkedKeys.length > MAX_CHECKED_KEYS) {
    throw new Error("Save file exceeds maximum key count");
  }
  if (version === 1) {
    return { format: "ffta-progress-v1", slot: 1, checked: checkedKeys };
  }
  const expandedKeys = new Set<string>();
  for (const map of [expanded, panelView]) {
    for (const key of Object.keys(map)) {
      if (map[key] === true && isSaveKey(key)) expandedKeys.add(key);
    }
  }
  if (expandedKeys.size > MAX_EXPANDED_KEYS || checkedKeys.length + expandedKeys.size > MAX_KEYS) {
    throw new Error("Save file exceeds maximum key count");
  }
  return { format: "ffta-progress-v2", slot: 1, checked: checkedKeys, expanded: [...expandedKeys] };
}

export function parseProgressSave(text: string): ParsedProgressSave {
  // A UTF-16 code unit contributes at most three bytes in UTF-8.
  if (text.length > MAX_SAVE_BYTES || (text.length > MAX_SAVE_BYTES / 3 &&
      new TextEncoder().encode(text).byteLength > MAX_SAVE_BYTES)) {
    throw new Error("Save file exceeds maximum allowed size (1 MiB)");
  }
  const save: unknown = JSON.parse(text);
  if (!isDataMap(save) || !Object.hasOwn(save, "slot") || save.slot !== 1 ||
      !Object.hasOwn(save, "format") || !Object.hasOwn(save, "checked") ||
      !Array.isArray(save.checked) ||
      (save.format !== "ffta-progress-v1" && save.format !== "ffta-progress-v2") ||
      (save.format === "ffta-progress-v2" && (!Object.hasOwn(save, "expanded") || !Array.isArray(save.expanded)))) {
    throw new Error("Invalid save format");
  }
  const expandedKeys: unknown[] = save.format === "ffta-progress-v2" && Array.isArray(save.expanded)
    ? save.expanded : [];
  if (save.checked.length > MAX_CHECKED_KEYS ||
      expandedKeys.length > MAX_EXPANDED_KEYS ||
      save.checked.length + expandedKeys.length > MAX_KEYS) {
    throw new Error("Save file exceeds maximum key count");
  }

  const checked = createNullMap();
  for (const key of save.checked) {
    if (!isSaveKey(key)) throw new Error("Invalid save format: unsafe or invalid key");
    checked[key] = true;
  }
  if (save.format === "ffta-progress-v1") return { version: 1, checked };

  const expanded = createNullMap();
  const panelView = createNullMap();
  for (const key of expandedKeys) {
    if (!isSaveKey(key)) throw new Error("Invalid save format: unsafe or invalid key");
    (key.startsWith("panel:") ? panelView : expanded)[key] = true;
  }
  return { version: 2, checked, expanded, panelView };
}

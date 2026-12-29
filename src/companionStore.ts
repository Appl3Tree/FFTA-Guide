export type PlaystyleMode = "story" | "platinum" | "100%";

export const COMPANION_STORAGE_KEY = "ff-guides:companion:ffta";

export type CompanionState = {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string | null;
  nextCutoff: string | null;
  updatedAt: number;
};

export type CompanionPatch = Partial<Omit<CompanionState, "updatedAt">>;

export type CompanionStorageHost = {
  readonly localStorage?: Storage;
  addEventListener?: (type: "storage", listener: (event: StorageEvent) => void) => void;
  removeEventListener?: (type: "storage", listener: (event: StorageEvent) => void) => void;
};

export const DEFAULT_COMPANION: Readonly<CompanionState> = Object.freeze({
  playstyle: "100%",
  focusMode: false,
  currentLabel: null,
  nextCutoff: null,
  updatedAt: 0,
});

function getSafeStorage(host: CompanionStorageHost | undefined): Storage | null {
  if (!host) return null;
  try {
    return host.localStorage ?? null;
  } catch {
    return null;
  }
}

export function parseCompanionState(raw: string | null): Readonly<CompanionState> {
  if (!raw) return DEFAULT_COMPANION;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return DEFAULT_COMPANION;
  }
  if (!parsed || typeof parsed !== "object") return DEFAULT_COMPANION;
  const record = parsed as Record<string, unknown>;
  const playstyle: PlaystyleMode =
    record.playstyle === "story" || record.playstyle === "platinum" ? record.playstyle : "100%";
  const currentLabel =
    typeof record.currentLabel === "string" && record.currentLabel.trim().length > 0
      ? record.currentLabel
      : null;
  const nextCutoff =
    typeof record.nextCutoff === "string" && record.nextCutoff.trim().length > 0
      ? record.nextCutoff
      : null;
  const updatedAt =
    typeof record.updatedAt === "number" && Number.isFinite(record.updatedAt) && record.updatedAt >= 0
      ? record.updatedAt
      : 0;
  return Object.freeze({
    playstyle,
    focusMode: record.focusMode === true,
    currentLabel,
    nextCutoff,
    updatedAt,
  });
}

export type CompanionStore = {
  getSnapshot: () => Readonly<CompanionState>;
  subscribe: (listener: () => void) => () => void;
  update: (patch: CompanionPatch) => void;
};

export function createCompanionStore(host?: CompanionStorageHost): CompanionStore {
  const listeners = new Set<() => void>();
  let savedRaw: string | null = null;
  let snapshot: Readonly<CompanionState> = DEFAULT_COMPANION;

  function refresh() {
    const storage = getSafeStorage(host);
    if (!storage) return;
    try {
      const raw = storage.getItem(COMPANION_STORAGE_KEY);
      if (raw === savedRaw) return;
      savedRaw = raw;
      snapshot = parseCompanionState(raw);
    } catch {
      // Keep in-memory state if browser storage is blocked or unreadable.
    }
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== COMPANION_STORAGE_KEY && event.key !== null) return;
    const before = snapshot;
    refresh();
    if (before !== snapshot) {
      for (const listener of listeners) listener();
    }
  }

  refresh();

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      if (listeners.size === 0) {
        refresh();
        try {
          host?.addEventListener?.("storage", onStorage);
        } catch {
          // Ignore environments where storage event registration is restricted.
        }
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          try {
            host?.removeEventListener?.("storage", onStorage);
          } catch {
            // Ignore cleanup errors.
          }
        }
      };
    },
    update(patch: CompanionPatch) {
      const before = snapshot;
      refresh();
      const changed =
        (patch.playstyle !== undefined && patch.playstyle !== snapshot.playstyle) ||
        (patch.focusMode !== undefined && patch.focusMode !== snapshot.focusMode) ||
        (patch.currentLabel !== undefined && patch.currentLabel !== snapshot.currentLabel) ||
        (patch.nextCutoff !== undefined && patch.nextCutoff !== snapshot.nextCutoff);

      if (changed) {
        snapshot = Object.freeze({
          playstyle: patch.playstyle ?? snapshot.playstyle,
          focusMode: patch.focusMode ?? snapshot.focusMode,
          currentLabel: patch.currentLabel !== undefined ? patch.currentLabel : snapshot.currentLabel,
          nextCutoff: patch.nextCutoff !== undefined ? patch.nextCutoff : snapshot.nextCutoff,
          updatedAt: Date.now(),
        });
        const storage = getSafeStorage(host);
        if (storage) {
          try {
            const raw = JSON.stringify(snapshot);
            storage.setItem(COMPANION_STORAGE_KEY, raw);
            savedRaw = raw;
          } catch {
            // Keep controls responsive in-memory even if storage writes fail.
          }
        }
      }

      if (before !== snapshot) {
        for (const listener of listeners) listener();
      }
    },
  };
}

export const companionStore: CompanionStore = createCompanionStore(
  typeof window !== "undefined" ? window : undefined,
);

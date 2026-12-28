import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
  type User,
} from "firebase/auth";
import { getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, firebaseEnabled, googleProvider, GUIDE_SLUG, guideDocRef } from "./firebase";
import {
  MAX_CHECKED_KEYS,
  describeSyncConflict,
  isSameChecked,
  isSaveKey,
  parseCloudProgressDoc,
  reconcileSyncState,
  resolveSyncBaseline,
  sanitizeCheckedMap,
  type CheckedMap,
  type SyncConflict,
} from "./progressSave";

export { reconcileSyncState, type CheckedMap, type SyncConflict };

const STORAGE_KEY_CHECKED = "fftaProgress.checked";
const STORAGE_KEY_SYNC_BASELINE = "fftaProgress.syncBaseline";
const SAVE_DEBOUNCE_MS = 1000;
const SIGN_OUT_FLUSH_MS = 1500;

type CloudConflict = { generation: number; cloud: CheckedMap; baseline: CheckedMap | null };
type CloudWrite = { checked: CheckedMap; done?: Promise<void> };

export type AuthStatus = "disabled" | "loading" | "signed-out" | "signed-in";
export type SyncStatus = "local" | "loading-cloud" | "syncing" | "saved" | "issue" | "conflict";
export type SyncConflictChoice = "local" | "cloud" | "merge";

type ProgressContextValue = {
  checked: CheckedMap;
  setCheck: (key: string, next?: boolean) => void;
  replaceChecked: (next: CheckedMap) => void;
  user: User | null;
  authStatus: AuthStatus;
  syncStatus: SyncStatus;
  authError: string | null;
  authNotice: string | null;
  syncError: string | null;
  syncConflict: SyncConflict | null;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  createAccountWithEmail: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resolveSyncConflict: (choice: SyncConflictChoice) => Promise<void>;
  retrySync: () => Promise<void>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function readStored(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep progress available for this session if browser storage is unavailable.
  }
}

function removeStored(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Keep progress available for this session if browser storage is unavailable.
  }
}

function toUserMessage(error: unknown): string {
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  switch (code) {
    case "auth/email-already-in-use":
      return "That email already has an account.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email or password was not accepted.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was closed before it finished.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    default:
      return "The account request failed. Please try again.";
  }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [checked, setChecked] = useState(() => sanitizeCheckedMap(readStored(STORAGE_KEY_CHECKED)));
  const [user, setUser] = useState<User | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>(firebaseEnabled ? "loading" : "disabled");
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [cloudConflict, setCloudConflict] = useState<CloudConflict | null>(null);

  const latestCheckedRef = useRef(checked);
  const activeUidRef = useRef<string | null>(null);
  const authGenRef = useRef(0);
  const writeSeqRef = useRef(0);
  const saveTimerRef = useRef<number | null>(null);
  // Null means we have not accepted a compatible cloud snapshot for this generation.
  const lastSyncedSnapshotRef = useRef<CheckedMap | null>(null);
  const inFlightWriteRef = useRef<CloudWrite | null>(null);

  const cancelSave = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  }, []);

  const invalidateCloud = useCallback(() => {
    authGenRef.current += 1;
    cancelSave();
    lastSyncedSnapshotRef.current = null;
    inFlightWriteRef.current = null;
  }, [cancelSave]);

  const applyLocal = useCallback((next: CheckedMap) => {
    if (isSameChecked(latestCheckedRef.current, next)) return;
    latestCheckedRef.current = next;
    persist(STORAGE_KEY_CHECKED, next);
    setChecked(next);
  }, []);

  const writeCloud = useCallback((): Promise<void> | undefined => {
    cancelSave();
    const uid = activeUidRef.current;
    const synced = lastSyncedSnapshotRef.current;
    if (!uid || !synced || auth?.currentUser?.uid !== uid) return;

    const next = latestCheckedRef.current;
    const inFlight = inFlightWriteRef.current;
    if (inFlight && isSameChecked(inFlight.checked, next)) return inFlight.done;
    if (!inFlight && isSameChecked(synced, next)) return;

    const generation = authGenRef.current;
    const seq = ++writeSeqRef.current;
    const write: CloudWrite = { checked: next };
    inFlightWriteRef.current = write;
    setSyncError(null);
    setSyncStatus("syncing");

    write.done = (async () => {
      try {
        await setDoc(guideDocRef(uid), {
          checked: next,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 1,
          updatedAt: serverTimestamp(),
        });
        if (generation !== authGenRef.current || seq !== writeSeqRef.current ||
            auth?.currentUser?.uid !== uid) return;
        inFlightWriteRef.current = null;
        lastSyncedSnapshotRef.current = next;
        persist(STORAGE_KEY_SYNC_BASELINE, { uid, checked: next });
        if (isSameChecked(latestCheckedRef.current, next)) setSyncStatus("saved");
      } catch {
        if (generation !== authGenRef.current || seq !== writeSeqRef.current ||
            auth?.currentUser?.uid !== uid) return;
        cancelSave();
        lastSyncedSnapshotRef.current = null;
        inFlightWriteRef.current = null;
        setSyncError("Could not save progress to the cloud. Check your connection and retry.");
        setSyncStatus("issue");
      }
    })();
    return write.done;
  }, [cancelSave]);

  const scheduleCloudWrite = useCallback(() => {
    cancelSave();
    // Also compare with a pending write: an undo must still be sent if that write
    // changes the cloud away from the state the player just restored.
    const pending = inFlightWriteRef.current;
    const expected = pending?.checked ?? lastSyncedSnapshotRef.current;
    if (!expected) return;
    if (isSameChecked(latestCheckedRef.current, expected)) {
      if (!pending) setSyncStatus("saved");
      return;
    }
    setSyncStatus("syncing");
    saveTimerRef.current = window.setTimeout(writeCloud, SAVE_DEBOUNCE_MS);
  }, [cancelSave, writeCloud]);

  const acceptCloud = useCallback((uid: string, cloud: CheckedMap, next: CheckedMap) => {
    lastSyncedSnapshotRef.current = cloud;
    setCloudConflict(null);
    applyLocal(next);
    if (isSameChecked(cloud, next)) {
      persist(STORAGE_KEY_SYNC_BASELINE, { uid, checked: cloud });
      setSyncStatus("saved");
    } else {
      scheduleCloudWrite();
    }
  }, [applyLocal, scheduleCloudWrite]);

  const loadCloudProgress = useCallback(async (uid: string) => {
    invalidateCloud();
    const generation = authGenRef.current;
    setCloudConflict(null);
    setSyncError(null);
    setSyncStatus("loading-cloud");

    try {
      const snapshot = await getDoc(guideDocRef(uid));
      if (generation !== authGenRef.current || auth?.currentUser?.uid !== uid) return;

      const cloud = parseCloudProgressDoc(snapshot.data(), GUIDE_SLUG);
      if (cloud === null) {
        setSyncError("Your cloud progress uses a save format this guide can't read. Cloud sync is paused and your saves haven't been changed.");
        setSyncStatus("issue");
        return;
      }
      if (snapshot.metadata.fromCache) {
        setSyncError("Could not reach the cloud. Check your connection and retry.");
        setSyncStatus("issue");
        return;
      }

      const stored = readStored(STORAGE_KEY_SYNC_BASELINE);
      const baseline = resolveSyncBaseline(uid, snapshot.exists(), stored);

      const result = reconcileSyncState(latestCheckedRef.current, cloud, baseline);
      if (result.status === "conflict") {
        setCloudConflict({ generation, cloud, baseline });
        setSyncStatus("conflict");
      } else {
        acceptCloud(uid, cloud, result.next);
      }
    } catch {
      if (generation !== authGenRef.current || auth?.currentUser?.uid !== uid) return;
      setSyncError("Could not load cloud progress. Check your connection and retry.");
      setSyncStatus("issue");
    }
  }, [acceptCloud, invalidateCloud]);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      activeUidRef.current = nextUser?.uid ?? null;
      setUser(nextUser);
      setAuthError(null);
      setAuthNotice(null);
      setAuthStatus(nextUser ? "signed-in" : "signed-out");
      if (nextUser) {
        void loadCloudProgress(nextUser.uid);
      } else {
        invalidateCloud();
        setCloudConflict(null);
        setSyncError(null);
        setSyncStatus("local");
      }
    });
    return () => {
      unsubscribe();
      invalidateCloud();
      activeUidRef.current = null;
    };
  }, [invalidateCloud, loadCloudProgress]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") void writeCloud();
    };
    window.addEventListener("pagehide", writeCloud);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", writeCloud);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [writeCloud]);

  const setCheck = useCallback((key: string, next?: boolean) => {
    if (!isSaveKey(key)) return;
    const previous = latestCheckedRef.current;
    const current = Object.hasOwn(previous, key);
    const value = next ?? !current;
    if (value === current) return;
    if (value && Object.keys(previous).length >= MAX_CHECKED_KEYS) return;
    const updated = Object.assign(Object.create(null) as CheckedMap, previous);
    if (value) updated[key] = true;
    else delete updated[key];
    applyLocal(updated);
    scheduleCloudWrite();
  }, [applyLocal, scheduleCloudWrite]);

  const replaceChecked = useCallback((next: CheckedMap) => {
    if (!activeUidRef.current) {
      // Signed-out clears or imports must not silently overwrite cloud progress on next sign-in.
      removeStored(STORAGE_KEY_SYNC_BASELINE);
    }
    applyLocal(sanitizeCheckedMap(next));
    scheduleCloudWrite();
  }, [applyLocal, scheduleCloudWrite]);

  const authenticate = useCallback(async (action: (client: Auth) => Promise<unknown>, notice?: string) => {
    setAuthNotice(null);
    setAuthError(null);
    if (!auth) {
      setAuthError("Cloud sync is unavailable.");
      return;
    }
    const generation = authGenRef.current;
    try {
      await action(auth);
      if (notice && generation === authGenRef.current) setAuthNotice(notice);
    } catch (error) {
      if (generation === authGenRef.current) setAuthError(toUserMessage(error));
      throw error;
    }
  }, []);

  const signInWithEmail = useCallback((email: string, password: string) =>
    authenticate((client) => signInWithEmailAndPassword(client, email, password)), [authenticate]);
  const createAccountWithEmail = useCallback((email: string, password: string) =>
    authenticate((client) => createUserWithEmailAndPassword(client, email, password)), [authenticate]);
  const resetPassword = useCallback((email: string) => authenticate(
    (client) => sendPasswordResetEmail(client, email),
    "If an account exists for that address, you’ll receive a password reset email.",
  ), [authenticate]);
  const signInWithGoogle = useCallback(async () => {
    const provider = googleProvider;
    if (provider) await authenticate((client) => signInWithPopup(client, provider));
  }, [authenticate]);

  const signOut = useCallback(async () => {
    const uid = activeUidRef.current;
    if (!uid) return;
    const generation = authGenRef.current;
    // Firestore can wait indefinitely for an offline write to be acknowledged.
    // Share one bounded deadline across any follow-up edits made while flushing.
    const deadlineAt = Date.now() + SIGN_OUT_FLUSH_MS;
    while (auth?.currentUser?.uid === uid && authGenRef.current === generation) {
      const pending = writeCloud();
      if (!pending) break;
      const remainingMs = deadlineAt - Date.now();
      if (remainingMs <= 0) break;
      let timedOut = false;
      let timer: number | undefined;
      const timeout = new Promise<void>((resolve) => {
        timer = window.setTimeout(() => {
          timedOut = true;
          resolve();
        }, remainingMs);
      });
      await Promise.race([pending, timeout]);
      window.clearTimeout(timer);
      if (timedOut) break;
    }
    if (auth?.currentUser?.uid !== uid || authGenRef.current !== generation) return;
    await authenticate(firebaseSignOut);
  }, [authenticate, writeCloud]);

  const retrySync = useCallback(async () => {
    const uid = activeUidRef.current;
    if (uid && auth?.currentUser?.uid === uid) await loadCloudProgress(uid);
  }, [loadCloudProgress]);

  const syncConflict = useMemo(() => cloudConflict &&
    describeSyncConflict(checked, cloudConflict.cloud, cloudConflict.baseline), [checked, cloudConflict]);

  const resolveSyncConflict = useCallback(async (choice: SyncConflictChoice) => {
    const uid = activeUidRef.current;
    if (!uid || auth?.currentUser?.uid !== uid || !cloudConflict ||
        cloudConflict.generation !== authGenRef.current || lastSyncedSnapshotRef.current) return;
    const { cloud, baseline } = cloudConflict;
    const local = latestCheckedRef.current;
    const next = choice === "cloud" ? cloud : choice === "local" ? local :
      describeSyncConflict(local, cloud, baseline).merged;
    acceptCloud(uid, cloud, next);
  }, [acceptCloud, cloudConflict]);

  const value = useMemo<ProgressContextValue>(() => ({
    checked, setCheck, replaceChecked, user, authStatus, syncStatus, authError, authNotice,
    syncError, syncConflict, signInWithEmail, createAccountWithEmail, resetPassword,
    signInWithGoogle, signOut, resolveSyncConflict, retrySync,
  }), [
    checked, setCheck, replaceChecked, user, authStatus, syncStatus, authError, authNotice,
    syncError, syncConflict, signInWithEmail, createAccountWithEmail, resetPassword,
    signInWithGoogle, signOut, resolveSyncConflict, retrySync,
  ]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used within ProgressProvider");
  return context;
}

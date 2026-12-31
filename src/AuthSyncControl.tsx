import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";
import { Cloud, HelpCircle, LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import { AccessibleDialog } from "./components/AccessibleDialog";
import { firebaseEnabled } from "./firebase";
import { useProgress, type SyncConflict, type SyncConflictChoice } from "./progress";

export type ProgressKeyLabel = {
  category: string;
  item: string;
  subItem?: string;
};

export type ProgressKeyFormatter = (key: string) => ProgressKeyLabel;

type AuthSyncControlProps = {
  formatProgressKey: ProgressKeyFormatter;
};

const statusLabels = {
  local: "Saved on this device",
  "loading-cloud": "Loading cloud progress",
  syncing: "Syncing to cloud",
  saved: "Cloud progress saved",
  issue: "Cloud sync issue",
  conflict: "Choose progress source",
} as const;

const focusOutline =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold";
const headerButton = "rail-control cursor-pointer";
const inputClass = "codex-input mt-1 w-full px-3 py-2";
const secondaryButton = "clan-btn-secondary";

function DifferenceList({
  title,
  keys,
  formatProgressKey,
}: {
  title: string;
  keys: readonly string[];
  formatProgressKey: ProgressKeyFormatter;
}) {
  return (
    <div>
      <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-ink-soft">{title}</h3>
      {keys.length === 0 ? (
        <p className="mt-1 text-sm text-ink-soft">None.</p>
      ) : (
        <ul
          tabIndex={0}
          role="region"
          aria-label={title}
          className={`mt-1 max-h-40 space-y-1 overflow-auto rounded-[4px] pr-1 text-sm ${focusOutline}`}
        >
          {keys.map((key) => {
            const { category, item, subItem } = formatProgressKey(key);
            return (
              <li key={key} className="rounded-[3px] border border-brass-rule bg-folio-alt px-2.5 py-1 text-ink">
                {category}: {item}{subItem && ` — ${subItem}`}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function SyncConflictDialog({
  conflict,
  formatProgressKey,
  onClose,
  onChoose,
}: {
  conflict: SyncConflict;
  formatProgressKey: ProgressKeyFormatter;
  onClose: () => void;
  onChoose: (choice: SyncConflictChoice) => void;
}) {
  const [showDifferences, setShowDifferences] = useState(false);
  const titleId = useId();
  const differencesId = useId();
  const choices = [
    { id: "local", label: "Use This Device", checked: conflict.local },
    { id: "cloud", label: "Use Cloud Account", checked: conflict.cloud },
    { id: "merge", label: "Merge Both", checked: conflict.merged },
  ] as const;

  return (
    <AccessibleDialog
      open
      onClose={onClose}
      title="Choose progress source"
      titleId={titleId}
      description="This browser and your account have different progress. Syncing is paused until you choose."
      closeLabel="Close progress comparison"
      headerRight={<Cloud className="size-5 text-[#fde68a]" aria-hidden="true" />}
    >
      <div className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-3">
          {choices.map(({ id, label, checked }) => (
            <button
              key={id}
              type="button"
              data-tone={id === "merge" ? "blue" : undefined}
              onClick={() => onChoose(id)}
              className={`min-h-11 cursor-pointer rounded-[4px] border px-3 py-3 text-left text-sm transition-colors ${focusOutline} ${id === "merge"
                ? "border-cobalt bg-[#e8f0fe] text-[#153482] hover:bg-[#dce8fd] dark:border-gold dark:bg-[#13264d] dark:text-[#fde68a] dark:hover:bg-[#193263]"
                : "border-brass bg-folio text-ink hover:bg-folio-alt"}`}
            >
              <span className="block font-display text-sm font-bold">{label}</span>
              <span className="font-mono text-xs">{Object.keys(checked).length} checked</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={showDifferences}
          aria-controls={differencesId}
          onClick={() => setShowDifferences((visible) => !visible)}
          className={`inline-flex min-h-10 cursor-pointer items-center rounded-[4px] px-2.5 py-1.5 text-sm font-semibold text-cobalt hover:bg-folio-alt hover:underline dark:text-gold ${focusOutline}`}
        >
          {showDifferences ? "Hide differences" : "Show differences"}
        </button>
        <div id={differencesId} hidden={!showDifferences} className="border-t border-brass-rule pt-4">
          {showDifferences && (
            <div className="grid gap-4 sm:grid-cols-2">
              <DifferenceList title="Only in this browser" keys={conflict.onlyLocal} formatProgressKey={formatProgressKey} />
              <DifferenceList title="Only in the cloud" keys={conflict.onlyCloud} formatProgressKey={formatProgressKey} />
            </div>
          )}
        </div>
      </div>
    </AccessibleDialog>
  );
}

export function AuthSyncControl({ formatProgressKey }: AuthSyncControlProps) {
  const {
    user, authStatus, syncStatus, authError, authNotice, syncError, syncConflict,
    signInWithEmail, createAccountWithEmail, resetPassword, signInWithGoogle,
    signOut, resolveSyncConflict, retrySync,
  } = useProgress();
  const [open, setOpen] = useState(false);
  const [conflictDismissed, setConflictDismissed] = useState(false);
  const [tooltipHovered, setTooltipHovered] = useState(false);
  const [tooltipFocused, setTooltipFocused] = useState(false);
  const [tooltipPinned, setTooltipPinned] = useState(false);
  const [tooltipDismissed, setTooltipDismissed] = useState(false);
  const [createMode, setCreateMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const titleId = useId();
  const tooltipId = useId();
  const passwordId = useId();
  const passwordHintId = useId();
  const primaryControlRef = useRef<HTMLButtonElement>(null);
  const tooltipContainerRef = useRef<HTMLDivElement>(null);
  const wasTooltipOpenOnPointerDownRef = useRef(false);
  const suppressNextFocusTooltipRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);

  const tooltipOpen = (tooltipPinned || tooltipHovered || tooltipFocused) && !tooltipDismissed;
  const conflictDialogOpen = Boolean(syncConflict && !conflictDismissed && !open);
  const showStatusBadge = signingOut || authStatus === "loading" || Boolean(user) || syncStatus !== "local";
  const showRetryButton = syncStatus === "issue" && Boolean(user);
  const showCompareButton = Boolean(syncConflict && conflictDismissed);
  const showStatusRow = showStatusBadge || showRetryButton || showCompareButton;

  const focusPrimaryFallback = useCallback(() => {
    const target = primaryControlRef.current;
    if (!target || !target.isConnected) return;
    suppressNextFocusTooltipRef.current = true;
    target.focus({ preventScroll: true });
  }, []);

  const markTransientFocus = () => {
    shouldRestoreFocusRef.current = true;
  };

  const clearTransientFocusOnBlur = (event: FocusEvent<HTMLButtonElement>) => {
    if (event.relatedTarget !== null) {
      shouldRestoreFocusRef.current = false;
    }
  };

  useEffect(() => {
    if (syncStatus !== "conflict") setConflictDismissed(false);
  }, [syncStatus]);

  useLayoutEffect(() => {
    if (open || conflictDialogOpen) {
      shouldRestoreFocusRef.current = true;
      return;
    }
    if (!shouldRestoreFocusRef.current) return;
    if (!document.activeElement || document.activeElement === document.body) {
      shouldRestoreFocusRef.current = false;
      focusPrimaryFallback();
    } else if (document.activeElement !== primaryControlRef.current) {
      shouldRestoreFocusRef.current = false;
    }
  }, [user, showRetryButton, showCompareButton, open, conflictDialogOpen, focusPrimaryFallback]);

  useEffect(() => {
    if (!tooltipOpen) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTooltipPinned(false);
        setTooltipDismissed(true);
      }
    };
    const dismissOnOutsidePointer = (event: PointerEvent) => {
      if (
        tooltipContainerRef.current &&
        event.target instanceof Node &&
        !tooltipContainerRef.current.contains(event.target)
      ) {
        setTooltipPinned(false);
        setTooltipHovered(false);
        setTooltipFocused(false);
        setTooltipDismissed(false);
      }
    };
    document.addEventListener("keydown", dismissOnEscape);
    document.addEventListener("pointerdown", dismissOnOutsidePointer);
    return () => {
      document.removeEventListener("keydown", dismissOnEscape);
      document.removeEventListener("pointerdown", dismissOnOutsidePointer);
    };
  }, [tooltipOpen]);

  const closeSignIn = () => {
    setOpen(false);
    setPassword("");
  };

  const runAuthAction = async (action: () => Promise<void>, closeOnSuccess: boolean) => {
    setBusy(true);
    try {
      await action();
      if (closeOnSuccess) closeSignIn();
    } catch {
      // The account error is shown in the dialog.
    } finally {
      setBusy(false);
    }
  };

  const submitEmail = (event: FormEvent) => {
    event.preventDefault();
    if (busy || !firebaseEnabled || !email.trim() || password.length < 6) return;
    const submit = createMode ? createAccountWithEmail : signInWithEmail;
    void runAuthAction(() => submit(email.trim(), password), true);
  };

  const handleSignOut = async () => {
    markTransientFocus();
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      // The account error is shown next to the cloud status.
    } finally {
      setSigningOut(false);
    }
  };

  const handleRetrySync = async () => {
    markTransientFocus();
    await retrySync();
  };

  const statusText = signingOut ? "Signing out…" : authStatus === "loading" ? "Checking your account…" : statusLabels[syncStatus];
  const tooltip = user
    ? "Your progress is kept in this browser and can sync across devices when you’re signed in."
    : firebaseEnabled
      ? "Progress is kept in this browser. Sign in to sync it across devices."
      : "Progress is kept in this browser. Save a copy to move it to another device.";

  return (
    <>
      <div className="relative flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end">
        <div className="flex min-w-0 items-center gap-2">
          <div
            ref={tooltipContainerRef}
            className="relative min-w-0"
            onMouseEnter={() => {
              if (!tooltipFocused && !tooltipPinned) setTooltipDismissed(false);
              setTooltipHovered(true);
            }}
            onMouseLeave={() => setTooltipHovered(false)}
          >
            <button
              ref={primaryControlRef}
              type="button"
              aria-describedby={tooltipId}
              aria-expanded={tooltipOpen}
              className={`inline-flex max-w-full items-center gap-2 px-3 py-1.5 ${headerButton}`}
              onPointerDown={() => {
                wasTooltipOpenOnPointerDownRef.current = tooltipOpen;
              }}
              onClick={(event) => {
                const currentlyOpen = event.detail === 0 ? tooltipOpen : wasTooltipOpenOnPointerDownRef.current;
                if (currentlyOpen) {
                  setTooltipPinned(false);
                  setTooltipDismissed(true);
                } else {
                  setTooltipDismissed(false);
                  setTooltipPinned(true);
                }
              }}
              onFocus={() => {
                if (suppressNextFocusTooltipRef.current) {
                  suppressNextFocusTooltipRef.current = false;
                  return;
                }
                if (!tooltipHovered) setTooltipDismissed(false);
                setTooltipFocused(true);
              }}
              onBlur={() => {
                setTooltipFocused(false);
                setTooltipPinned(false);
              }}
            >
              {user ? <ShieldCheck className="size-4 shrink-0" aria-hidden="true" /> :
                <HelpCircle className="size-4 shrink-0" aria-hidden="true" />}
              <span className="truncate">{user ? user.email ?? "Signed in" : "Saved on this device"}</span>
            </button>
            <div className="absolute left-0 top-full z-20 pt-2 sm:right-0 sm:left-auto" hidden={!tooltipOpen}>
              <div
                id={tooltipId}
                role="tooltip"
                className="w-64 max-w-[75vw] rounded-[4px] border border-[#c59546] bg-[#0b152c] px-3 py-2 text-left text-xs leading-relaxed text-[#f2ece1] shadow-lg"
              >
                {tooltip}
              </div>
            </div>
          </div>
          {user ? (
            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              disabled={signingOut}
              onFocus={markTransientFocus}
              onBlur={clearTransientFocusOnBlur}
              onClick={() => void handleSignOut()}
              className={`grid size-11 shrink-0 place-items-center p-0 disabled:opacity-60 ${headerButton}`}
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={authStatus === "loading"}
              onFocus={markTransientFocus}
              onBlur={clearTransientFocusOnBlur}
              onClick={() => {
                markTransientFocus();
                setTooltipPinned(false);
                setTooltipDismissed(true);
                setOpen(true);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 disabled:opacity-60 ${headerButton}`}
            >
              <UserRound className="size-4" aria-hidden="true" />
              Sign in
            </button>
          )}
        </div>

        <div className={showStatusRow ? "flex flex-wrap items-center justify-end gap-2 text-xs" : "sr-only"}>
          <span
            role="status"
            className={showStatusBadge
              ? "rounded-[3px] border border-[#fbbf24]/50 bg-[#081124]/85 px-2.5 py-1 font-mono text-xs font-medium text-[#fde68a]"
              : "sr-only"}
          >
            {statusText}
          </span>
          {showRetryButton && (
            <button
              type="button"
              disabled={signingOut}
              onFocus={markTransientFocus}
              onBlur={clearTransientFocusOnBlur}
              onClick={() => void handleRetrySync()}
              className={`inline-flex items-center px-3 py-1.5 disabled:opacity-60 ${headerButton}`}
            >
              Retry sync
            </button>
          )}
          {showCompareButton && (
            <button
              type="button"
              onFocus={markTransientFocus}
              onBlur={clearTransientFocusOnBlur}
              onClick={() => {
                markTransientFocus();
                setConflictDismissed(false);
              }}
              className={`inline-flex items-center px-3 py-1.5 ${headerButton}`}
            >
              Compare progress
            </button>
          )}
        </div>
        {syncStatus === "issue" && syncError && (
          <p role="status" className="max-w-xs rounded-[4px] border border-[#fbbf24]/60 bg-[#0b152c] px-3 py-2 text-xs leading-snug text-[#fef3c7]">
            {syncError}
          </p>
        )}
        {user && authError && (
          <p role="alert" className="max-w-xs rounded-[4px] border border-[#f87171]/70 bg-[#33121b] px-3 py-2 text-xs text-[#fecdd3]">
            {authError}
          </p>
        )}
      </div>

      <AccessibleDialog
        open={open}
        onClose={closeSignIn}
        title={createMode ? "Create account" : "Sign in"}
        titleId={titleId}
        description="Sign in to sync your progress across devices."
        maxWidthClass="max-w-sm"
        closeLabel="Close sign-in dialog"
      >
        <form onSubmit={submitEmail} className="space-y-3 text-base">
          {!firebaseEnabled && (
            <p data-tone="gold" className="law-badge w-full py-2 text-sm font-serif">
              Cloud sync is unavailable. Progress is still saved in this browser.
            </p>
          )}
          {authNotice && (
            <p role="status" data-tone="emerald" className="law-badge w-full py-2 text-sm font-serif">{authNotice}</p>
          )}
          {authError && (
            <p role="alert" data-tone="red" className="law-badge w-full py-2 text-sm font-serif">{authError}</p>
          )}
          <label className="block font-semibold text-ink">
            Email
            <input data-autofocus type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className={inputClass} />
          </label>
          <div>
            <label htmlFor={passwordId} className="block font-semibold text-ink">Password</label>
            <input
              id={passwordId}
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={createMode ? "new-password" : "current-password"}
              aria-describedby={passwordHintId}
              className={inputClass}
            />
            <span id={passwordHintId} className="mt-1 block text-xs text-ink-soft">Minimum 6 characters.</span>
          </div>
          <button
            type="submit"
            data-tone="blue"
            disabled={busy || !firebaseEnabled || !email.trim() || password.length < 6}
            className="clan-btn w-full"
          >
            <Mail className="size-4" aria-hidden="true" />
            {busy ? "Please wait…" : createMode ? "Create account" : "Sign in with email"}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button
              type="button"
              onClick={() => setCreateMode(!createMode)}
              className={`inline-flex min-h-10 cursor-pointer items-center rounded-[4px] px-2.5 py-1.5 font-semibold text-cobalt hover:bg-folio-alt hover:underline dark:text-gold ${focusOutline}`}
            >
              {createMode ? "Use existing account" : "Create account"}
            </button>
            <button
              type="button"
              onClick={() => void runAuthAction(() => resetPassword(email.trim()), false)}
              disabled={!email.trim() || busy || !firebaseEnabled}
              className={`inline-flex min-h-10 cursor-pointer items-center rounded-[4px] px-2.5 py-1.5 font-semibold text-ink-soft hover:bg-folio-alt hover:text-ink hover:underline disabled:cursor-not-allowed disabled:opacity-50 ${focusOutline}`}
            >
              Reset password
            </button>
          </div>
        </form>
        <div className="mt-4 space-y-2 border-t border-brass-rule pt-4 text-sm">
          <button type="button" onClick={() => void runAuthAction(signInWithGoogle, true)} disabled={busy || !firebaseEnabled} className={`w-full ${secondaryButton}`}>
            Continue with Google
          </button>
          <button type="button" onClick={closeSignIn} className={`w-full ${secondaryButton}`}>Cancel</button>
        </div>
      </AccessibleDialog>

      {conflictDialogOpen && syncConflict && (
        <SyncConflictDialog
          conflict={syncConflict}
          formatProgressKey={formatProgressKey}
          onClose={() => setConflictDismissed(true)}
          onChoose={(choice) => void resolveSyncConflict(choice)}
        />
      )}
    </>
  );
}

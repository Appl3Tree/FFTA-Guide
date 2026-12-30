import { useId, useLayoutEffect, useRef, type JSX, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export type AccessibleDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId?: string;
  description?: string;
  maxWidthClass?: string;
  children: ReactNode;
  closeLabel?: string;
  showCloseButton?: boolean;
  headerRight?: ReactNode;
  restoreFocusOnClose?: boolean;
};

const tabStopSelector = [
  "a[href]", "area[href]", "button", "input:not([type=hidden])", "select",
  "textarea", "iframe", "summary", "[contenteditable]", "[tabindex]",
].join(", ");

let scrollLocks = 0;
let bodyWasLocked = false;
let rootInertLocks = 0;
let rootWasInert = false;
let rootPrevAriaHidden: string | null = null;
const dialogStack: HTMLDivElement[] = [];

export function AccessibleDialog({
  open,
  onClose,
  title,
  titleId,
  description,
  maxWidthClass = "max-w-lg",
  children,
  closeLabel = "Close dialog",
  showCloseButton = true,
  headerRight,
  restoreFocusOnClose = true,
}: AccessibleDialogProps): JSX.Element | null {
  const generatedTitleId = useId();
  const descriptionId = useId();
  const headingId = titleId ?? generatedTitleId;
  const dialogRef = useRef<HTMLDivElement>(null);
  const pointerDownOnBackdropRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const restoreFocusOnCloseRef = useRef(restoreFocusOnClose);
  restoreFocusOnCloseRef.current = restoreFocusOnClose;

  // Body-portaled role="dialog" overlay instead of <dialog>.showModal() so browser password-manager
  // popups (e.g. iCloud Passwords) injected onto <body>/<html> are never marked inert.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const previousFocus = document.activeElement;
    pointerDownOnBackdropRef.current = false;
    dialogStack.push(dialog);

    const appRoot = document.getElementById("root") as (HTMLElement & { inert?: boolean }) | null;
    if (rootInertLocks++ === 0 && appRoot) {
      rootWasInert = appRoot.inert ?? false;
      rootPrevAriaHidden = appRoot.getAttribute("aria-hidden");
      appRoot.inert = true;
      appRoot.setAttribute("aria-hidden", "true");
    }

    if (scrollLocks++ === 0) {
      bodyWasLocked = document.body.classList.contains("overflow-hidden");
      document.body.classList.add("overflow-hidden");
    }

    const preferredTarget =
      dialog.querySelector<HTMLElement>("[data-autofocus]") ??
      dialog.querySelector<HTMLElement>(tabStopSelector) ??
      dialog;
    preferredTarget.focus({ preventScroll: true });

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== dialog) return;
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", handleGlobalKeyDown);

    return () => {
      document.removeEventListener("keydown", handleGlobalKeyDown);
      const idx = dialogStack.lastIndexOf(dialog);
      if (idx !== -1) dialogStack.splice(idx, 1);

      if (--rootInertLocks === 0 && appRoot) {
        appRoot.inert = rootWasInert;
        if (rootPrevAriaHidden === null) appRoot.removeAttribute("aria-hidden");
        else appRoot.setAttribute("aria-hidden", rootPrevAriaHidden);
      }

      if (--scrollLocks === 0 && !bodyWasLocked) {
        document.body.classList.remove("overflow-hidden");
      }

      if (
        restoreFocusOnCloseRef.current &&
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="codex-dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onPointerDown={(event) => {
        pointerDownOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onPointerUp={(event) => {
        if (event.target !== event.currentTarget) {
          pointerDownOnBackdropRef.current = false;
        }
      }}
      onPointerCancel={() => {
        pointerDownOnBackdropRef.current = false;
      }}
      onClick={(event) => {
        const shouldClose = pointerDownOnBackdropRef.current && event.target === event.currentTarget;
        pointerDownOnBackdropRef.current = false;
        if (shouldClose) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby={headingId}
        aria-describedby={description ? descriptionId : undefined}
        onKeyDown={(event) => {
          if (event.key !== "Tab" || event.defaultPrevented) return;
          const dialog = event.currentTarget;
          if (!(event.target instanceof Node) || !dialog.contains(event.target)) return;

          const stops = Array.from(dialog.querySelectorAll<HTMLElement>(tabStopSelector))
            .filter((node) => {
              if (
                node.tabIndex < 0 ||
                node.matches(":disabled") ||
                node.closest('[inert], [aria-hidden="true"]')
              ) {
                return false;
              }
              return typeof node.checkVisibility === "function"
                ? node.checkVisibility({ visibilityProperty: true })
                : node.getClientRects().length > 0 &&
                  window.getComputedStyle(node).visibility === "visible";
            });
          if (stops.some((node) => node.tabIndex > 0)) {
            stops.sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
          }

          const active = document.activeElement;
          if (!stops.some((node) => node === active) ||
              active === (event.shiftKey ? stops[0] : stops.at(-1))) {
            event.preventDefault();
            (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
          }
        }}
        className={`codex-dialog relative w-full overflow-hidden ${maxWidthClass}`}
      >
        <div className="flex max-h-[90dvh] flex-col">
        <div className="codex-dialog-header flex shrink-0 items-start justify-between gap-3 px-5 py-4">
          <div className="min-w-0">
            <h2 id={headingId} className="font-display text-lg font-bold leading-snug text-[#fffbf0]">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm leading-snug text-[#dce9ff]">
                {description}
              </p>
            )}
          </div>
          {(headerRight || showCloseButton) && (
            <div className="flex shrink-0 items-center gap-2">
              {headerRight}
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeLabel}
                  className="grid size-10 cursor-pointer place-items-center rounded-[4px] border border-[#fbbf24]/50 bg-white/10 text-[#fffbf0] transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fde68a]"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain bg-folio px-5 py-4 text-ink">
          {children}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

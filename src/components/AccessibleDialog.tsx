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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pointerDownOnBackdropRef = useRef(false);
  const closingFromEffectRef = useRef(false);
  const restoreFocusOnCloseRef = useRef(restoreFocusOnClose);
  restoreFocusOnCloseRef.current = restoreFocusOnClose;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const previousFocus = document.activeElement;
    pointerDownOnBackdropRef.current = false;
    closingFromEffectRef.current = false;
    if (!dialog.open) {
      dialog.showModal();
    }
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });

    if (scrollLocks++ === 0) {
      bodyWasLocked = document.body.classList.contains("overflow-hidden");
      document.body.classList.add("overflow-hidden");
    }

    return () => {
      closingFromEffectRef.current = true;
      if (dialog.open) {
        dialog.close();
      }
      if (--scrollLocks === 0 && !bodyWasLocked) {
        document.body.classList.remove("overflow-hidden");
      }
      // If React removed the dialog before cleanup, the browser may not restore focus.
      if (
        restoreFocusOnCloseRef.current &&
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected &&
        document.activeElement === document.body
      ) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (closingFromEffectRef.current || event.currentTarget.open) return;
        onClose();
      }}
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
      className={`fixed inset-0 m-auto w-[calc(100%_-_2rem)] overflow-hidden rounded-2xl bg-[#fcfaf5] text-stone-950 shadow-2xl ring-1 ring-amber-950/15 backdrop:bg-slate-950/75 dark:bg-[#191d2e] dark:text-slate-50 dark:ring-amber-200/15 ${maxWidthClass}`}
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-stone-200 px-5 py-4 dark:border-slate-700">
          <div className="min-w-0">
            <h2 id={headingId} className="text-lg font-semibold leading-snug">{title}</h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-stone-600 dark:text-slate-300">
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
                  className="grid size-10 place-items-center rounded-full text-stone-700 transition-colors hover:bg-stone-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:outline-amber-300"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

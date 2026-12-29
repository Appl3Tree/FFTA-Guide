import { useEffect, useState } from "react";

export type WakeLockStatus = "idle" | "pending" | "active" | "unavailable";

export function useWakeLock(enabled: boolean): {
  supported: boolean;
  status: WakeLockStatus;
} {
  const supported =
    typeof navigator !== "undefined" && typeof navigator.wakeLock?.request === "function";
  const [status, setStatus] = useState<WakeLockStatus>("idle");

  useEffect(() => {
    if (!enabled || !supported) return;
    let stopped = false;
    let pending = false;
    let sentinel: WakeLockSentinel | undefined;

    async function acquire() {
      if (
        stopped ||
        pending ||
        (sentinel && !sentinel.released) ||
        typeof document === "undefined" ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      pending = true;
      setStatus("pending");
      try {
        const acquired = await navigator.wakeLock.request("screen");
        if (stopped || document.visibilityState !== "visible") {
          if (!acquired.released) await acquired.release().catch(() => {});
          return;
        }
        sentinel = acquired;
        acquired.addEventListener(
          "release",
          () => {
            if (stopped || sentinel !== acquired) return;
            sentinel = undefined;
            setStatus(document.visibilityState === "visible" ? "unavailable" : "idle");
          },
          { once: true },
        );
        setStatus(acquired.released ? "unavailable" : "active");
      } catch {
        if (!stopped) setStatus(document.visibilityState === "visible" ? "unavailable" : "idle");
      } finally {
        pending = false;
      }
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void acquire();
      } else {
        const current = sentinel;
        sentinel = undefined;
        setStatus("idle");
        if (current && !current.released) void current.release().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    onVisibilityChange();

    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (sentinel && !sentinel.released) {
        void sentinel.release().catch(() => {});
      }
    };
  }, [enabled, supported]);

  return {
    supported,
    status: enabled && supported ? status : supported ? "idle" : "unavailable",
  };
}

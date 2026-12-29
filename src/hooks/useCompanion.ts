import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_COMPANION,
  companionStore,
  type CompanionState,
  type PlaystyleMode,
} from "../companionStore.ts";

export type UseCompanionResult = Readonly<CompanionState> & {
  setPlaystyle: (playstyle: PlaystyleMode) => void;
  setFocusMode: (focusMode: boolean) => void;
  toggleFocusMode: () => void;
  syncTelemetry: (currentLabel: string | null, nextCutoff: string | null) => void;
};

export function useCompanion(): UseCompanionResult {
  const state = useSyncExternalStore(
    companionStore.subscribe,
    companionStore.getSnapshot,
    () => DEFAULT_COMPANION,
  );

  const setPlaystyle = useCallback((playstyle: PlaystyleMode) => {
    companionStore.update({ playstyle });
  }, []);

  const setFocusMode = useCallback((focusMode: boolean) => {
    companionStore.update({ focusMode });
  }, []);

  const toggleFocusMode = useCallback(() => {
    companionStore.update({ focusMode: !companionStore.getSnapshot().focusMode });
  }, []);

  const syncTelemetry = useCallback((currentLabel: string | null, nextCutoff: string | null) => {
    companionStore.update({ currentLabel, nextCutoff });
  }, []);

  return {
    ...state,
    setPlaystyle,
    setFocusMode,
    toggleFocusMode,
    syncTelemetry,
  };
}

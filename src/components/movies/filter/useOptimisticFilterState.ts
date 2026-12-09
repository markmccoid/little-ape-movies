import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type FilterState = "off" | "include" | "exclude";

/**
 * Optimistic include/exclude/off state for the Filter screen.
 *
 * Writing a filter to the settings store re-runs the movie list query and re-renders the
 * home list behind the modal, which blocks the JS thread. To keep the chips snappy we:
 *  1. apply the new state locally right away (overrides keyed by id)
 *  2. wait for a frame to paint, then commit to the store
 * Overrides are dropped once the store state catches up.
 */
const useOptimisticFilterState = (
  storeStates: Record<string, FilterState>,
  commit: (id: string, newState: FilterState) => void
) => {
  const [overrides, setOverrides] = useState<Record<string, FilterState>>({});
  const overridesRef = useRef(overrides);
  overridesRef.current = overrides;
  const storeStatesRef = useRef(storeStates);
  storeStatesRef.current = storeStates;

  // Drop overrides the store now agrees with
  useEffect(() => {
    setOverrides((prev) => {
      const keys = Object.keys(prev);
      if (keys.length === 0) return prev;
      const next: Record<string, FilterState> = {};
      let changed = false;
      for (const id of keys) {
        if ((storeStates[id] ?? "off") === prev[id]) {
          changed = true;
        } else {
          next[id] = prev[id];
        }
      }
      return changed ? next : prev;
    });
  }, [storeStates]);

  const getState = useCallback(
    (id: string): FilterState => overridesRef.current[id] ?? storeStatesRef.current[id] ?? "off",
    []
  );

  const setState = useCallback(
    (id: string, newState: FilterState) => {
      const updated = { ...overridesRef.current, [id]: newState };
      overridesRef.current = updated;
      setOverrides(updated);
      // Let the optimistic state paint before the (expensive) store update runs
      requestAnimationFrame(() => {
        setTimeout(() => {
          // A later tap on the same id supersedes this one
          if (overridesRef.current[id] !== newState) return;
          commit(id, newState);
        }, 0);
      });
    },
    [commit]
  );

  const states = useMemo(() => ({ ...storeStates, ...overrides }), [storeStates, overrides]);

  return { states, getState, setState };
};

export const cycleFilterState = (state: FilterState): FilterState =>
  state === "off" ? "include" : state === "include" ? "exclude" : "off";

export const longPressFilterState = (state: FilterState): FilterState =>
  state === "off" ? "exclude" : "off";

export default useOptimisticFilterState;

import { liveQuery } from "dexie";
import { ref, onScopeDispose, type Ref } from "vue";

/**
 * Bridge a Dexie liveQuery into a Vue ref. The UI re-renders automatically
 * whenever the underlying IndexedDB data changes — no manual refetching.
 */
export function useLiveQuery<T>(
  querier: () => T | Promise<T>,
  initial: T,
): Ref<T> {
  const state = ref(initial) as Ref<T>;
  const sub = liveQuery(querier).subscribe({
    next: (value) => {
      state.value = value;
    },
    error: (err) => console.error("[almirah] liveQuery error", err),
  });
  onScopeDispose(() => sub.unsubscribe());
  return state;
}

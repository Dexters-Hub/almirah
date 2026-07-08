import { reactive } from "vue";

export interface Toast {
  id: number;
  text: string;
}

// Module-level singleton store so any component can push a toast.
const state = reactive<{ items: Toast[] }>({ items: [] });
let seq = 0;

export function useToast() {
  function toast(text: string, ms = 2200) {
    const id = ++seq;
    state.items.push({ id, text });
    setTimeout(() => {
      const i = state.items.findIndex((t) => t.id === id);
      if (i !== -1) state.items.splice(i, 1);
    }, ms);
  }
  return { toasts: state.items, toast };
}

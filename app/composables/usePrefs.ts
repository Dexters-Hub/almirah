import { reactive } from "vue";

// Personalisation, stored locally (like everything else). Not analytics —
// it only shapes how *your* dashboard looks and what it leads with.
export interface Prefs {
  onboarded: boolean;
  name: string;
  manageFor: "self" | "family" | "parents";
  focus: "renewals" | "family" | "property" | "all";
  accent: "forest" | "ink" | "clay" | "indigo";
  allowPinLookup: boolean;
}

const KEY = "almirah:prefs";
const defaults: Prefs = {
  onboarded: false,
  name: "",
  manageFor: "family",
  focus: "all",
  accent: "forest",
  allowPinLookup: true,
};

function load(): Prefs {
  if (typeof localStorage === "undefined") return { ...defaults };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { ...defaults };
  }
}

const state = reactive<Prefs>(load());

export const ACCENTS = [
  { key: "forest", label: "Forest", swatch: "#2f463d" },
  { key: "ink", label: "Ink", swatch: "#2a2a28" },
  { key: "clay", label: "Clay", swatch: "#a35a3f" },
  { key: "indigo", label: "Indigo", swatch: "#3b4a86" },
] as const;

export function applyPrefs() {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.accent = state.accent;
  }
}

export function usePrefs() {
  function save(patch: Partial<Prefs>) {
    Object.assign(state, patch);
    if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(state));
    applyPrefs();
  }
  return { prefs: state, save };
}

// Category → colour + label. Colours live as CSS vars (--cat-*) so they adapt
// to light/dark automatically; these helpers just reference them.
export const CATEGORY_LABEL: Record<string, string> = {
  identity: "Identity",
  education: "Education",
  health: "Health",
  insurance: "Insurance",
  vehicle: "Vehicle",
  financial: "Financial",
  property: "Property",
  legal: "Legal",
};

export const catColor = (c?: string) => (c ? `var(--cat-${c})` : "var(--ink-3)");
export const catSoft = (c?: string) => (c ? `var(--cat-${c}-soft)` : "var(--panel)");

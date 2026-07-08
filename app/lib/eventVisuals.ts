import { BookMarked, Car, House, GraduationCap, Landmark, Flower2, Sparkles } from "lucide-vue-next";

// Each life-event playbook gets its own icon + category colour so the page
// reads as vivid, distinct moments rather than a list of text.
export const EVENT_VISUAL: Record<string, { icon: any; cat: string }> = {
  apply_passport: { icon: BookMarked, cat: "identity" },
  buy_vehicle: { icon: Car, cat: "vehicle" },
  buy_property: { icon: House, cat: "property" },
  join_college: { icon: GraduationCap, cat: "education" },
  apply_loan: { icon: Landmark, cat: "financial" },
  bereavement: { icon: Flower2, cat: "legal" },
};
export const eventVisual = (k?: string) =>
  (k && EVENT_VISUAL[k]) || { icon: Sparkles, cat: "identity" };

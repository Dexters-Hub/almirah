import { applyPrefs } from "~/composables/usePrefs";

// Apply the saved accent theme as early as possible on the client.
export default defineNuxtPlugin(() => {
  applyPrefs();
});

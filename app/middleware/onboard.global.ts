import { usePrefs } from "~/composables/usePrefs";

// First time into the app, send people through the personalised setup.
const APP = ["/home", "/documents", "/events", "/map"];

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;
  const { prefs } = usePrefs();
  const isApp = APP.some((r) => to.path === r || to.path.startsWith(r + "/"));
  if (isApp && !prefs.onboarded && to.path !== "/welcome") {
    return navigateTo("/welcome");
  }
});

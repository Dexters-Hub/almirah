import gsap from "gsap";

// ---------------------------------------------------------------------------
// Motion is a first-class part of the brand, but it must never fight the user.
// Everything here checks prefers-reduced-motion and degrades to "just appear".
// Exposes $gsap and a `v-reveal` directive for staggered entrance animations.
// ---------------------------------------------------------------------------
export default defineNuxtPlugin((nuxtApp) => {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // v-reveal="index" or v-reveal="{ delay, y }" — element rises + fades in.
  nuxtApp.vueApp.directive("reveal", {
    mounted(el: HTMLElement, binding) {
      if (reduced) return;
      const v = binding.value ?? {};
      const index = typeof v === "number" ? v : 0;
      const delay = (typeof v === "object" ? v.delay : undefined) ?? index * 0.06;
      const y = (typeof v === "object" ? v.y : undefined) ?? 16;
      gsap.fromTo(
        el,
        { autoAlpha: 0, y },
        { autoAlpha: 1, y: 0, duration: 0.55, delay, ease: "power3.out" },
      );
    },
  });

  return {
    provide: {
      gsap,
      reducedMotion: reduced,
    },
  };
});

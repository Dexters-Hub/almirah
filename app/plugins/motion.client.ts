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

  // v-reveal — a whisper of a fade-up. Fast, tiny travel, tightly clamped
  // stagger so lists never feel like they "fly in" one by one.
  nuxtApp.vueApp.directive("reveal", {
    mounted(el: HTMLElement, binding) {
      if (reduced) return;
      const v = binding.value ?? {};
      const index = typeof v === "number" ? v : 0;
      const rawDelay = (typeof v === "object" ? v.delay : undefined) ?? index * 0.04;
      const delay = Math.min(rawDelay, 0.18); // never let stagger drag
      const y = (typeof v === "object" ? v.y : undefined) ?? 7;
      gsap.fromTo(
        el,
        { autoAlpha: 0, y },
        { autoAlpha: 1, y: 0, duration: 0.4, delay, ease: "power2.out" },
      );
    },
  });

  // v-appear — reveal-on-scroll for the landing page (IntersectionObserver).
  nuxtApp.vueApp.directive("appear", {
    mounted(el: HTMLElement, binding) {
      if (reduced) { el.style.opacity = "1"; return; }
      el.style.opacity = "0";
      el.style.transform = `translateY(${binding.value?.y ?? 22}px)`;
      el.style.transition = "opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1)";
      el.style.transitionDelay = `${binding.value?.delay ?? 0}s`;
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.style.opacity = "1";
            el.style.transform = "none";
            io.unobserve(el);
          }
        }
      }, { threshold: 0.15 });
      io.observe(el);
    },
  });

  return {
    provide: {
      gsap,
      reducedMotion: reduced,
    },
  };
});

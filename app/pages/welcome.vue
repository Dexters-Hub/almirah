<script setup lang="ts">
import { ref, watch, nextTick } from "vue";
import { useRouter } from "vue-router";
import { usePrefs, ACCENTS, applyPrefs } from "~/composables/usePrefs";

definePageMeta({ layout: false });

const router = useRouter();
const { prefs, save } = usePrefs();
const { $gsap, $reducedMotion } = useNuxtApp() as any;

const step = ref(0);
const draft = ref({
  name: prefs.name,
  manageFor: prefs.manageFor,
  focus: prefs.focus,
  accent: prefs.accent,
});

const manageOpts = [
  { k: "self", h: "Just me", p: "My own identity, vehicle and money papers." },
  { k: "family", h: "Me and my family", p: "Partner and kids under one roof." },
  { k: "parents", h: "Also my parents", p: "I look after documents for aging parents too." },
];
const focusOpts = [
  { k: "renewals", h: "Never miss a renewal", p: "Passports, insurance, licences before they lapse." },
  { k: "family", h: "Family & life events", p: "Passports, admissions, the big moments." },
  { k: "property", h: "Property & assets", p: "Deeds, vehicles, tax — the paper trail." },
  { k: "all", h: "A bit of everything", p: "Show me the full picture." },
];

const stepEl = ref<HTMLElement | null>(null);
watch(step, async () => {
  await nextTick();
  if ($reducedMotion || !$gsap || !stepEl.value) return;
  $gsap.fromTo(stepEl.value, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" });
});

// Live-preview the accent as you pick it.
watch(() => draft.value.accent, (a) => { document.documentElement.dataset.accent = a; });

const total = 4;
function next() { if (step.value < total - 1) step.value++; }
function back() { if (step.value > 0) step.value--; }
function finish() {
  save({ ...draft.value, onboarded: true });
  applyPrefs();
  router.push("/home");
}
</script>

<template>
  <div class="ob">
    <div class="ob-top">
      <span class="brand"><span class="name">Almirah</span><span class="ml">അലമാര</span></span>
      <div class="ob-dots" aria-hidden="true"><i v-for="i in total" :key="i" :class="{ on: i - 1 <= step }" /></div>
    </div>

    <div class="ob-body">
      <div ref="stepEl" class="ob-step" :key="step">
        <!-- 0 — welcome -->
        <template v-if="step === 0">
          <p class="marker">Welcome</p>
          <h1>Let's set up your almirah.</h1>
          <p class="ob-sub">Three quick questions. It shapes how your dashboard looks and what it leads with — nothing leaves your device.</p>
          <label class="ob-name">
            <span class="marker" style="display:block;margin-bottom:8px">Your name <span style="text-transform:none;letter-spacing:0;color:var(--ink-3)">(optional)</span></span>
            <input v-model="draft.name" placeholder="e.g. Alwin" @keydown.enter="next" />
          </label>
        </template>

        <!-- 1 — who for -->
        <template v-else-if="step === 1">
          <p class="marker">01</p>
          <h1>Who are you keeping documents for?</h1>
          <div class="ob-opts">
            <button v-for="o in manageOpts" :key="o.k" class="ob-opt" :class="{ sel: draft.manageFor === o.k }" @click="draft.manageFor = o.k as any">
              <span class="oh">{{ o.h }}</span><span class="op">{{ o.p }}</span>
            </button>
          </div>
        </template>

        <!-- 2 — focus -->
        <template v-else-if="step === 2">
          <p class="marker">02</p>
          <h1>What matters most right now?</h1>
          <div class="ob-opts">
            <button v-for="o in focusOpts" :key="o.k" class="ob-opt" :class="{ sel: draft.focus === o.k }" @click="draft.focus = o.k as any">
              <span class="oh">{{ o.h }}</span><span class="op">{{ o.p }}</span>
            </button>
          </div>
        </template>

        <!-- 3 — look -->
        <template v-else>
          <p class="marker">03</p>
          <h1>Choose your look.</h1>
          <p class="ob-sub">You can change this anytime.</p>
          <div class="ob-swatches">
            <button v-for="a in ACCENTS" :key="a.key" class="ob-sw" :class="{ sel: draft.accent === a.key }" @click="draft.accent = a.key as any">
              <span class="dot" :style="{ background: a.swatch }"></span>{{ a.label }}
            </button>
          </div>
        </template>
      </div>
    </div>

    <div class="ob-nav">
      <button v-if="step > 0" class="btn ghost" @click="back">Back</button>
      <span style="flex:1"></span>
      <button v-if="step < total - 1" class="btn primary" @click="next">Continue</button>
      <button v-else class="btn primary" @click="finish">Enter Almirah →</button>
    </div>
  </div>
</template>

<style scoped>
.ob { min-height: 100dvh; display: flex; flex-direction: column; padding: clamp(20px,4vw,44px) clamp(20px,6vw,80px);
  background: radial-gradient(70% 60% at 15% -10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%),
    radial-gradient(60% 50% at 95% 0%, color-mix(in srgb, var(--gold) 18%, transparent), transparent 65%), var(--bg); }
.ob-top { display: flex; align-items: center; justify-content: space-between; }
.ob-top .brand .name { font-family: var(--font-display); font-weight: 460; font-size: 1.3rem; }
.ob-top .brand .ml { font-family: var(--font-ml); font-size: .8rem; color: var(--ink-3); margin-left: 8px; }
.ob-dots { display: flex; gap: 7px; }
.ob-dots i { width: 26px; height: 4px; border-radius: 2px; background: var(--line-2); transition: background .3s var(--ease); }
.ob-dots i.on { background: var(--accent); }

.ob-body { flex: 1; display: flex; align-items: center; }
.ob-step { max-width: 640px; width: 100%; }
.ob-step h1 { font-family: var(--font-display); font-weight: 420; font-size: clamp(2rem,4.5vw,3.2rem); letter-spacing: -.03em; line-height: 1.05; margin: 10px 0 0; }
.ob-sub { color: var(--ink-2); font-size: 1.05rem; margin-top: 16px; max-width: 46ch; }
.ob-name { display: block; margin-top: 30px; max-width: 360px; }

.ob-opts { display: grid; gap: 12px; margin-top: 30px; }
.ob-opt { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; text-align: left; padding: 18px 20px; border-radius: 14px; border: 1px solid var(--line-2); background: var(--surface); cursor: pointer; transition: border-color .2s var(--ease), background .2s var(--ease), transform .2s var(--ease); }
.ob-opt:hover { transform: translateX(3px); border-color: var(--ink-3); }
.ob-opt.sel { border-color: var(--accent); background: var(--accent-soft); }
.ob-opt .oh { font-family: var(--font-display); font-weight: 460; font-size: 1.2rem; }
.ob-opt .op { color: var(--ink-2); font-size: .92rem; }

.ob-swatches { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 30px; }
.ob-sw { display: inline-flex; align-items: center; gap: 10px; padding: 12px 18px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--surface); cursor: pointer; font-weight: 640; transition: border-color .2s var(--ease); }
.ob-sw .dot { width: 16px; height: 16px; border-radius: 50%; }
.ob-sw.sel { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }

.ob-nav { display: flex; align-items: center; gap: 12px; padding-top: 24px; }
</style>

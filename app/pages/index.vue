<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
definePageMeta({ layout: false });

const OWNER = "Dexters-Hub";
const NAME = "almirah";
const REPO = `https://github.com/${OWNER}/${NAME}`;
const DEX = "https://github.com/Dexters-Hub";
// Pre-launch "coming soon" page. Swap to the official featured embed (with a
// real post_id) once the launch goes live.
const PH = "https://www.producthunt.com/products/almirah";

// Privacy-first, cookieless analytics — landing page only, and only if a
// Plausible/Umami domain is configured. The app is never tracked.
const cfg = useRuntimeConfig();
if (import.meta.client && cfg.public.plausibleDomain) {
  useHead({
    script: [{ src: cfg.public.plausibleSrc, defer: true, "data-domain": cfg.public.plausibleDomain }],
  });
}

// Live GitHub star count (public API, no auth). Shows a dash until the repo exists.
const stars = ref<number | null>(null);
onMounted(async () => {
  try {
    const r = await fetch(`https://api.github.com/repos/${OWNER}/${NAME}`);
    if (r.ok) stars.value = (await r.json()).stargazers_count ?? null;
  } catch { /* offline or not-yet-published: fine */ }
});
const starText = computed(() => (stars.value == null ? "Star" : stars.value.toLocaleString()));

const stats = computed(() => [
  { n: stars.value == null ? "★" : stars.value.toLocaleString(), label: "GitHub stars" },
  { n: "23", label: "Document types" },
  { n: "6", label: "Life event playbooks" },
  { n: "100%", label: "On your device" },
]);
const features = [
  { k: "01", h: "Life events, not folders", p: "Start “Apply for a passport” and Almirah lays out what you need, links what you already have, and shows what's missing." },
  { k: "02", h: "Never miss a renewal", p: "Every document knows when it lapses and how early to warn you. Passports, insurance and licences surface before they bite." },
  { k: "03", h: "See how it all connects", p: "A living, colour coded map of your documents and the events that lean on them. Open one, trace everything it touches." },
  { k: "04", h: "Yours, and only yours", p: "No account, no cloud, no upload. Everything lives in your browser. The most sensitive papers you own never leave your device." },
];
const steps = [
  { n: "1", h: "Add a document", p: "Pick a type. Expiry rules, reminders and likely dependencies fill themselves in. Drop in a scan if you like." },
  { n: "2", h: "Link a life event", p: "Attach documents to the moments that use them. Almirah joins the dots into a map." },
  { n: "3", h: "Stay ahead", p: "Watch your timeline, get renewal nudges, and always know where the original is kept." },
];
const faqs = [
  { q: "Is my data really private?", a: "Yes, provably. Almirah has no backend. Everything is stored locally in your browser (IndexedDB) and nothing is sent over the network. You can watch the network tab and see for yourself." },
  { q: "Do I need an account?", a: "No sign up, no login, no email. Open it and start." },
  { q: "Does it work offline?", a: "Yes. It's an installable app. Once loaded it works with no connection." },
  { q: "Is it free?", a: "Completely, and open source under the MIT licence. Use it, fork it, contribute to it." },
  { q: "What if I switch devices?", a: "You export an encryptable JSON backup and import it on the new device. Optional end to end encrypted sync is on the roadmap." },
  { q: "How can I contribute?", a: "Star the repo, open issues, or pick up a good first issue. It's built in the open and community driven." },
  { q: "Is it only for India?", a: "The first template pack is India first (Aadhaar, PAN, passport, RTO). The type and life event system is built so other countries arrive as community packs." },
];
</script>

<template>
  <div class="lp">
    <header class="lp-nav">
      <a href="/" class="brand"><Logo :size="26" /><span class="name">Almirah</span><span class="ml-sub ml">അലമാര</span></a>
      <nav class="lp-links">
        <a href="#features">Features</a>
        <a href="#how">How it works</a>
        <a href="#faq">FAQ</a>
        <a :href="REPO" target="_blank" rel="noopener" class="gh">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.2 1.18a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.18 3.19-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.28 5.69.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>
          {{ starText }}
        </a>
        <NuxtLink to="/home" class="lp-cta">Open app</NuxtLink>
      </nav>
    </header>

    <section class="lp-hero">
      <div class="lp-deco" aria-hidden="true">
        <span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span>
        <span class="doc-card d1"></span><span class="doc-card d2"></span><span class="doc-card d3"></span>
      </div>
      <h1 v-reveal="0">Every document that matters.<br /><em>And the story that connects them.</em></h1>
      <p class="lp-sub" v-reveal="{ delay: 0.08 }">
        Almirah is a calm, private home for your family's important papers: passports, property,
        insurance, certificates. It tracks what expires, what's needed for life's big moments, and
        how everything connects. On your device, and nowhere else.
      </p>
      <div class="lp-actions" v-reveal="{ delay: 0.14 }">
        <NuxtLink to="/home" class="btn primary">Open Almirah →</NuxtLink>
        <a :href="REPO" target="_blank" rel="noopener" class="btn ghost">★ Star on GitHub</a>
      </div>
      <a :href="PH" target="_blank" rel="noopener" class="ph-badge" v-reveal="{ delay: 0.18 }">
        <svg class="ph-ico" viewBox="0 0 40 40" aria-hidden="true">
          <rect width="40" height="40" rx="9" fill="#da552f" />
          <path d="M13 10 V30 H17 V23 H21 A6.5 6.5 0 0 0 21 10 Z" fill="#fff" />
        </svg>
        <span class="ph-txt"><span class="ph-top">Soon on</span><span class="ph-name">Product Hunt</span></span>
      </a>

      <div class="lp-demo" v-appear>
        <div class="lp-demo-bar"><span></span><span></span><span></span></div>
        <button class="lp-play" aria-label="Watch the tour"><span class="tri" aria-hidden="true"></span><span>Watch the 90 second tour</span></button>
      </div>
    </section>

    <section class="lp-stats">
      <div v-for="(s, i) in stats" :key="s.label" v-appear="{ delay: i * 0.06 }">
        <div class="n">{{ s.n }}</div><div class="l">{{ s.label }}</div>
      </div>
    </section>

    <section id="features" class="lp-section">
      <p class="marker" v-appear style="margin-bottom:14px">Why Almirah</p>
      <h2 class="lp-h2" v-appear>Not a vault. A memory for your paperwork.</h2>
      <div class="lp-feat">
        <div v-for="(f, i) in features" :key="f.k" class="lp-feat-item" v-appear="{ delay: i * 0.05 }">
          <span class="k">{{ f.k }}</span><h3>{{ f.h }}</h3><p>{{ f.p }}</p>
        </div>
      </div>
    </section>

    <section id="how" class="lp-section">
      <p class="marker" v-appear style="margin-bottom:14px">How it works</p>
      <h2 class="lp-h2" v-appear>Three steps. Then it works for you.</h2>
      <div class="lp-steps">
        <div v-for="(s, i) in steps" :key="s.n" v-appear="{ delay: i * 0.08 }">
          <span class="step-n">{{ s.n }}</span>
          <h3>{{ s.h }}</h3><p>{{ s.p }}</p>
        </div>
      </div>
    </section>

    <section id="faq" class="lp-section">
      <p class="marker" v-appear style="margin-bottom:14px">Questions</p>
      <h2 class="lp-h2" v-appear>Everything you might ask.</h2>
      <div class="lp-faq" v-appear>
        <details v-for="f in faqs" :key="f.q"><summary>{{ f.q }}<span class="pm" aria-hidden="true"></span></summary><p>{{ f.a }}</p></details>
      </div>
    </section>

    <section class="lp-oss">
      <p class="marker" v-appear style="margin-bottom:14px;color:var(--gold)">Built in the open</p>
      <h2 class="lp-h2" v-appear style="max-width:18ch">Made by people who hate losing paperwork. Come build it with us.</h2>
      <div class="lp-actions" v-appear style="justify-content:center;margin-top:24px">
        <a :href="REPO" target="_blank" rel="noopener" class="btn primary">★ Star on GitHub · {{ starText }}</a>
        <a :href="`${REPO}/contribute`" target="_blank" rel="noopener" class="btn ghost">Good first issues</a>
      </div>
    </section>

    <footer class="lp-foot">
      <div class="lp-foot-top">
        <div>
          <div class="brand"><Logo :size="24" /><span class="name">Almirah</span><span class="ml-sub ml">അലമാര</span></div>
          <p class="muted" style="margin-top:12px;max-width:30ch;font-size:.9rem">A private, local first home for the documents your family cannot afford to lose.</p>
        </div>
        <div class="lp-foot-cols">
          <div><h4>Product</h4><NuxtLink to="/home">Open app</NuxtLink><a href="#features">Features</a><a href="#faq">FAQ</a></div>
          <div><h4>Open source</h4><a :href="REPO" target="_blank" rel="noopener">GitHub</a><a :href="`${REPO}/blob/main/README.md`" target="_blank" rel="noopener">Docs</a><a :href="`${REPO}/blob/main/LICENSE`" target="_blank" rel="noopener">MIT licence</a></div>
        </div>
      </div>
      <div class="lp-foot-bar"><span>© 2026 Almirah · MIT</span><span>Developed by <a :href="DEX" target="_blank" rel="noopener" style="color:var(--ink-2);font-weight:600">Dexters-Hub</a></span></div>
    </footer>
  </div>
</template>

<style scoped>
.lp { --pad: clamp(20px, 5vw, 72px); color: var(--ink); }

.lp-nav { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 15px var(--pad); backdrop-filter: blur(12px); background: color-mix(in srgb, var(--bg) 72%, transparent); border-bottom: 1px solid var(--line); }
.lp-nav .brand { display: flex; align-items: center; gap: 9px; text-decoration: none; color: var(--ink); }
.lp-nav .brand .name { font-family: var(--font-display); font-weight: 460; font-size: 1.3rem; letter-spacing: -.02em; }
.lp-nav .brand .ml-sub { font-family: var(--font-ml); font-size: 1.08rem; color: var(--ink-2); line-height: 1; }
.lp-links { display: flex; align-items: center; gap: 22px; }
.lp-links a { text-decoration: none; color: var(--ink-2); font-size: .9rem; font-weight: 600; display: inline-flex; align-items: center; }
.lp-links a:hover { color: var(--ink); }
.lp-links .gh { gap: 6px; }
.lp-cta { background: var(--accent); color: #f4f2ea !important; padding: 0 18px; height: 40px; border-radius: 999px; }
@media (prefers-color-scheme: dark) { .lp-cta { color: #0f1712 !important; } }
@media (max-width: 640px) { .lp-links a:not(.lp-cta):not(.gh) { display: none; } }

.lp-hero { position: relative; overflow: hidden; text-align: center; padding: clamp(52px,8vw,116px) var(--pad) clamp(40px,6vw,72px);
  background: radial-gradient(58% 55% at 12% -5%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%),
    radial-gradient(52% 48% at 92% 0%, color-mix(in srgb, var(--cat-vehicle) 20%, transparent), transparent 65%),
    radial-gradient(70% 60% at 50% 125%, color-mix(in srgb, var(--cat-identity) 14%, transparent), transparent 60%), var(--bg); }
.lp-hero > * { position: relative; z-index: 1; }
.lp-deco { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
.lp-deco .orb { position: absolute; border-radius: 50%; filter: blur(46px); opacity: .5; }
.lp-deco .o1 { width: 320px; height: 320px; left: -60px; top: 20px; background: color-mix(in srgb, var(--cat-identity) 55%, transparent); }
.lp-deco .o2 { width: 280px; height: 280px; right: -40px; top: -20px; background: color-mix(in srgb, var(--cat-vehicle) 50%, transparent); }
.lp-deco .o3 { width: 360px; height: 360px; left: 40%; bottom: -160px; background: color-mix(in srgb, var(--accent) 45%, transparent); }
.lp-deco .doc-card { position: absolute; width: 120px; height: 150px; border-radius: 12px; border: 1.5px solid var(--line-2); background: color-mix(in srgb, var(--surface) 70%, transparent); box-shadow: var(--shadow-2); backdrop-filter: blur(2px); }
.lp-deco .doc-card::before { content: ""; position: absolute; left: 14px; right: 14px; top: 18px; height: 8px; border-radius: 4px; background: var(--line-2); box-shadow: 0 16px 0 var(--line), 0 32px 0 var(--line); }
.lp-deco .d1 { left: 7%; top: 44%; transform: rotate(-13deg); animation: floaty 9s ease-in-out infinite; }
.lp-deco .d2 { right: 8%; top: 34%; transform: rotate(11deg); animation: floaty 11s ease-in-out infinite reverse; }
.lp-deco .d3 { right: 20%; bottom: 4%; transform: rotate(-6deg); opacity: .7; animation: floaty 13s ease-in-out infinite; }
@keyframes floaty { 0%,100% { translate: 0 0; } 50% { translate: 0 -16px; } }
@media (prefers-reduced-motion: reduce) { .lp-deco .doc-card { animation: none; } }
@media (max-width: 720px) { .lp-deco .doc-card { display: none; } }

.lp-hero h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(2.4rem,6vw,4.6rem); line-height: 1.02; letter-spacing: -.035em; margin: 0 auto; max-width: 16ch; }
.lp-hero h1 em { font-style: italic; color: var(--accent); }
.lp-sub { max-width: 56ch; margin: 24px auto 0; font-size: clamp(1rem,1.4vw,1.2rem); color: var(--ink-2); line-height: 1.6; }
.lp-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 30px; }
.lp-actions .btn { min-height: 50px; padding: 0 24px; font-size: .98rem; }

.ph-badge { display: inline-flex; align-items: center; gap: 11px; margin-top: 22px; padding: 7px 20px 7px 7px; border-radius: 12px; border: 1px solid var(--line-2); background: var(--surface); text-decoration: none; box-shadow: var(--shadow-1); transition: border-color .2s var(--ease); }
.ph-badge:hover { border-color: var(--ink-3); }
.ph-ico { width: 40px; height: 40px; display: block; flex: 0 0 40px; }
.ph-txt { display: flex; flex-direction: column; text-align: left; line-height: 1.12; }
.ph-top { font-size: .62rem; font-weight: 800; letter-spacing: .16em; color: var(--ink-3); text-transform: uppercase; }
.ph-name { font-family: var(--font-display); font-weight: 600; font-size: 1.15rem; color: var(--ink); letter-spacing: -.01em; }

.lp-demo { max-width: 940px; margin: 52px auto 0; aspect-ratio: 16/9; border-radius: 16px; border: 1px solid var(--line-2); background: linear-gradient(160deg, color-mix(in srgb, var(--accent) 8%, var(--surface)), var(--surface)); box-shadow: var(--shadow-3); position: relative; overflow: hidden; }
.lp-demo-bar { position: absolute; top: 0; left: 0; right: 0; height: 40px; display: flex; align-items: center; gap: 7px; padding: 0 16px; border-bottom: 1px solid var(--line); }
.lp-demo-bar span { width: 11px; height: 11px; border-radius: 50%; background: var(--line-2); }
.lp-play { position: absolute; inset: 0; margin: auto; width: max-content; height: max-content; display: inline-flex; align-items: center; gap: 12px; background: var(--ink); color: var(--bg); border: 0; padding: 14px 22px 14px 20px; border-radius: 999px; font-weight: 640; box-shadow: var(--shadow-2); cursor: pointer; transition: transform .25s var(--ease); }
.lp-play:hover { transform: scale(1.04); }
.lp-play .tri { width: 0; height: 0; border-left: 13px solid currentColor; border-top: 8px solid transparent; border-bottom: 8px solid transparent; }

.lp-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; padding: clamp(40px,6vw,72px) var(--pad); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); max-width: 1100px; margin: clamp(40px,6vw,80px) auto 0; }
.lp-stats .n { font-family: var(--font-display); font-weight: 440; font-size: clamp(2rem,4vw,3rem); letter-spacing: -.03em; }
.lp-stats .l { color: var(--ink-3); font-size: .82rem; letter-spacing: .1em; text-transform: uppercase; margin-top: 4px; }
@media (max-width: 640px) { .lp-stats { grid-template-columns: repeat(2,1fr); gap: 30px 20px; } }

.lp-section { max-width: 1080px; margin: 0 auto; padding: clamp(56px,8vw,110px) var(--pad); }
.lp-h2 { font-family: var(--font-display); font-weight: 420; font-size: clamp(1.7rem,3.4vw,2.6rem); letter-spacing: -.025em; line-height: 1.1; max-width: 20ch; margin: 0 0 44px; }
.lp-feat { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--line); }
.lp-feat-item { background: var(--surface); padding: 32px; }
.lp-feat-item .k { font-family: var(--font-ui); font-size: .78rem; font-weight: 800; letter-spacing: .14em; color: var(--accent); }
.lp-feat-item h3 { font-family: var(--font-display); font-weight: 460; font-size: 1.4rem; letter-spacing: -.02em; margin: 12px 0 8px; }
.lp-feat-item p { color: var(--ink-2); margin: 0; line-height: 1.6; }
@media (max-width: 720px) { .lp-feat { grid-template-columns: 1fr; } }

.lp-steps { display: grid; grid-template-columns: repeat(3,1fr); gap: 34px; }
.step-n { display: inline-grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; border: 1.5px solid var(--accent); color: var(--accent); font-family: var(--font-display); font-weight: 440; font-size: 2rem; margin-bottom: 20px; }
.lp-steps h3 { font-family: var(--font-display); font-weight: 460; font-size: 1.4rem; margin: 0 0 8px; letter-spacing: -.02em; }
.lp-steps p { color: var(--ink-2); margin: 0; line-height: 1.6; }
@media (max-width: 720px) { .lp-steps { grid-template-columns: 1fr; gap: 30px; } }

.lp-faq { border-top: 1px solid var(--ink); }
.lp-faq details { border-bottom: 1px solid var(--line); }
.lp-faq summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 22px 4px; cursor: pointer; list-style: none; font-family: var(--font-display); font-weight: 440; font-size: clamp(1.05rem,1.6vw,1.3rem); letter-spacing: -.01em; }
.lp-faq summary::-webkit-details-marker { display: none; }
.lp-faq .pm { position: relative; width: 16px; height: 16px; flex: 0 0 16px; }
.lp-faq .pm::before, .lp-faq .pm::after { content: ""; position: absolute; background: var(--ink-3); transition: transform .25s var(--ease); }
.lp-faq .pm::before { top: 7px; left: 0; width: 16px; height: 2px; }
.lp-faq .pm::after { left: 7px; top: 0; width: 2px; height: 16px; }
.lp-faq details[open] .pm::after { transform: rotate(90deg); opacity: 0; }
.lp-faq p { color: var(--ink-2); margin: 0 0 22px; max-width: 68ch; line-height: 1.65; }

.lp-oss { text-align: center; padding: clamp(64px,9vw,120px) var(--pad); background: radial-gradient(60% 120% at 50% 0%, color-mix(in srgb, var(--gold) 14%, transparent), transparent 70%), var(--panel); }
.lp-oss .lp-h2 { margin: 0 auto; }

.lp-foot { padding: clamp(44px,6vw,72px) var(--pad) 30px; border-top: 1px solid var(--line); }
.lp-foot-top { display: flex; justify-content: space-between; gap: 40px; flex-wrap: wrap; max-width: 1080px; margin: 0 auto; }
.lp-foot .brand { display: flex; align-items: center; gap: 9px; }
.lp-foot .name { font-family: var(--font-display); font-weight: 460; font-size: 1.3rem; }
.lp-foot .ml-sub { font-family: var(--font-ml); font-size: 1.05rem; color: var(--ink-2); line-height: 1; }
.lp-foot-cols { display: flex; gap: 56px; }
.lp-foot-cols h4 { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); margin: 0 0 14px; }
.lp-foot-cols a { display: block; text-decoration: none; color: var(--ink-2); font-size: .92rem; margin-bottom: 9px; }
.lp-foot-cols a:hover { color: var(--ink); }
.lp-foot-bar { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; max-width: 1080px; margin: 44px auto 0; padding-top: 20px; border-top: 1px solid var(--line); font-size: .82rem; color: var(--ink-3); }
</style>

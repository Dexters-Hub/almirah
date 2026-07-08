<script setup lang="ts">
// Marketing landing — its own chrome, no app shell.
definePageMeta({ layout: false });

// TODO: point this at the real repo once published.
const REPO = "https://github.com/almirah-app/almirah";

const stats = [
  { n: "100%", label: "On your device" },
  { n: "0", label: "Servers · trackers" },
  { n: "23", label: "Document types" },
  { n: "MIT", label: "Open source" },
];
const features = [
  { k: "01", h: "Life events, not folders", p: "Almirah thinks the way life actually happens. Start “Apply for a passport” and it lays out what you need — then shows you what's missing." },
  { k: "02", h: "Never miss a renewal", p: "Every document knows when it lapses and how early to warn you. Your passport, insurance, and licence surface before they bite." },
  { k: "03", h: "See how it all connects", p: "An Obsidian-style map of your documents and the events that lean on them. Open your birth certificate, see everywhere it was used." },
  { k: "04", h: "Yours, and only yours", p: "No account, no cloud, no upload. Everything lives in your browser. The most sensitive papers you own never leave your device." },
];
const steps = [
  { n: "01", h: "Add a document", p: "Pick a type — expiry rules and reminders fill themselves in. Drop in a scan if you like." },
  { n: "02", h: "Link a life event", p: "Attach documents to the moments that use them. Almirah connects the dots automatically." },
  { n: "03", h: "Stay ahead", p: "Watch your timeline, get renewal nudges, and always know where the original is kept." },
];
const faqs = [
  { q: "Is my data really private?", a: "Yes — provably. Almirah has no backend. Everything is stored locally in your browser (IndexedDB) and nothing is ever sent over the network. You can verify it in your browser's devtools." },
  { q: "Do I need an account?", a: "No. There's no sign-up, no login, no email. Open it and start." },
  { q: "Does it work offline?", a: "Yes. It's an installable PWA — once loaded, it works with no connection." },
  { q: "Is it free?", a: "Completely, and open source under the MIT licence. Use it, fork it, contribute to it." },
  { q: "How can I contribute?", a: "Star the repo, open issues, or pick up a good-first-issue. It's built in the open and community-driven." },
  { q: "Is it only for India?", a: "The first template pack is India-first (Aadhaar, PAN, passport, RTO…), but the type and life-event system is designed so other countries can be added as community packs." },
];
</script>

<template>
  <div class="lp">
    <!-- Nav -->
    <header class="lp-nav">
      <a href="/" class="brand"><span class="name">Almirah</span><span class="ml-sub ml">അലമാര</span></a>
      <nav class="lp-links">
        <a href="#features">Features</a>
        <a href="#how">How it works</a>
        <a href="#faq">FAQ</a>
        <a :href="REPO" target="_blank" rel="noopener" class="gh">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.2 1.18a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.18 3.19-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.28 5.69.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>
          Star
        </a>
        <NuxtLink to="/home" class="lp-cta">Open app</NuxtLink>
      </nav>
    </header>

    <!-- Hero -->
    <section class="lp-hero">
      <div class="lp-badges">
        <span>Open source</span><span>Local-first</span><span>Private by design</span>
      </div>
      <h1>Every document that matters.<br /><em>And the story that connects them.</em></h1>
      <p class="lp-sub">
        Almirah is a calm, private home for your family's important papers — passports,
        property, insurance, certificates. It tracks what expires, what's needed for
        life's big moments, and how everything connects. On your device, and nowhere else.
      </p>
      <div class="lp-actions">
        <NuxtLink to="/home" class="btn primary">Open Almirah →</NuxtLink>
        <a :href="REPO" target="_blank" rel="noopener" class="btn ghost">★ Star on GitHub</a>
      </div>
      <p class="lp-trust">No account · no cloud · runs entirely in your browser</p>

      <!-- Demo placeholder -->
      <div class="lp-demo">
        <div class="lp-demo-bar"><span></span><span></span><span></span></div>
        <button class="lp-play" aria-label="Watch the tour">
          <span class="tri" aria-hidden="true"></span>
          <span>Watch the 90-second tour</span>
        </button>
      </div>
    </section>

    <!-- Stats -->
    <section class="lp-stats">
      <div v-for="s in stats" :key="s.label">
        <div class="n">{{ s.n }}</div>
        <div class="l">{{ s.label }}</div>
      </div>
    </section>

    <!-- Features -->
    <section id="features" class="lp-section">
      <p class="marker" style="margin-bottom:14px">Why Almirah</p>
      <h2 class="lp-h2">Not a vault. A memory for your paperwork.</h2>
      <div class="lp-feat">
        <div v-for="f in features" :key="f.k" class="lp-feat-item">
          <span class="k">{{ f.k }}</span>
          <h3>{{ f.h }}</h3>
          <p>{{ f.p }}</p>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section id="how" class="lp-section">
      <p class="marker" style="margin-bottom:14px">How it works</p>
      <h2 class="lp-h2">Three steps. Then it works for you.</h2>
      <div class="lp-steps">
        <div v-for="s in steps" :key="s.n">
          <span class="marker"><b>{{ s.n }}</b></span>
          <h3>{{ s.h }}</h3>
          <p>{{ s.p }}</p>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="lp-section">
      <p class="marker" style="margin-bottom:14px">Questions</p>
      <h2 class="lp-h2">Everything you might ask.</h2>
      <div class="lp-faq">
        <details v-for="f in faqs" :key="f.q">
          <summary>{{ f.q }}<span class="pm" aria-hidden="true"></span></summary>
          <p>{{ f.a }}</p>
        </details>
      </div>
    </section>

    <!-- OSS CTA -->
    <section class="lp-oss">
      <p class="marker" style="margin-bottom:14px;color:var(--gold)">Built in the open</p>
      <h2 class="lp-h2" style="max-width:18ch">Made by people who hate losing paperwork. Come build it with us.</h2>
      <div class="lp-actions" style="justify-content:center;margin-top:24px">
        <a :href="REPO" target="_blank" rel="noopener" class="btn primary">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true" style="margin-right:2px"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.2 1.18a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.18 3.19-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.28 5.69.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>
          Star on GitHub
        </a>
        <a :href="`${REPO}/contribute`" target="_blank" rel="noopener" class="btn ghost">Good first issues</a>
      </div>
    </section>

    <!-- Footer -->
    <footer class="lp-foot">
      <div class="lp-foot-top">
        <div>
          <div class="brand"><span class="name">Almirah</span><span class="ml-sub ml">അലമാര</span></div>
          <p class="muted" style="margin-top:10px;max-width:30ch;font-size:.9rem">A private, local-first home for the documents your family can't afford to lose.</p>
        </div>
        <div class="lp-foot-cols">
          <div>
            <h4>Product</h4>
            <NuxtLink to="/home">Open app</NuxtLink>
            <a href="#features">Features</a>
            <a href="#faq">FAQ</a>
          </div>
          <div>
            <h4>Open source</h4>
            <a :href="REPO" target="_blank" rel="noopener">GitHub</a>
            <a :href="`${REPO}/blob/main/README.md`" target="_blank" rel="noopener">Docs</a>
            <a :href="`${REPO}/blob/main/LICENSE`" target="_blank" rel="noopener">MIT Licence</a>
          </div>
        </div>
      </div>
      <div class="lp-foot-bar">
        <span>© 2026 Almirah · MIT</span>
        <span>India-first · made with care in Kerala 🌴</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.lp { --pad: clamp(20px, 5vw, 72px); color: var(--ink); }

/* Nav */
.lp-nav { position: sticky; top: 0; z-index: 50; display: flex; align-items: baseline; justify-content: space-between; gap: 24px; padding: 18px var(--pad); backdrop-filter: blur(12px); background: color-mix(in srgb, var(--bg) 70%, transparent); border-bottom: 1px solid var(--line); }
.lp-nav .brand { display: flex; align-items: baseline; gap: 9px; text-decoration: none; color: var(--ink); }
.lp-nav .name { font-family: var(--font-display); font-weight: 460; font-size: 1.3rem; letter-spacing: -.02em; }
.lp-nav .ml-sub { font-family: var(--font-ml); font-size: .8rem; color: var(--ink-3); }
.lp-links { display: flex; align-items: center; gap: 22px; }
.lp-links a { text-decoration: none; color: var(--ink-2); font-size: .9rem; font-weight: 600; }
.lp-links a:hover { color: var(--ink); }
.lp-links .gh { display: inline-flex; align-items: center; gap: 6px; }
.lp-cta { background: var(--accent); color: #f4f2ea !important; padding: 9px 16px; border-radius: 999px; }
@media (prefers-color-scheme: dark) { .lp-cta { color: #0f1712 !important; } }
@media (max-width: 640px) { .lp-links a:not(.lp-cta):not(.gh) { display: none; } }

/* Hero with gradient */
.lp-hero {
  text-align: center; padding: clamp(56px, 9vw, 128px) var(--pad) clamp(40px, 6vw, 80px);
  background:
    radial-gradient(60% 55% at 12% -5%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%),
    radial-gradient(55% 50% at 92% 0%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 65%),
    radial-gradient(80% 60% at 50% 120%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 60%),
    var(--bg);
}
.lp-badges { display: inline-flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-bottom: 26px; }
.lp-badges span { font-size: .72rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-2); background: color-mix(in srgb, var(--surface) 70%, transparent); border: 1px solid var(--line-2); padding: 6px 12px; border-radius: 999px; }
.lp-hero h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(2.4rem, 6vw, 4.6rem); line-height: 1.02; letter-spacing: -0.035em; margin: 0 auto; max-width: 16ch; }
.lp-hero h1 em { font-style: italic; color: var(--accent); }
.lp-sub { max-width: 54ch; margin: 24px auto 0; font-size: clamp(1rem, 1.4vw, 1.2rem); color: var(--ink-2); line-height: 1.6; }
.lp-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 30px; }
.lp-actions .btn { min-height: 50px; padding: 0 24px; font-size: .98rem; }
.lp-trust { margin-top: 18px; font-size: .82rem; color: var(--ink-3); letter-spacing: .02em; }

/* Demo placeholder */
.lp-demo { max-width: 940px; margin: 56px auto 0; aspect-ratio: 16/9; border-radius: 16px; border: 1px solid var(--line-2); background: linear-gradient(160deg, color-mix(in srgb, var(--accent) 8%, var(--surface)), var(--surface)); box-shadow: var(--shadow-3); position: relative; overflow: hidden; }
.lp-demo-bar { position: absolute; top: 0; left: 0; right: 0; height: 40px; display: flex; align-items: center; gap: 7px; padding: 0 16px; border-bottom: 1px solid var(--line); }
.lp-demo-bar span { width: 11px; height: 11px; border-radius: 50%; background: var(--line-2); }
.lp-play { position: absolute; inset: 0; margin: auto; width: max-content; height: max-content; display: inline-flex; align-items: center; gap: 12px; background: var(--ink); color: var(--bg); border: 0; padding: 14px 22px 14px 20px; border-radius: 999px; font-weight: 640; box-shadow: var(--shadow-2); }
.lp-play .tri { width: 0; height: 0; border-left: 13px solid currentColor; border-top: 8px solid transparent; border-bottom: 8px solid transparent; }

/* Stats */
.lp-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; padding: clamp(40px,6vw,72px) var(--pad); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); max-width: 1100px; margin: clamp(40px,6vw,80px) auto 0; }
.lp-stats .n { font-family: var(--font-display); font-weight: 440; font-size: clamp(2rem, 4vw, 3rem); letter-spacing: -.03em; }
.lp-stats .l { color: var(--ink-3); font-size: .82rem; letter-spacing: .1em; text-transform: uppercase; margin-top: 4px; }
@media (max-width: 640px) { .lp-stats { grid-template-columns: repeat(2, 1fr); gap: 30px 20px; } }

/* Sections */
.lp-section { max-width: 1080px; margin: 0 auto; padding: clamp(56px,8vw,110px) var(--pad); }
.lp-h2 { font-family: var(--font-display); font-weight: 420; font-size: clamp(1.7rem, 3.4vw, 2.6rem); letter-spacing: -.025em; line-height: 1.1; max-width: 20ch; margin: 0 0 44px; }
.lp-feat { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--line); }
.lp-feat-item { background: var(--surface); padding: 32px; }
.lp-feat-item .k { font-family: var(--font-ui); font-size: .78rem; font-weight: 800; letter-spacing: .14em; color: var(--accent); }
.lp-feat-item h3 { font-family: var(--font-display); font-weight: 460; font-size: 1.4rem; letter-spacing: -.02em; margin: 12px 0 8px; }
.lp-feat-item p { color: var(--ink-2); margin: 0; line-height: 1.6; }
@media (max-width: 720px) { .lp-feat { grid-template-columns: 1fr; } }

.lp-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 34px; }
.lp-steps h3 { font-family: var(--font-display); font-weight: 460; font-size: 1.25rem; margin: 14px 0 8px; letter-spacing: -.02em; }
.lp-steps p { color: var(--ink-2); margin: 0; line-height: 1.6; }
@media (max-width: 720px) { .lp-steps { grid-template-columns: 1fr; gap: 26px; } }

/* FAQ */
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

/* OSS band */
.lp-oss { text-align: center; padding: clamp(64px,9vw,120px) var(--pad); background:
  radial-gradient(60% 120% at 50% 0%, color-mix(in srgb, var(--gold) 14%, transparent), transparent 70%), var(--panel); }
.lp-oss .lp-h2 { margin: 0 auto; }

/* Footer */
.lp-foot { padding: clamp(44px,6vw,72px) var(--pad) 30px; border-top: 1px solid var(--line); }
.lp-foot-top { display: flex; justify-content: space-between; gap: 40px; flex-wrap: wrap; max-width: 1080px; margin: 0 auto; }
.lp-foot .brand { display: flex; align-items: baseline; gap: 9px; }
.lp-foot .name { font-family: var(--font-display); font-weight: 460; font-size: 1.3rem; }
.lp-foot .ml-sub { font-family: var(--font-ml); font-size: .8rem; color: var(--ink-3); }
.lp-foot-cols { display: flex; gap: 56px; }
.lp-foot-cols h4 { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); margin: 0 0 14px; }
.lp-foot-cols a { display: block; text-decoration: none; color: var(--ink-2); font-size: .92rem; margin-bottom: 9px; }
.lp-foot-cols a:hover { color: var(--ink); }
.lp-foot-bar { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; max-width: 1080px; margin: 44px auto 0; padding-top: 20px; border-top: 1px solid var(--line); font-size: .82rem; color: var(--ink-3); }
</style>

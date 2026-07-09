<script setup lang="ts">
import { useRouter } from "vue-router";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { ref } from "vue";
import { LIFE_EVENT_TEMPLATES } from "~/data/templates.india";
import { createEventFromTemplate, createCustomEvent } from "~/lib/repo";
import { eventVisual } from "~/lib/eventVisuals";
import { catColor, catSoft } from "~/lib/categories";
import type { LifeEvent } from "~/lib/model";

const router = useRouter();
const events = useLiveQuery<LifeEvent[]>(() => db.events.toArray(), []);
const customTitle = ref("");

async function start(key: string) {
  const ev = await createEventFromTemplate(key);
  router.push(`/events/${ev.id}`);
}
async function startCustom() {
  if (!customTitle.value.trim()) return;
  const ev = await createCustomEvent(customTitle.value);
  router.push(`/events/${ev.id}`);
}
</script>

<template>
  <div>
    <div class="ev-head">
      <div>
        <p class="marker" v-reveal="0" style="margin-bottom:12px">Life events</p>
        <h1 v-reveal="{ delay: 0.03 }" style="max-width:14ch;margin-bottom:16px">Not folders. Moments.</h1>
        <p v-reveal="{ delay: 0.06 }" class="muted" style="max-width:44ch;font-size:1.05rem">
          Tell Almirah what you're doing. It shows the documents usually needed, links the
          ones you already have, and reveals what's missing.
        </p>
      </div>
      <div v-reveal="{ delay: 0.1 }" class="ev-head-illo"><EventsIllustration /></div>
    </div>

    <section v-if="events.length" style="margin-top:48px" v-reveal="0">
      <p class="marker" style="margin-bottom:18px"><b>01</b> In progress</p>
      <div class="ev-grid">
        <NuxtLink v-for="e in events" :key="e.id" :to="`/events/${e.id}`" class="ev-card"
          :style="{ '--c': catColor(eventVisual(e.templateKey).cat), '--cs': catSoft(eventVisual(e.templateKey).cat) }">
          <span class="ev-ic"><component :is="eventVisual(e.templateKey).icon" :size="24" :stroke-width="1.8" /></span>
          <span class="ev-h">{{ e.title }}</span>
          <span class="ev-go">Continue <span aria-hidden="true">→</span></span>
        </NuxtLink>
      </div>
    </section>

    <section style="margin-top:48px" v-reveal="0">
      <p class="marker" style="margin-bottom:18px"><b>{{ events.length ? "02" : "01" }}</b> Create your own</p>
      <div class="ev-custom">
        <input v-model="customTitle" placeholder="Name your own event, e.g. Renew work visa, Wedding, Start a business"
          @keydown.enter="startCustom" />
        <button class="btn primary" :disabled="!customTitle.trim()" @click="startCustom">Create</button>
      </div>
    </section>

    <section style="margin-top:44px" v-reveal="0">
      <p class="marker" style="margin-bottom:18px"><b>{{ events.length ? "03" : "02" }}</b> Or start from a playbook</p>
      <div class="ev-grid">
        <button v-for="(t, i) in LIFE_EVENT_TEMPLATES" :key="t.key" class="ev-card"
          v-reveal="{ delay: 0.05 + i * 0.04 }"
          :style="{ '--c': catColor(eventVisual(t.key).cat), '--cs': catSoft(eventVisual(t.key).cat) }"
          @click="start(t.key)">
          <span class="ev-ic"><component :is="eventVisual(t.key).icon" :size="24" :stroke-width="1.8" /></span>
          <span class="ev-h">{{ t.label }}</span>
          <span class="ev-p">{{ t.description }}</span>
          <span class="ev-go">Start <span aria-hidden="true">→</span></span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ev-custom { display: flex; gap: 12px; max-width: 620px; }
.ev-custom input { flex: 1; }
@media (max-width: 520px) { .ev-custom { flex-direction: column; } }

.ev-head { display: flex; align-items: center; justify-content: space-between; gap: 32px; }
.ev-head-illo { flex: 0 0 auto; }
@media (max-width: 820px) { .ev-head-illo { display: none; } }

.ev-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.ev-card {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  text-align: left; text-decoration: none; color: inherit; cursor: pointer;
  padding: 22px; border-radius: 18px; border: 1px solid var(--line-2);
  background: var(--surface); position: relative; overflow: hidden;
  transition: transform .25s var(--ease), box-shadow .25s var(--ease), border-color .25s var(--ease);
}
.ev-card::before { content: ""; position: absolute; inset: 0; background: var(--cs); opacity: 0; transition: opacity .25s var(--ease); }
.ev-card > * { position: relative; z-index: 1; }
.ev-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-2); border-color: var(--c); }
.ev-card:hover::before { opacity: .5; }
.ev-ic { width: 48px; height: 48px; border-radius: 13px; display: grid; place-items: center; background: var(--cs); color: var(--c); margin-bottom: 6px; }
.ev-h { font-family: var(--font-display); font-weight: 480; font-size: 1.25rem; letter-spacing: -.02em; }
.ev-p { color: var(--ink-2); font-size: .92rem; line-height: 1.5; }
.ev-status { font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: var(--c); font-weight: 700; }
.ev-go { margin-top: 6px; font-weight: 650; font-size: .9rem; color: var(--c); }
</style>

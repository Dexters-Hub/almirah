<script setup lang="ts">
import { useRouter } from "vue-router";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { LIFE_EVENT_TEMPLATES } from "~/data/templates.india";
import { createEventFromTemplate } from "~/lib/repo";
import type { LifeEvent } from "~/lib/model";

const router = useRouter();
const events = useLiveQuery<LifeEvent[]>(() => db.events.toArray(), []);

async function start(key: string) {
  const ev = await createEventFromTemplate(key);
  router.push(`/events/${ev.id}`);
}
</script>

<template>
  <div class="stack-lg">
    <div v-reveal="0">
      <p class="eyebrow">Not folders — moments</p>
      <h1 style="margin:0">Life events</h1>
      <p class="muted" style="margin:8px 0 0">
        Tell Almirah what you're doing. It shows the documents usually needed,
        links the ones you already have, and reveals what's missing.
      </p>
    </div>

    <section v-if="events.length" class="stack" v-reveal="1">
      <h2 style="margin:0">In progress</h2>
      <NuxtLink v-for="(e, i) in events" :key="e.id" :to="`/events/${e.id}`"
        class="tile" v-reveal="{ delay: 0.05 + i * 0.05 }">
        <span class="medallion" aria-hidden="true">✨</span>
        <span class="grow"><span class="title">{{ e.title }}</span></span>
        <span class="badge neutral"><span class="dot"></span>{{ e.status }}</span>
      </NuxtLink>
    </section>

    <section class="stack" v-reveal="2">
      <h2 style="margin:0">Start something</h2>
      <div class="grid">
        <button v-for="(t, i) in LIFE_EVENT_TEMPLATES" :key="t.key"
          class="card" style="flex-direction:column;align-items:flex-start;text-align:left;gap:10px;min-height:auto;padding:18px;border-radius:var(--r)"
          v-reveal="{ delay: 0.1 + i * 0.05 }" @click="start(t.key)">
          <span class="medallion" aria-hidden="true">{{ t.emoji }}</span>
          <strong style="font-family:var(--font-display);font-size:1.05rem">{{ t.label }}</strong>
          <span class="muted" style="font-size:0.88rem;font-weight:400">{{ t.description }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

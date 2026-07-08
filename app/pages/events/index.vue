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
  <div class="stack">
    <h1>Life events</h1>
    <p class="muted">
      Pick what you're doing. Almirah shows the documents usually needed — then you
      link the ones you already have and see what's missing.
    </p>

    <section v-if="events.length" class="stack">
      <h2>In progress</h2>
      <ul class="stack" style="list-style:none;padding:0;margin:0">
        <li v-for="e in events" :key="e.id">
          <NuxtLink :to="`/events/${e.id}`" class="spread card" style="text-decoration:none;color:inherit">
            <strong>{{ e.title }}</strong>
            <span class="badge neutral">{{ e.status }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <h2>Start something</h2>
    <div class="grid">
      <button v-for="t in LIFE_EVENT_TEMPLATES" :key="t.key" class="card stack"
        style="text-align:left;align-items:flex-start;min-height:auto" @click="start(t.key)">
        <span class="doc-emoji" aria-hidden="true">{{ t.emoji }}</span>
        <strong>{{ t.label }}</strong>
        <span class="muted" style="font-size:0.9rem">{{ t.description }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { LIFE_EVENT_TEMPLATES } from "~/data/templates.india";
import { createEventFromTemplate } from "~/lib/repo";
import type { LifeEvent } from "~/lib/model";

const router = useRouter();
const events = useLiveQuery<LifeEvent[]>(() => db.events.toArray(), []);
const pad = (n: number) => String(n + 1).padStart(2, "0");

async function start(key: string) {
  const ev = await createEventFromTemplate(key);
  router.push(`/events/${ev.id}`);
}
</script>

<template>
  <div>
    <p class="marker" v-reveal="0" style="margin-bottom:12px">Life events</p>
    <h1 v-reveal="{ delay: 0.03 }" style="max-width:15ch;margin-bottom:16px">Not folders — moments.</h1>
    <p v-reveal="{ delay: 0.06 }" class="muted" style="max-width:48ch;font-size:1.05rem">
      Tell Almirah what you're doing. It shows the documents usually needed, links the
      ones you already have, and reveals what's missing.
    </p>

    <section v-if="events.length" style="margin-top:52px" v-reveal="0">
      <p class="marker" style="margin-bottom:16px"><b>01</b> In progress</p>
      <div class="index">
        <NuxtLink v-for="(e, i) in events" :key="e.id" :to="`/events/${e.id}`" class="index-row">
          <span class="num">{{ pad(i) }}</span>
          <span class="name">{{ e.title }}</span>
          <span class="cat">{{ e.status }}</span>
          <span class="muted" aria-hidden="true">→</span>
        </NuxtLink>
      </div>
    </section>

    <section style="margin-top:52px" v-reveal="0">
      <p class="marker" style="margin-bottom:16px"><b>{{ events.length ? "02" : "01" }}</b> Start something</p>
      <div class="index">
        <button v-for="t in LIFE_EVENT_TEMPLATES" :key="t.key" class="index-row ev-start" @click="start(t.key)">
          <span class="num" aria-hidden="true">+</span>
          <span>
            <span class="name" style="display:block">{{ t.label }}</span>
            <span class="muted" style="font-size:.9rem">{{ t.description }}</span>
          </span>
          <span></span>
          <span class="muted" aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ev-start { width: 100%; background: none; border: 0; border-bottom: 1px solid var(--line); text-align: left; align-items: start; }
.ev-start:hover { border-color: var(--line); }
</style>

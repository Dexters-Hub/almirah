<script setup lang="ts">
import { computed } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { EVENT_ICON } from "~/lib/icons";
import type { LifeEvent } from "~/lib/model";
import { format, parseISO, isBefore } from "date-fns";

const { t } = useI18n();
const events = useLiveQuery<LifeEvent[]>(() => db.events.toArray(), []);

interface Stop {
  id: string; date: Date; title: string; sub: string;
  icon: any; route: string; tone: "event";
}

// The timeline is life events only — renewals live in their own section.
const stops = computed<Stop[]>(() =>
  events.value
    .filter((e) => e.date)
    .map((e) => ({
      id: "e" + e.id, date: parseISO(e.date!), title: e.title, sub: t("timeline.lifeEvent"),
      icon: EVENT_ICON, route: `/events/${e.id}`, tone: "event" as const,
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime()),
);
const todayIdx = computed(() => {
  const now = new Date();
  const i = stops.value.findIndex((s) => !isBefore(s.date, now));
  return i === -1 ? stops.value.length : i;
});
const undated = computed(() => events.value.filter((e) => !e.date));
</script>

<template>
  <div>
    <div v-if="undated.length" class="row" style="margin-bottom:20px;gap:8px">
      <span class="faint" style="font-size:.8rem">{{ $t("timeline.undated") }}:</span>
      <NuxtLink v-for="e in undated" :key="e.id" :to="`/events/${e.id}`" class="badge neutral" style="text-decoration:none">{{ e.title }}</NuxtLink>
    </div>

    <ol v-if="stops.length" class="vt">
      <template v-for="(s, i) in stops" :key="s.id">
        <li v-if="i === todayIdx" class="vt-now"><span class="vt-node now" aria-hidden="true" /><span class="vt-today">{{ $t("timeline.today") }}</span></li>
        <li class="vt-item" v-reveal="{ delay: Math.min(i * 0.04, 0.2) }">
          <span class="vt-node" :class="s.tone" aria-hidden="true"><component :is="s.icon" :size="15" :stroke-width="1.8" /></span>
          <NuxtLink :to="s.route" class="vt-card">
            <span class="vt-date">{{ format(s.date, "MMM yyyy") }}</span>
            <span class="vt-title">{{ s.title }}</span>
            <span class="vt-sub">{{ s.sub }}</span>
          </NuxtLink>
        </li>
      </template>
      <li v-if="todayIdx === stops.length" class="vt-now"><span class="vt-node now" aria-hidden="true" /><span class="vt-today">{{ $t("timeline.today") }}</span></li>
    </ol>
    <p v-else class="muted">{{ $t("timeline.empty") }}</p>
  </div>
</template>

<style scoped>
.vt { list-style: none; margin: 0; padding: 0; position: relative; }
.vt::before { content: ""; position: absolute; left: 15px; top: 6px; bottom: 6px; width: 1.5px; background: var(--line-2); }
.vt-item, .vt-now { position: relative; display: flex; gap: 20px; align-items: flex-start; padding: 0 0 26px 0; }
.vt-node { position: relative; z-index: 1; width: 32px; height: 32px; flex: 0 0 32px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); border: 1.5px solid var(--line-2); color: var(--ink-2); }
.vt-node.event { background: var(--accent); border-color: var(--accent); color: #f4f2ea; }
.vt-node.exp { border-color: var(--danger); color: var(--danger); }
.vt-node.soon { border-color: var(--warn); color: var(--warn); }
.vt-node.now { width: 13px; height: 13px; flex-basis: 13px; margin-left: 10px; background: var(--accent); border: 3px solid var(--bg); box-shadow: 0 0 0 1.5px var(--accent); }
.vt-now { align-items: center; padding-bottom: 26px; }
.vt-today { font-size: .74rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); }
.vt-card { display: grid; text-decoration: none; color: inherit; padding: 2px 0; }
.vt-date { font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
.vt-title { font-family: var(--font-display); font-weight: 460; font-size: 1.2rem; letter-spacing: -.01em; margin: 1px 0; transition: color .2s var(--ease); }
.vt-card:hover .vt-title { color: var(--accent); }
.vt-sub { color: var(--ink-2); font-size: .88rem; }
</style>

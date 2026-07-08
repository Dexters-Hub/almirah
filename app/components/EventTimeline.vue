<script setup lang="ts">
import { computed } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { expiryState } from "~/lib/lifecycle";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { Document, LifeEvent } from "~/lib/model";
import { format, parseISO, isBefore } from "date-fns";

const events = useLiveQuery<LifeEvent[]>(() => db.events.toArray(), []);
const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);

interface Stop {
  id: string;
  date: Date;
  title: string;
  sub: string;
  emoji: string;
  route: string;
  tone: "event" | "ok" | "soon" | "exp";
}

const stops = computed<Stop[]>(() => {
  const items: Stop[] = [];
  for (const e of events.value) {
    if (!e.date) continue;
    items.push({
      id: "e" + e.id, date: parseISO(e.date), title: e.title, sub: "Life event",
      emoji: "✨", route: `/events/${e.id}`, tone: "event",
    });
  }
  for (const d of docs.value) {
    if (!d.expiryDate) continue;
    const s = expiryState(d);
    items.push({
      id: "d" + d.id, date: parseISO(d.expiryDate), title: d.title,
      sub: s.status === "expired" ? "Expired" : "Renew by",
      emoji: DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄", route: `/documents/${d.id}`,
      tone: s.status === "expired" ? "exp" : s.status === "expiring" ? "soon" : "ok",
    });
  }
  return items.sort((a, b) => a.date.getTime() - b.date.getTime());
});

// Index where "today" falls, to place the Now marker between stops.
const todayIdx = computed(() => {
  const now = new Date();
  const i = stops.value.findIndex((s) => !isBefore(s.date, now));
  return i === -1 ? stops.value.length : i;
});

const undatedEvents = computed(() => events.value.filter((e) => !e.date));
</script>

<template>
  <div class="card card-lg" v-reveal="1">
    <div class="spread" style="margin-bottom:6px">
      <div>
        <p class="eyebrow">Your timeline</p>
        <h2 style="margin:0">What's coming up</h2>
      </div>
      <NuxtLink class="btn ghost sm" to="/events">All events →</NuxtLink>
    </div>

    <div v-if="undatedEvents.length" class="row" style="margin:6px 0 14px">
      <span class="faint" style="font-size:.82rem">Planned:</span>
      <NuxtLink v-for="e in undatedEvents" :key="e.id" :to="`/events/${e.id}`" class="badge neutral" style="text-decoration:none">
        ✨ {{ e.title }}
      </NuxtLink>
    </div>

    <div v-if="stops.length" class="tl-scroll">
      <div class="tl-line" />
      <div class="tl-stops">
        <template v-for="(s, i) in stops" :key="s.id">
          <span v-if="i === todayIdx" class="tl-now" aria-hidden="true"><span>Today</span></span>
          <NuxtLink :to="s.route" class="tl-stop" :class="s.tone">
            <span class="tl-date">{{ format(s.date, "MMM yyyy") }}</span>
            <span class="tl-dot" aria-hidden="true" />
            <span class="tl-card">
              <span class="em" aria-hidden="true">{{ s.emoji }}</span>
              <span class="tl-txt"><b>{{ s.title }}</b><small>{{ s.sub }}</small></span>
            </span>
          </NuxtLink>
        </template>
        <span v-if="todayIdx === stops.length" class="tl-now" aria-hidden="true"><span>Today</span></span>
      </div>
    </div>
    <p v-else class="muted" style="margin:8px 0 0">
      No dated items yet. Add a document with an expiry date, or give a life event a date, and it appears here.
    </p>
  </div>
</template>

<style scoped>
.tl-scroll { position: relative; overflow-x: auto; overflow-y: hidden; padding: 10px 2px 6px; scrollbar-width: thin; }
.tl-line { position: absolute; left: 0; right: 0; top: 52px; height: 2px; background: var(--line-2); }
.tl-stops { display: flex; align-items: flex-start; gap: 14px; min-width: min-content; position: relative; }
.tl-stop { flex: 0 0 176px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-decoration: none; color: inherit; }
.tl-date { font-size: .74rem; font-weight: 700; letter-spacing: .04em; color: var(--ink-3); text-transform: uppercase; height: 20px; }
.tl-dot { width: 15px; height: 15px; border-radius: 50%; background: var(--surface); border: 3px solid var(--ink-3); position: relative; z-index: 1; }
.tl-stop.event .tl-dot { border-color: var(--accent); background: var(--accent); }
.tl-stop.ok .tl-dot { border-color: var(--ok); }
.tl-stop.soon .tl-dot { border-color: var(--warn); }
.tl-stop.exp .tl-dot { border-color: var(--danger); background: var(--danger); }
.tl-card { display: flex; align-items: center; gap: 9px; width: 100%; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; transition: transform .16s, box-shadow .16s, border-color .16s; }
.tl-stop:hover .tl-card { transform: translateY(-3px); box-shadow: var(--shadow-2); border-color: var(--line-2); }
.tl-card .em { font-size: 1.2rem; }
.tl-txt { display: flex; flex-direction: column; min-width: 0; }
.tl-txt b { font-size: .9rem; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tl-txt small { color: var(--ink-3); font-size: .76rem; }
.tl-now { flex: 0 0 2px; align-self: stretch; background: var(--accent); position: relative; margin: 0 6px; border-radius: 2px; }
.tl-now span { position: absolute; top: 32px; left: 50%; transform: translateX(-50%); font-size: .66rem; font-weight: 800; color: #fff; background: var(--accent); padding: 1px 7px; border-radius: 999px; white-space: nowrap; }
</style>

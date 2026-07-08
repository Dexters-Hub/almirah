<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "~/lib/db";
import { link } from "~/lib/repo";
import { LIFE_EVENT_TEMPLATE_MAP, DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { LifeEvent, Document, Link } from "~/lib/model";
import { useToast } from "~/composables/useToast";
import { buildGraph, type GraphData } from "~/lib/graph";

const route = useRoute();
const router = useRouter();
const { toast } = useToast();
const eventId = computed(() => route.params.id as string);

const event = ref<LifeEvent | null>(null);
const docs = ref<Document[]>([]);
const edges = ref<Link[]>([]);
const graph = ref<GraphData>({ nodes: [], links: [] });
const refresh = ref(0);

watchEffect(async () => {
  refresh.value;
  event.value = (await db.events.get(eventId.value)) ?? null;
  docs.value = await db.documents.toArray();
  edges.value = await db.links.where("[to+role]").equals([eventId.value, "required_for"]).toArray();
  graph.value = await buildGraph(eventId.value);
});

async function setDate(e: Event) {
  const value = (e.target as HTMLInputElement).value || undefined;
  await db.events.update(eventId.value, { date: value, updatedAt: new Date().toISOString() });
  toast(value ? "Added to your timeline" : "Date cleared");
  refresh.value++;
}

const template = computed(() =>
  event.value?.templateKey ? LIFE_EVENT_TEMPLATE_MAP[event.value.templateKey] : undefined,
);
const checklist = computed(() => {
  const attachedDocIds = new Set(edges.value.map((e) => e.from));
  return (template.value?.requires ?? []).map((typeKey) => {
    const type = DOCUMENT_TYPE_MAP[typeKey];
    const candidates = docs.value.filter((d) => d.typeKey === typeKey);
    const attached = candidates.find((d) => attachedDocIds.has(d.id));
    return { typeKey, type, candidates, attached };
  });
});
const readyCount = computed(() => checklist.value.filter((c) => c.attached).length);
const total = computed(() => checklist.value.length);
const done = computed(() => total.value > 0 && readyCount.value === total.value);

async function attach(docId: string, label?: string) {
  await link(docId, "document", eventId.value, "event", "required_for");
  toast(`${label ?? "Document"} linked`);
  refresh.value++;
}
async function remove() {
  if (!confirm("Delete this life event? Your documents themselves are kept.")) return;
  await db.transaction("rw", db.events, db.links, async () => {
    await db.links.where("to").equals(eventId.value).delete();
    await db.events.delete(eventId.value);
  });
  router.push("/events");
}
</script>

<template>
  <div v-if="event" class="stack-lg">
    <div class="spread" v-reveal="0" style="align-items:flex-start">
      <div>
        <p class="eyebrow">Life event</p>
        <h1 style="margin:0">{{ event.title }}</h1>
        <p v-if="template" class="muted" style="margin:8px 0 0">{{ template.description }}</p>
      </div>
      <div>
        <label for="ev-date" class="sr-only">Event date</label>
        <input id="ev-date" type="date" :value="event.date ?? ''" @change="setDate"
          style="max-width:180px" title="Set a date to place this on your timeline" />
      </div>
    </div>

    <!-- Progress hero with the animated ring. -->
    <section class="hero row" v-reveal="1" style="gap:20px;align-items:center">
      <ProgressRing :value="readyCount" :max="total" :size="104" />
      <div>
        <p class="eyebrow">{{ done ? "Ready to go" : "Getting there" }}</p>
        <div style="font-family:var(--font-display);font-weight:500;font-size:1.25rem">
          {{ done ? "You have everything." : total ? `${total - readyCount} still to gather` : "No checklist yet" }}
        </div>
      </div>
    </section>

    <section class="stack" aria-label="Required documents" v-reveal="2">
      <h2 style="margin:0">Documents needed</h2>
      <div v-for="(c, i) in checklist" :key="c.typeKey" class="card stack" v-reveal="{ delay: 0.1 + i * 0.05 }">
        <div class="row" style="gap:14px">
          <span class="medallion" aria-hidden="true">{{ c.type?.emoji }}</span>
          <strong class="grow" style="font-family:var(--font-display);font-size:1.05rem">{{ c.type?.label }}</strong>
          <span class="badge" :class="c.attached ? 'ok' : 'danger'">
            <span class="dot"></span>{{ c.attached ? "Ready" : "Missing" }}
          </span>
        </div>
        <NuxtLink v-if="c.attached" :to="`/documents/${c.attached.id}`" class="muted" style="font-size:0.9rem">
          Linked: {{ c.attached.title }} →
        </NuxtLink>
        <template v-else>
          <div v-if="c.candidates.length" class="row">
            <span class="muted" style="font-size:0.9rem">You already have:</span>
            <button v-for="d in c.candidates" :key="d.id" class="primary sm"
              @click="attach(d.id, c.type?.label)">Link “{{ d.title }}”</button>
          </div>
          <NuxtLink v-else class="btn ghost sm" style="align-self:flex-start" :to="`/documents/new`">
            ＋ Add your {{ c.type?.label }}
          </NuxtLink>
        </template>
      </div>
    </section>

    <!-- The documents used, as a focused mini-graph. -->
    <section v-if="graph.nodes.length > 1" class="card card-lg" v-reveal="3">
      <div class="spread" style="margin-bottom:10px">
        <div><p class="eyebrow">Documents used</p><h2 style="margin:0">This event's web</h2></div>
        <NuxtLink class="btn ghost sm" to="/map">Full map →</NuxtLink>
      </div>
      <div class="graph-shell"><GraphView :data="graph" height="320px" /></div>
    </section>

    <div v-if="template?.produces?.length" class="card" v-reveal="4"
      style="background:var(--panel);border-color:transparent">
      <h3 style="margin-top:0">🎁 This usually produces</h3>
      <p style="margin:0;color:var(--warn)">
        {{ template.produces.map((k) => DOCUMENT_TYPE_MAP[k]?.label).filter(Boolean).join(", ") }}
        — add these once you receive them.
      </p>
    </div>

    <button class="link-btn" @click="remove" v-reveal="5">Delete event</button>
  </div>
  <div v-else class="empty card card-lg"><div class="art">🤷</div><p class="muted">Event not found.</p></div>
</template>

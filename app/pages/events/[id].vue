<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "~/lib/db";
import { link } from "~/lib/repo";
import { LIFE_EVENT_TEMPLATE_MAP, DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { LifeEvent, Document, Link } from "~/lib/model";
import { useToast } from "~/composables/useToast";
import { eventRemark } from "~/lib/remarks";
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
const evRemark = computed(() => eventRemark(event.value?.templateKey));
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

// Custom (template-less) events: attach any document freely.
const linkDocId = ref("");
const attachedDocs = computed(() => {
  const ids = new Set(edges.value.map((e) => e.from));
  return docs.value.filter((d) => ids.has(d.id));
});
const unattached = computed(() => {
  const ids = new Set(edges.value.map((e) => e.from));
  return docs.value.filter((d) => !ids.has(d.id));
});

async function attach(docId: string, label?: string) {
  await link(docId, "document", eventId.value, "event", "required_for");
  toast(`${label ?? "Document"} linked`);
  refresh.value++;
}
async function attachSelected() {
  if (!linkDocId.value) return;
  const d = docs.value.find((x) => x.id === linkDocId.value);
  await attach(linkDocId.value, d?.title);
  linkDocId.value = "";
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
  <div v-if="event">
    <div class="spread" v-reveal="0" style="align-items:flex-start;gap:20px">
      <div>
        <p class="marker" style="margin-bottom:10px">Life event</p>
        <h1 style="margin:0;max-width:16ch">{{ event.title }}</h1>
        <p v-if="template" class="muted" style="margin:10px 0 0;max-width:42ch">{{ template.description }}</p>
        <p v-if="evRemark" class="muted" style="margin:8px 0 0;font-family:var(--font-display);font-style:italic;font-size:1.05rem;max-width:42ch">“{{ evRemark }}”</p>
      </div>
      <label style="font-size:.8rem;color:var(--ink-3)">
        <span class="marker" style="display:block;margin-bottom:6px">Date</span>
        <input type="date" :value="event.date ?? ''" @change="setDate" style="max-width:170px" />
      </label>
    </div>

    <!-- Progress, one quiet typographic block (template events only) -->
    <section v-if="template" class="row" v-reveal="{ delay: 0.05 }" style="gap:26px;align-items:center;margin-top:44px">
      <ProgressRing :value="readyCount" :max="total" :size="92" />
      <div>
        <p class="marker" style="margin-bottom:4px">{{ done ? "Ready to go" : "Getting there" }}</p>
        <div style="font-family:var(--font-display);font-weight:440;font-size:1.6rem;letter-spacing:-.02em">
          {{ done ? "You have everything." : total ? `${total - readyCount} still to gather` : "No checklist yet" }}
        </div>
      </div>
    </section>

    <!-- Custom event: free-form document attaching -->
    <section v-if="!template" v-reveal="{ delay: 0.08 }" style="margin-top:44px">
      <p class="marker" style="margin-bottom:16px"><b>01</b> Documents</p>
      <div v-if="attachedDocs.length" class="index">
        <NuxtLink v-for="d in attachedDocs" :key="d.id" :to="`/documents/${d.id}`" class="ck-row" style="grid-template-columns:1fr auto">
          <span class="name" style="font-family:var(--font-display);font-weight:440;font-size:1.1rem">{{ d.title }}</span>
          <span class="cat">{{ DOCUMENT_TYPE_MAP[d.typeKey]?.label }}</span>
        </NuxtLink>
      </div>
      <p v-else class="muted" style="margin:0">No documents linked yet. Attach the ones this event needs.</p>
      <div class="row" style="margin-top:16px">
        <select v-model="linkDocId" aria-label="Link a document" style="flex:1;min-width:200px;max-width:360px">
          <option value="">Link a document…</option>
          <option v-for="d in unattached" :key="d.id" :value="d.id">{{ d.title }}</option>
        </select>
        <button class="primary sm" :disabled="!linkDocId" @click="attachSelected">Link</button>
        <NuxtLink v-if="!docs.length" class="btn ghost sm" to="/documents/new">Add a document first</NuxtLink>
      </div>
    </section>

    <!-- Template event: the preset checklist -->
    <section v-else aria-label="Required documents" v-reveal="{ delay: 0.08 }" style="margin-top:44px">
      <p class="marker" style="margin-bottom:16px"><b>01</b> Documents needed</p>
      <div class="index">
        <div v-for="c in checklist" :key="c.typeKey" class="ck-row">
          <span class="dot-mark" :class="c.attached ? 'on' : 'off'" aria-hidden="true"></span>
          <span class="name" style="font-family:var(--font-display);font-weight:440;font-size:1.1rem">{{ c.type?.label }}</span>
          <span v-if="c.attached" class="muted" style="font-size:.88rem">
            <NuxtLink :to="`/documents/${c.attached.id}`">{{ c.attached.title }} →</NuxtLink>
          </span>
          <span v-else-if="c.candidates.length" class="row" style="gap:8px">
            <button v-for="d in c.candidates" :key="d.id" class="btn sm" @click="attach(d.id, c.type?.label)">Link {{ d.title }}</button>
          </span>
          <NuxtLink v-else class="muted" style="font-size:.88rem" :to="`/documents/new`">Add it →</NuxtLink>
          <span class="cat" :style="{ color: c.attached ? 'var(--ok)' : 'var(--ink-3)' }">{{ c.attached ? "Ready" : "Missing" }}</span>
        </div>
      </div>
    </section>

    <section v-if="graph.nodes.length > 1" v-reveal="{ delay: 0.1 }" style="margin-top:44px">
      <div class="spread" style="margin-bottom:16px">
        <p class="marker"><b>02</b> Documents used</p>
        <NuxtLink to="/map" style="font-size:.8rem;font-weight:640;letter-spacing:.04em;text-transform:uppercase">Full map →</NuxtLink>
      </div>
      <div class="graph-shell"><GraphView :data="graph" height="340px" /></div>
    </section>

    <p v-if="template?.produces?.length" class="muted" v-reveal="{ delay: 0.12 }" style="margin-top:36px;max-width:52ch">
      <span class="marker" style="display:block;margin-bottom:6px">Usually produces</span>
      {{ template.produces.map((k) => DOCUMENT_TYPE_MAP[k]?.label).filter(Boolean).join(", ") }}
     , add these once you receive them.
    </p>

    <button class="link-btn" @click="remove" style="margin-top:32px">Delete event</button>
  </div>
  <p v-else class="muted">Event not found.</p>
</template>

<style scoped>
.ck-row { display: grid; grid-template-columns: 16px 1fr auto auto; align-items: center; gap: 16px; padding: 15px 8px; border-bottom: 1px solid var(--line); }
.dot-mark { width: 9px; height: 9px; border-radius: 50%; }
.dot-mark.on { background: var(--ok); }
.dot-mark.off { background: transparent; border: 1.5px solid var(--line-2); }
.ck-row .cat { font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; }
@media (max-width: 640px) { .ck-row { grid-template-columns: 14px 1fr; } .ck-row .cat { display: none; } }
</style>

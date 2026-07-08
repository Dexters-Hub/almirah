<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { expiryState, urgencyRank } from "~/lib/lifecycle";
import { buildGraph, type GraphData } from "~/lib/graph";
import type { Document } from "~/lib/model";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";

const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);
const attention = computed(() =>
  docs.value
    .map((d) => ({ doc: d, state: expiryState(d) }))
    .filter((x) => x.state.status === "expired" || x.state.status === "expiring")
    .sort((a, b) => urgencyRank(a.state) - urgencyRank(b.state)),
);
const emoji = (d: Document) => DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄";
const greeting = computed(() => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
});

const graph = ref<GraphData>({ nodes: [], links: [] });
const graphReady = ref(false);
onMounted(async () => {
  graph.value = await buildGraph();
  graphReady.value = true;
});
const hasDocs = computed(() => docs.value.length > 0);
</script>

<template>
  <div class="stack-lg">
    <div v-reveal="0">
      <p class="eyebrow">{{ greeting }}</p>
      <h1 style="margin:0">Your almirah, at a glance</h1>
      <p class="muted" style="margin:8px 0 0;font-size:1.05rem;max-width:52ch">
        Everything important — and how it all connects. On your device, and nowhere else.
      </p>
    </div>

    <!-- Slim attention strip -->
    <NuxtLink v-if="attention.length" to="/documents"
      class="tile" v-reveal="1">
      <span class="badge warn" style="padding:6px"><span class="dot"></span></span>
      <span class="grow">
        <span class="title">{{ attention.length }} {{ attention.length === 1 ? "document needs" : "documents need" }} renewing soon</span><br />
        <span class="sub">{{ attention.slice(0, 3).map((x) => x.doc.title).join(", ") }}</span>
      </span>
      <ExpiryBadge :doc="attention[0].doc" />
    </NuxtLink>

    <!-- Empty onboarding -->
    <div v-if="!hasDocs" class="empty card card-lg" v-reveal="1">
      <div class="art" aria-hidden="true">🗄️</div>
      <h2>Your almirah is empty</h2>
      <p class="muted" style="max-width:44ch;margin-inline:auto">
        Add one document — even just a name and an expiry date — and Almirah starts
        watching it, placing it on your timeline, and weaving it into your map.
      </p>
      <NuxtLink class="btn primary" to="/documents/new" style="margin-top:8px">＋ Add your first document</NuxtLink>
    </div>

    <template v-else>
      <!-- The timeline is the spine of the app -->
      <EventTimeline />

      <!-- Live Obsidian-style graph preview -->
      <div class="card card-lg" v-reveal="2">
        <div class="spread" style="margin-bottom:12px">
          <div>
            <p class="eyebrow">The web of your life</p>
            <h2 style="margin:0">How everything connects</h2>
          </div>
          <NuxtLink class="btn ghost sm" to="/map">Open full map →</NuxtLink>
        </div>
        <div v-if="graphReady && graph.nodes.length" class="graph-shell">
          <GraphView :data="graph" height="380px" />
        </div>
        <p v-else-if="graphReady" class="muted" style="margin:0">
          Link a document to a life event and the web starts forming.
          <NuxtLink to="/events">Start an event →</NuxtLink>
        </p>
      </div>
    </template>
  </div>
</template>

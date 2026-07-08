<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { expiryState, urgencyRank } from "~/lib/lifecycle";
import { buildGraph, type GraphData } from "~/lib/graph";
import type { Document } from "~/lib/model";

const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);
const attention = computed(() =>
  docs.value
    .map((d) => ({ doc: d, state: expiryState(d) }))
    .filter((x) => x.state.status === "expired" || x.state.status === "expiring")
    .sort((a, b) => urgencyRank(a.state) - urgencyRank(b.state)),
);
const hasDocs = computed(() => docs.value.length > 0);

const graph = ref<GraphData>({ nodes: [], links: [] });
const graphReady = ref(false);
onMounted(async () => {
  graph.value = await buildGraph();
  graphReady.value = true;
});
</script>

<template>
  <div>
    <!-- Hero — type is the design -->
    <section v-reveal="0" style="max-width:18ch;margin-bottom:12px">
      <p class="marker"><b>01</b> Your almirah</p>
    </section>
    <h1 v-reveal="{ delay: 0.04 }" style="max-width:16ch;margin-bottom:20px">
      Everything important, and how it holds together.
    </h1>
    <p v-reveal="{ delay: 0.08 }" class="muted" style="max-width:46ch;font-size:1.1rem;margin-bottom:8px">
      A quiet, private record of your documents — what they're for, when they lapse,
      and every life event that leans on them. On this device, nowhere else.
    </p>

    <NuxtLink v-if="attention.length" to="/documents" v-reveal="{ delay: 0.12 }"
      style="display:inline-flex;align-items:center;gap:10px;margin-top:14px;color:var(--warn);font-weight:640;text-decoration:none">
      <span style="width:7px;height:7px;border-radius:50%;background:var(--warn);display:inline-block"></span>
      {{ attention.length }} {{ attention.length === 1 ? "document needs" : "documents need" }} renewing soon →
    </NuxtLink>

    <template v-if="hasDocs">
      <!-- 02 — Timeline -->
      <section style="margin-top:64px">
        <p class="marker" v-reveal="0" style="margin-bottom:20px"><b>02</b> Coming up</p>
        <EventTimeline />
      </section>

      <!-- 03 — The web -->
      <section style="margin-top:64px">
        <div class="spread" v-reveal="0" style="margin-bottom:20px">
          <p class="marker"><b>03</b> The web of your life</p>
          <NuxtLink to="/map" style="font-size:.82rem;font-weight:640;letter-spacing:.04em;text-transform:uppercase">Open full map →</NuxtLink>
        </div>
        <div v-if="graphReady && graph.nodes.length" class="graph-shell" v-reveal="{ delay: 0.05 }">
          <GraphView :data="graph" height="440px" />
        </div>
        <p v-else-if="graphReady" class="muted">
          Link a document to a life event and the web starts forming. <NuxtLink to="/events">Start an event →</NuxtLink>
        </p>
      </section>
    </template>

    <div v-else v-reveal="{ delay: 0.16 }" style="margin-top:48px">
      <NuxtLink class="btn primary" to="/documents/new">Add your first document</NuxtLink>
    </div>
  </div>
</template>

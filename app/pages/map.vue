<script setup lang="ts">
import { ref, onMounted } from "vue";
import { buildGraph, type GraphData } from "~/lib/graph";

const data = ref<GraphData>({ nodes: [], links: [] });
const ready = ref(false);

onMounted(async () => {
  data.value = await buildGraph();
  ready.value = true;
});
</script>

<template>
  <div class="stack-lg">
    <div v-reveal="0">
      <p class="eyebrow">The web of your life</p>
      <h1 style="margin:0">Connections map</h1>
      <p class="muted" style="margin:8px 0 0;max-width:52ch">
        Every document and the life events that use it. Hover a node to trace its
        connections, drag to rearrange, scroll to zoom.
      </p>
    </div>

    <div v-if="ready && data.nodes.length" class="graph-shell" v-reveal="1">
      <GraphView :data="data" />
      <div class="graph-legend">
        <span class="k"><span class="sw" style="background:var(--accent);border-color:var(--accent)"></span> Life event</span>
        <span class="k"><span class="sw" style="background:var(--cat-identity-soft);border-color:var(--cat-identity)"></span> Identity</span>
        <span class="k"><span class="sw" style="background:var(--cat-property-soft);border-color:var(--cat-property)"></span> Property</span>
        <span class="k"><span class="sw" style="background:var(--cat-vehicle-soft);border-color:var(--cat-vehicle)"></span> Vehicle</span>
        <span class="k"><span class="sw" style="background:var(--cat-insurance-soft);border-color:var(--cat-insurance)"></span> Insurance</span>
        <span class="k faint">+ more by category</span>
      </div>
    </div>

    <div v-else-if="ready" class="empty card card-lg" v-reveal="1">
      <div class="art" aria-hidden="true">🕸️</div>
      <h2>Nothing connected yet</h2>
      <p class="muted">Add a few documents and link them to a life event — the web builds itself.</p>
      <NuxtLink class="btn primary" to="/events">Start a life event</NuxtLink>
    </div>
  </div>
</template>

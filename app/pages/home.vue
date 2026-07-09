<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { expiryState, urgencyRank } from "~/lib/lifecycle";
import { buildGraph, type GraphData } from "~/lib/graph";
import type { Document } from "~/lib/model";
import { usePrefs } from "~/composables/usePrefs";

const { prefs } = usePrefs();
const { t } = useI18n();
const greeting = computed(() => {
  const h = new Date().getHours();
  const key = h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  const g = t(`greeting.${key}`);
  return prefs.name ? `${g}, ${prefs.name}` : g;
});
const leadKey: Record<string, string> = { renewals: "leadRenewals", family: "leadFamily", property: "leadProperty", all: "leadAll" };
const lead = computed(() => t(`home.${leadKey[prefs.focus] ?? "leadAll"}`));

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
    <!-- Hero, personalised -->
    <p class="marker" v-reveal="0" style="margin-bottom:12px">{{ greeting }}</p>
    <h1 v-reveal="{ delay: 0.04 }" style="max-width:16ch;margin-bottom:20px">
      {{ $t("home.title") }}
    </h1>
    <p v-reveal="{ delay: 0.08 }" class="muted" style="max-width:48ch;font-size:1.1rem;margin-bottom:8px">
      {{ lead }}
    </p>

    <template v-if="hasDocs">
      <!-- 01, Renewals (their own thing) -->
      <section style="margin-top:60px">
        <div class="spread" v-reveal="0" style="margin-bottom:20px">
          <p class="marker"><b>01</b> {{ $t("home.renewals") }}</p>
          <span v-if="attention.length" class="badge warn"><span class="dot"></span>{{ $t("home.needAttention", { n: attention.length }) }}</span>
        </div>
        <RenewalsList />
      </section>

      <!-- 02, Timeline (events only) -->
      <section style="margin-top:60px">
        <p class="marker" v-reveal="0" style="margin-bottom:24px"><b>02</b> {{ $t("home.lifeEvents") }}</p>
        <VerticalTimeline />
      </section>

      <!-- 03, The web -->
      <section style="margin-top:60px">
        <div class="spread" v-reveal="0" style="margin-bottom:20px">
          <p class="marker"><b>03</b> {{ $t("home.web") }}</p>
          <NuxtLink to="/map" style="font-size:.82rem;font-weight:640;letter-spacing:.04em;text-transform:uppercase">{{ $t("common.openMap") }} →</NuxtLink>
        </div>
        <div v-if="graphReady && graph.nodes.length" class="graph-shell" v-reveal="{ delay: 0.05 }">
          <GraphView :data="graph" height="440px" />
        </div>
        <p v-else-if="graphReady" class="muted">
          {{ $t("home.webEmpty") }} <NuxtLink to="/events">{{ $t("events.start") }} →</NuxtLink>
        </p>
      </section>
    </template>

    <div v-else v-reveal="{ delay: 0.16 }" style="margin-top:48px">
      <NuxtLink class="btn primary" to="/documents/new">{{ $t("home.addFirst") }}</NuxtLink>
    </div>
  </div>
</template>

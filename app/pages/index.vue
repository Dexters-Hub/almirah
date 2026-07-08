<script setup lang="ts">
import { computed } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { expiryState, urgencyRank } from "~/lib/lifecycle";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { Document } from "~/lib/model";

const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);

const withState = computed(() =>
  docs.value
    .map((d) => ({ doc: d, state: expiryState(d) }))
    .sort(
      (a, b) =>
        urgencyRank(a.state) - urgencyRank(b.state) ||
        (a.state.daysLeft ?? 1e9) - (b.state.daysLeft ?? 1e9),
    ),
);
const attention = computed(() =>
  withState.value.filter(
    (x) => x.state.status === "expired" || x.state.status === "expiring",
  ),
);
const emoji = (d: Document) => DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄";
const greeting = computed(() => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
});
</script>

<template>
  <div class="stack-lg">
    <div v-reveal="0">
      <p class="eyebrow">{{ greeting }}</p>
      <h1>Your Almirah</h1>
    </div>

    <!-- Hero: the one thing that matters — what needs you now. -->
    <section v-reveal="1" class="hero" aria-labelledby="attn">
      <p class="eyebrow" style="color:var(--brass-bright)" id="attn">Needs attention</p>
      <template v-if="attention.length">
        <div class="row" style="align-items:baseline;gap:10px">
          <span class="big-num">{{ attention.length }}</span>
          <span style="opacity:.85">{{ attention.length === 1 ? "document needs" : "documents need" }} renewing soon</span>
        </div>
        <div class="stack" style="margin-top:16px">
          <NuxtLink v-for="x in attention.slice(0, 3)" :key="x.doc.id" :to="`/documents/${x.doc.id}`"
            class="spread" style="color:inherit;text-decoration:none;padding:10px 0;border-top:1px solid rgba(255,255,255,.15)">
            <span class="row" style="gap:10px"><span aria-hidden="true">{{ emoji(x.doc) }}</span>{{ x.doc.title }}</span>
            <ExpiryBadge :doc="x.doc" />
          </NuxtLink>
        </div>
      </template>
      <template v-else>
        <div class="row" style="align-items:baseline;gap:10px;margin-top:4px">
          <span class="big-num">All clear</span>
        </div>
        <p style="opacity:.85;margin:8px 0 0">Nothing expiring soon. When something needs renewing, it lands here first.</p>
      </template>
    </section>

    <section v-if="withState.length" v-reveal="2" class="stack">
      <div class="spread">
        <h2 style="margin:0">Everything you keep</h2>
        <span class="muted" style="font-size:0.9rem">{{ withState.length }} total</span>
      </div>
      <div class="stack">
        <NuxtLink v-for="(x, i) in withState" :key="x.doc.id" :to="`/documents/${x.doc.id}`"
          class="tile" v-reveal="{ delay: 0.15 + i * 0.05 }">
          <span class="medallion" aria-hidden="true">{{ emoji(x.doc) }}</span>
          <span class="grow">
            <span class="title">{{ x.doc.title }}</span><br />
            <span class="sub">{{ DOCUMENT_TYPE_MAP[x.doc.typeKey]?.label }}</span>
          </span>
          <ExpiryBadge :doc="x.doc" />
        </NuxtLink>
      </div>
    </section>

    <section v-else v-reveal="2" class="card-lg card empty">
      <div class="art" aria-hidden="true">🗄️</div>
      <h2>Your almirah is empty</h2>
      <p class="muted">Add one document — even just a name and an expiry date — and Almirah starts watching it for you.</p>
      <NuxtLink class="btn primary block" to="/documents/new" style="margin-top:8px">＋ Add your first document</NuxtLink>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { expiryState, urgencyRank } from "~/lib/lifecycle";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import { catColor } from "~/lib/categories";
import type { Document } from "~/lib/model";
import { format, parseISO } from "date-fns";

const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);

const rows = computed(() =>
  docs.value
    .filter((d) => d.expiryDate)
    .map((d) => ({ doc: d, state: expiryState(d), cat: DOCUMENT_TYPE_MAP[d.typeKey]?.category }))
    .sort(
      (a, b) =>
        urgencyRank(a.state) - urgencyRank(b.state) ||
        (a.state.daysLeft ?? 1e9) - (b.state.daysLeft ?? 1e9),
    ),
);
const when = (d: Document) =>
  d.expiryDate ? format(parseISO(d.expiryDate), "d MMM yyyy") : "";
</script>

<template>
  <div v-if="rows.length" class="index">
    <NuxtLink v-for="r in rows" :key="r.doc.id" :to="`/documents/${r.doc.id}`" class="rn-row">
      <span class="rn-ic" :style="{ color: catColor(r.cat) }" aria-hidden="true"><DocIcon :type="r.doc.typeKey" :size="19" /></span>
      <span class="grow">
        <span class="rn-title">{{ r.doc.title }}</span>
        <span class="rn-sub">{{ r.state.status === "expired" ? "Expired" : "Renew by" }} {{ when(r.doc) }}</span>
      </span>
      <ExpiryBadge :doc="r.doc" />
    </NuxtLink>
  </div>
  <p v-else class="muted">Nothing to renew. Add a document with an expiry date and it shows up here.</p>
</template>

<style scoped>
.rn-row { display: flex; align-items: center; gap: 15px; padding: 15px 8px; border-bottom: 1px solid var(--line); text-decoration: none; color: inherit; transition: padding .3s var(--ease), background .25s var(--ease); }
.rn-row:hover { padding-left: 16px; background: linear-gradient(90deg, var(--panel), transparent); }
.rn-ic { display: inline-flex; }
.rn-title { font-family: var(--font-display); font-weight: 460; font-size: 1.12rem; letter-spacing: -.01em; display: block; }
.rn-sub { color: var(--ink-3); font-size: .84rem; }
</style>

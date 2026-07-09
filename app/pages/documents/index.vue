<script setup lang="ts">
import { computed, ref } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import { catColor } from "~/lib/categories";
import type { Document } from "~/lib/model";

const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);
const q = ref("");

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase();
  const list = [...docs.value].sort((a, b) => a.title.localeCompare(b.title));
  if (!term) return list;
  return list.filter((d) =>
    (d.title + " " + (DOCUMENT_TYPE_MAP[d.typeKey]?.label ?? "")).toLowerCase().includes(term),
  );
});
const cat = (d: Document) => DOCUMENT_TYPE_MAP[d.typeKey]?.category ?? "";
const pad = (n: number) => String(n + 1).padStart(2, "0");
</script>

<template>
  <div>
    <p class="marker" v-reveal="0" style="margin-bottom:12px">{{ $t("nav.documents") }}</p>
    <div class="spread" v-reveal="{ delay: 0.03 }" style="align-items:flex-end;margin-bottom:28px">
      <h1 style="margin:0">{{ $t("documents.count", { n: docs.length }) }}</h1>
      <NuxtLink class="btn sm" to="/documents/new">{{ $t("nav.add") }} +</NuxtLink>
    </div>

    <input v-model="q" type="search" :placeholder="$t('documents.search')" v-reveal="{ delay: 0.05 }"
      style="max-width:320px;margin-bottom:26px" aria-label="Search documents" />

    <div v-if="filtered.length" class="index" v-reveal="{ delay: 0.07 }">
      <NuxtLink v-for="(d, i) in filtered" :key="d.id" :to="`/documents/${d.id}`" class="index-row">
        <span class="num">{{ pad(i) }}</span>
        <span class="row" style="gap:12px">
          <span class="di" aria-hidden="true" :style="{ color: catColor(cat(d)) }"><DocIcon :type="d.typeKey" :size="18" /></span>
          <span class="name">{{ d.title }}</span>
        </span>
        <span class="cat">{{ cat(d) }}</span>
        <ExpiryBadge :doc="d" />
      </NuxtLink>
    </div>
    <p v-else class="muted">{{ $t("documents.noMatch", { q }) }}</p>
  </div>
</template>

<style scoped>
.di { color: var(--ink-3); display: inline-flex; }
.index-row:hover .di { color: var(--accent); }
</style>

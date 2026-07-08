<script setup lang="ts">
import { computed, ref } from "vue";
import { db } from "~/lib/db";
import { useLiveQuery } from "~/composables/useLiveQuery";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { Document } from "~/lib/model";

const docs = useLiveQuery<Document[]>(() => db.documents.toArray(), []);
const q = ref("");

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase();
  const list = [...docs.value].sort((a, b) => a.title.localeCompare(b.title));
  if (!term) return list;
  return list.filter((d) =>
    (d.title + " " + (DOCUMENT_TYPE_MAP[d.typeKey]?.label ?? ""))
      .toLowerCase()
      .includes(term),
  );
});
const emoji = (d: Document) => DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄";
</script>

<template>
  <div class="stack-lg">
    <div class="spread" v-reveal="0">
      <div>
        <p class="eyebrow">Everything you keep</p>
        <h1 style="margin:0">Documents</h1>
      </div>
      <NuxtLink class="btn primary" to="/documents/new">＋ Add</NuxtLink>
    </div>

    <div v-reveal="1">
      <label for="search" class="sr-only">Search documents</label>
      <input id="search" v-model="q" type="search" placeholder="🔍  Search your documents…" />
    </div>

    <div v-if="filtered.length" class="stack">
      <NuxtLink v-for="(d, i) in filtered" :key="d.id" :to="`/documents/${d.id}`"
        class="tile" v-reveal="{ delay: 0.05 + i * 0.04 }">
        <span class="medallion" aria-hidden="true">{{ emoji(d) }}</span>
        <span class="grow">
          <span class="title">{{ d.title }}</span><br />
          <span class="sub">{{ DOCUMENT_TYPE_MAP[d.typeKey]?.label }}</span>
        </span>
        <ExpiryBadge :doc="d" />
      </NuxtLink>
    </div>
    <div v-else class="empty card card-lg" v-reveal="1">
      <div class="art" aria-hidden="true">🔍</div>
      <p class="muted">No documents match.</p>
    </div>
  </div>
</template>

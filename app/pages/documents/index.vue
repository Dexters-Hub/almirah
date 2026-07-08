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
    (d.title + " " + (DOCUMENT_TYPE_MAP[d.typeKey]?.label ?? "")).toLowerCase().includes(term),
  );
});

const emoji = (d: Document) => DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄";
</script>

<template>
  <div class="stack">
    <div class="spread">
      <h1>Documents</h1>
      <NuxtLink class="btn primary" to="/documents/new">➕ Add</NuxtLink>
    </div>

    <label for="search" class="sr-only">Search documents</label>
    <input id="search" v-model="q" type="search" placeholder="Search…" />

    <ul v-if="filtered.length" class="stack" style="list-style:none;padding:0;margin:0">
      <li v-for="d in filtered" :key="d.id">
        <NuxtLink :to="`/documents/${d.id}`" class="spread card" style="text-decoration:none;color:inherit">
          <span class="row">
            <span class="doc-emoji" aria-hidden="true">{{ emoji(d) }}</span>
            <span>
              <strong>{{ d.title }}</strong><br />
              <small class="muted">{{ DOCUMENT_TYPE_MAP[d.typeKey]?.label }}</small>
            </span>
          </span>
          <ExpiryBadge :doc="d" />
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="empty">No documents yet.</p>
  </div>
</template>

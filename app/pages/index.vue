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
    .sort((a, b) => urgencyRank(a.state) - urgencyRank(b.state) ||
      (a.state.daysLeft ?? 1e9) - (b.state.daysLeft ?? 1e9)),
);

const attention = computed(() =>
  withState.value.filter((x) => x.state.status === "expired" || x.state.status === "expiring"),
);

function emoji(d: Document) {
  return DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄";
}
</script>

<template>
  <div class="stack">
    <h1>Your Almirah</h1>

    <section class="card" aria-labelledby="attn">
      <h2 id="attn" style="margin-top:0">Needs attention</h2>
      <p v-if="!attention.length" class="muted">
        Nothing expiring soon. 🎉 When something needs renewing, it shows up here first.
      </p>
      <ul v-else class="stack" style="list-style:none;padding:0;margin:0">
        <li v-for="x in attention" :key="x.doc.id">
          <NuxtLink :to="`/documents/${x.doc.id}`" class="spread card" style="text-decoration:none;color:inherit">
            <span class="row">
              <span class="doc-emoji" aria-hidden="true">{{ emoji(x.doc) }}</span>
              <strong>{{ x.doc.title }}</strong>
            </span>
            <ExpiryBadge :doc="x.doc" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section v-if="withState.length" class="stack">
      <h2>All documents</h2>
      <ul class="stack" style="list-style:none;padding:0;margin:0">
        <li v-for="x in withState" :key="x.doc.id">
          <NuxtLink :to="`/documents/${x.doc.id}`" class="spread card" style="text-decoration:none;color:inherit">
            <span class="row">
              <span class="doc-emoji" aria-hidden="true">{{ emoji(x.doc) }}</span>
              <span>{{ x.doc.title }}</span>
            </span>
            <ExpiryBadge :doc="x.doc" />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <div v-else class="empty stack">
      <p style="font-size:1.2rem">Your almirah is empty.</p>
      <p class="muted">Add your first document — even just a name and an expiry date is enough to start getting reminders.</p>
      <NuxtLink class="btn primary" to="/documents/new">➕ Add a document</NuxtLink>
    </div>
  </div>
</template>

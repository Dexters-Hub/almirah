<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "~/lib/db";
import { edgesFor, link } from "~/lib/repo";
import {
  LINK_ROLE_LABEL,
  LINK_ROLE_REVERSE_LABEL,
  type Document,
  type Link,
  type LifeEvent,
} from "~/lib/model";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";

const route = useRoute();
const router = useRouter();
const docId = computed(() => route.params.id as string);

const doc = ref<Document | null>(null);
const edges = ref<Link[]>([]);
const nodeNames = ref<Record<string, string>>({});
const allEvents = ref<LifeEvent[]>([]);
const linkEventId = ref("");

// Reload whenever the id changes or after a mutation bumps `refresh`.
const refresh = ref(0);
watchEffect(async () => {
  refresh.value; // dependency
  const id = docId.value;
  doc.value = (await db.documents.get(id)) ?? null;
  edges.value = await edgesFor(id);
  allEvents.value = await db.events.toArray();

  // Resolve display names for every node referenced by an edge.
  const names: Record<string, string> = {};
  for (const e of edges.value) {
    const other = e.from === id ? e.to : e.from;
    const otherType = e.from === id ? e.toType : e.fromType;
    if (names[other]) continue;
    if (otherType === "event") names[other] = (await db.events.get(other))?.title ?? "Event";
    else if (otherType === "document") names[other] = (await db.documents.get(other))?.title ?? "Document";
    else if (otherType === "organization") names[other] = (await db.organizations.get(other))?.name ?? "Organization";
    else if (otherType === "asset") names[other] = (await db.assets.get(other))?.name ?? "Asset";
    else if (otherType === "person") names[other] = (await db.people.get(other))?.name ?? "Person";
  }
  nodeNames.value = names;
});

const type = computed(() => (doc.value ? DOCUMENT_TYPE_MAP[doc.value.typeKey] : undefined));
const maskedNumber = computed(() => {
  const n = doc.value?.number;
  if (!n) return null;
  return n.length <= 4 ? "••••" : "•••• " + n.slice(-4);
});

// Read each edge in the direction relative to THIS document.
const connections = computed(() =>
  edges.value.map((e) => {
    const outgoing = e.from === docId.value;
    const other = outgoing ? e.to : e.from;
    return {
      id: e.id,
      label: outgoing ? LINK_ROLE_LABEL[e.role] : LINK_ROLE_REVERSE_LABEL[e.role],
      name: nodeNames.value[other] ?? "…",
      to: (outgoing ? e.toType : e.fromType) === "event" ? `/events/${other}` : null,
    };
  }),
);

async function linkToEvent() {
  if (!linkEventId.value) return;
  // This document was required_for the chosen event.
  await link(docId.value, "document", linkEventId.value, "event", "required_for");
  linkEventId.value = "";
  refresh.value++;
}

async function remove() {
  if (!doc.value) return;
  if (!confirm(`Delete “${doc.value.title}”? This cannot be undone.`)) return;
  await db.transaction("rw", db.documents, db.links, async () => {
    await db.links.where("from").equals(docId.value).delete();
    await db.links.where("to").equals(docId.value).delete();
    await db.documents.delete(docId.value);
  });
  router.push("/documents");
}
</script>

<template>
  <div v-if="doc" class="stack">
    <div class="row">
      <span class="doc-emoji" aria-hidden="true" style="font-size:2.4rem">{{ type?.emoji }}</span>
      <div>
        <h1 style="margin:0">{{ doc.title }}</h1>
        <span class="muted">{{ type?.label }}</span>
      </div>
    </div>

    <div class="row"><ExpiryBadge :doc="doc" /></div>

    <div class="card stack">
      <div class="spread" v-if="doc.physicalLocation">
        <span class="muted">Original kept at</span><strong>{{ doc.physicalLocation }}</strong>
      </div>
      <div class="spread" v-if="maskedNumber">
        <span class="muted">Number</span><strong>{{ maskedNumber }}</strong>
      </div>
      <div class="spread" v-if="doc.issueDate">
        <span class="muted">Issued</span><span>{{ doc.issueDate }}</span>
      </div>
      <div class="spread" v-if="doc.expiryDate">
        <span class="muted">Expires</span><span>{{ doc.expiryDate }}</span>
      </div>
    </div>

    <section class="card stack" aria-labelledby="conn">
      <h2 id="conn" style="margin:0">Connections</h2>
      <p class="muted" style="margin:0">Where this document has been used, and what it depends on.</p>
      <ul v-if="connections.length" class="stack" style="list-style:none;padding:0;margin:0">
        <li v-for="c in connections" :key="c.id" class="spread">
          <span>This document <em>{{ c.label }}</em></span>
          <component :is="c.to ? 'NuxtLink' : 'span'" :to="c.to || undefined">
            <strong>{{ c.name }}</strong>
          </component>
        </li>
      </ul>
      <p v-else class="muted" style="margin:0">No connections yet.</p>

      <div class="row" style="border-top:1px solid var(--line);padding-top:12px">
        <select v-model="linkEventId" aria-label="Link to a life event" style="flex:1">
          <option value="">Link to a life event…</option>
          <option v-for="e in allEvents" :key="e.id" :value="e.id">{{ e.title }}</option>
        </select>
        <button @click="linkToEvent" :disabled="!linkEventId">Link</button>
      </div>
    </section>

    <button @click="remove" style="color:var(--danger)">Delete document</button>
  </div>
  <p v-else class="empty">Document not found.</p>
</template>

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
import { docRemark } from "~/lib/remarks";
import { useToast } from "~/composables/useToast";

const route = useRoute();
const router = useRouter();
const { toast } = useToast();
const docId = computed(() => route.params.id as string);

const doc = ref<Document | null>(null);
const edges = ref<Link[]>([]);
const nodeNames = ref<Record<string, string>>({});
const allEvents = ref<LifeEvent[]>([]);
const linkEventId = ref("");
const refresh = ref(0);
const fileUrl = ref<string | null>(null);
const fileMeta = ref<{ name: string; isImage: boolean } | null>(null);

watchEffect(async () => {
  refresh.value;
  const id = docId.value;
  doc.value = (await db.documents.get(id)) ?? null;
  edges.value = await edgesFor(id);
  allEvents.value = await db.events.toArray();

  if (fileUrl.value) { URL.revokeObjectURL(fileUrl.value); fileUrl.value = null; }
  fileMeta.value = null;
  if (doc.value?.fileId) {
    const fb = await db.files.get(doc.value.fileId);
    if (fb) {
      fileUrl.value = URL.createObjectURL(fb.blob);
      fileMeta.value = { name: fb.name, isImage: fb.mime.startsWith("image/") };
    }
  }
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
const remark = computed(() => (doc.value ? docRemark(doc.value.typeKey, type.value?.category) : ""));
const maskedNumber = computed(() => {
  const n = doc.value?.number;
  if (!n) return null;
  return n.length <= 4 ? "••••" : "•••• " + n.slice(-4);
});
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
  const ev = allEvents.value.find((e) => e.id === linkEventId.value);
  await link(docId.value, "document", linkEventId.value, "event", "required_for");
  toast(`Linked to “${ev?.title ?? "event"}”`);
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
  <div v-if="doc">
    <div class="spread" v-reveal="0" style="align-items:flex-start;gap:20px">
      <div>
        <p class="marker" style="margin-bottom:10px">{{ type?.label }}</p>
        <h1 style="margin:0;max-width:16ch">{{ doc.title }}</h1>
        <p v-if="remark" class="muted" style="margin:10px 0 0;font-family:var(--font-display);font-style:italic;font-size:1.05rem;max-width:40ch">“{{ remark }}”</p>
      </div>
      <div v-reveal="{ delay: 0.05 }"><ExpiryBadge :doc="doc" /></div>
    </div>

    <!-- Facts as a definition list, hairline-separated -->
    <dl class="facts" v-reveal="{ delay: 0.06 }">
      <template v-if="doc.physicalLocation"><dt>Original kept at</dt><dd>{{ doc.physicalLocation }}</dd></template>
      <template v-if="maskedNumber"><dt>Number</dt><dd style="letter-spacing:.08em">{{ maskedNumber }}</dd></template>
      <template v-if="doc.issueDate"><dt>Issued</dt><dd>{{ doc.issueDate }}</dd></template>
      <template v-if="doc.expiryDate"><dt>Expires</dt><dd>{{ doc.expiryDate }}</dd></template>
    </dl>

    <a v-if="fileUrl" :href="fileUrl" target="_blank" rel="noopener" v-reveal="{ delay: 0.08 }"
      style="display:inline-flex;align-items:center;gap:12px;margin-top:24px;text-decoration:none;color:inherit">
      <span class="thumb" aria-hidden="true">
        <img v-if="fileMeta?.isImage" :src="fileUrl" alt="" />
        <span v-else>·</span>
      </span>
      <span><span style="font-weight:640">Attached copy</span><br /><span class="muted" style="font-size:.85rem">{{ fileMeta?.name }} · view ↗</span></span>
    </a>

    <section aria-labelledby="conn" v-reveal="{ delay: 0.1 }" style="margin-top:48px">
      <p class="marker" style="margin-bottom:16px"><b>01</b> Connections</p>
      <div v-if="connections.length" class="index">
        <div v-for="c in connections" :key="c.id" class="ck-row">
          <span class="muted" style="font-size:.82rem">{{ c.label }}</span>
          <component :is="c.to ? 'NuxtLink' : 'span'" :to="c.to || undefined"
            class="name" style="font-family:var(--font-display);font-weight:440;font-size:1.1rem;justify-self:end">{{ c.name }}</component>
        </div>
      </div>
      <p v-else class="muted" style="margin:0 0 16px">Nothing linked yet, connect it to a life event below.</p>

      <div class="row" style="margin-top:18px">
        <select v-model="linkEventId" aria-label="Link to a life event" style="flex:1;min-width:200px;max-width:360px">
          <option value="">Link to a life event…</option>
          <option v-for="e in allEvents" :key="e.id" :value="e.id">{{ e.title }}</option>
        </select>
        <button class="primary sm" @click="linkToEvent" :disabled="!linkEventId">Link</button>
      </div>
    </section>

    <button class="link-btn" @click="remove" v-reveal="{ delay: 0.12 }" style="margin-top:32px">Delete document</button>
  </div>
  <p v-else class="muted">Document not found.</p>
</template>

<style scoped>
.facts { margin: 30px 0 0; border-top: 1px solid var(--ink); }
.facts dt { font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); padding-top: 14px; }
.facts dd { margin: 2px 0 14px; font-size: 1.05rem; border-bottom: 1px solid var(--line); padding-bottom: 14px; }
.ck-row { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 16px; padding: 14px 8px; border-bottom: 1px solid var(--line); }
</style>

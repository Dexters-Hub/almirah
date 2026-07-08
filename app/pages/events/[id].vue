<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "~/lib/db";
import { link } from "~/lib/repo";
import { LIFE_EVENT_TEMPLATE_MAP, DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { LifeEvent, Document, Link } from "~/lib/model";

const route = useRoute();
const router = useRouter();
const eventId = computed(() => route.params.id as string);

const event = ref<LifeEvent | null>(null);
const docs = ref<Document[]>([]);
const edges = ref<Link[]>([]);
const refresh = ref(0);

watchEffect(async () => {
  refresh.value;
  event.value = (await db.events.get(eventId.value)) ?? null;
  docs.value = await db.documents.toArray();
  edges.value = await db.links.where("[to+role]").equals([eventId.value, "required_for"]).toArray();
});

const template = computed(() =>
  event.value?.templateKey ? LIFE_EVENT_TEMPLATE_MAP[event.value.templateKey] : undefined,
);

// For each required document type, is one attached? which doc?
const checklist = computed(() => {
  const attachedDocIds = new Set(edges.value.map((e) => e.from));
  return (template.value?.requires ?? []).map((typeKey) => {
    const type = DOCUMENT_TYPE_MAP[typeKey];
    const candidates = docs.value.filter((d) => d.typeKey === typeKey);
    const attached = candidates.find((d) => attachedDocIds.has(d.id));
    return { typeKey, type, candidates, attached };
  });
});

const readyCount = computed(() => checklist.value.filter((c) => c.attached).length);
const total = computed(() => checklist.value.length);

async function attach(docId: string) {
  await link(docId, "document", eventId.value, "event", "required_for");
  refresh.value++;
}

async function remove() {
  if (!confirm("Delete this life event? Documents themselves are kept.")) return;
  await db.transaction("rw", db.events, db.links, async () => {
    await db.links.where("to").equals(eventId.value).delete();
    await db.events.delete(eventId.value);
  });
  router.push("/events");
}
</script>

<template>
  <div v-if="event" class="stack">
    <h1>{{ event.title }}</h1>
    <p v-if="template" class="muted">{{ template.description }}</p>

    <div class="card spread">
      <strong>{{ readyCount }} of {{ total }} documents ready</strong>
      <span class="badge" :class="readyCount === total && total ? 'ok' : 'warn'">
        {{ readyCount === total && total ? 'All set' : 'In progress' }}
      </span>
    </div>

    <section class="stack" aria-label="Required documents">
      <h2>Documents needed</h2>
      <div v-for="c in checklist" :key="c.typeKey" class="card stack">
        <div class="spread">
          <span class="row">
            <span class="doc-emoji" aria-hidden="true">{{ c.type?.emoji }}</span>
            <strong>{{ c.type?.label }}</strong>
          </span>
          <span class="badge" :class="c.attached ? 'ok' : 'danger'">
            {{ c.attached ? '✓ Ready' : 'Missing' }}
          </span>
        </div>

        <NuxtLink v-if="c.attached" :to="`/documents/${c.attached.id}`" class="muted">
          Linked: {{ c.attached.title }}
        </NuxtLink>

        <template v-else>
          <div v-if="c.candidates.length" class="row">
            <span class="muted">You have:</span>
            <button v-for="d in c.candidates" :key="d.id" @click="attach(d.id)">
              Link “{{ d.title }}”
            </button>
          </div>
          <NuxtLink v-else class="btn" :to="`/documents/new`">
            ➕ Add your {{ c.type?.label }}
          </NuxtLink>
        </template>
      </div>
    </section>

    <div v-if="template?.produces?.length" class="card">
      <h3 style="margin-top:0">This usually produces</h3>
      <p class="muted" style="margin:0">
        {{ template.produces.map((k) => DOCUMENT_TYPE_MAP[k]?.label).filter(Boolean).join(", ") }}
        — add these once you receive them.
      </p>
    </div>

    <button @click="remove" style="color:var(--danger)">Delete event</button>
  </div>
  <p v-else class="empty">Event not found.</p>
</template>

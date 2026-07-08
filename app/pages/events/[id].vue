<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { db } from "~/lib/db";
import { link } from "~/lib/repo";
import { LIFE_EVENT_TEMPLATE_MAP, DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import type { LifeEvent, Document, Link } from "~/lib/model";
import { useToast } from "~/composables/useToast";

const route = useRoute();
const router = useRouter();
const { toast } = useToast();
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
const done = computed(() => total.value > 0 && readyCount.value === total.value);

async function attach(docId: string, label?: string) {
  await link(docId, "document", eventId.value, "event", "required_for");
  toast(`${label ?? "Document"} linked`);
  refresh.value++;
}
async function remove() {
  if (!confirm("Delete this life event? Your documents themselves are kept.")) return;
  await db.transaction("rw", db.events, db.links, async () => {
    await db.links.where("to").equals(eventId.value).delete();
    await db.events.delete(eventId.value);
  });
  router.push("/events");
}
</script>

<template>
  <div v-if="event" class="stack-lg">
    <div v-reveal="0">
      <p class="eyebrow">Life event</p>
      <h1 style="margin:0">{{ event.title }}</h1>
      <p v-if="template" class="muted" style="margin:8px 0 0">{{ template.description }}</p>
    </div>

    <!-- Progress hero with the animated ring. -->
    <section class="hero row" v-reveal="1" style="gap:20px;align-items:center">
      <ProgressRing :value="readyCount" :max="total" :size="104" />
      <div>
        <p class="eyebrow" style="color:var(--brass-bright)">{{ done ? "Ready to go" : "Getting there" }}</p>
        <div style="font-family:var(--font-display);font-size:1.4rem">
          {{ done ? "You have everything." : `${total - readyCount} still to gather` }}
        </div>
      </div>
    </section>

    <section class="stack" aria-label="Required documents" v-reveal="2">
      <h2 style="margin:0">Documents needed</h2>
      <div v-for="(c, i) in checklist" :key="c.typeKey" class="card stack" v-reveal="{ delay: 0.1 + i * 0.05 }">
        <div class="row" style="gap:14px">
          <span class="medallion" aria-hidden="true">{{ c.type?.emoji }}</span>
          <strong class="grow" style="font-family:var(--font-display);font-size:1.05rem">{{ c.type?.label }}</strong>
          <span class="badge" :class="c.attached ? 'ok' : 'danger'">
            <span class="dot"></span>{{ c.attached ? "Ready" : "Missing" }}
          </span>
        </div>
        <NuxtLink v-if="c.attached" :to="`/documents/${c.attached.id}`" class="muted" style="font-size:0.9rem">
          Linked: {{ c.attached.title }} →
        </NuxtLink>
        <template v-else>
          <div v-if="c.candidates.length" class="row">
            <span class="muted" style="font-size:0.9rem">You already have:</span>
            <button v-for="d in c.candidates" :key="d.id" class="brass" style="min-height:40px;padding:0 16px"
              @click="attach(d.id, c.type?.label)">Link “{{ d.title }}”</button>
          </div>
          <NuxtLink v-else class="btn ghost" style="align-self:flex-start" :to="`/documents/new`">
            ＋ Add your {{ c.type?.label }}
          </NuxtLink>
        </template>
      </div>
    </section>

    <div v-if="template?.produces?.length" class="card" v-reveal="3"
      style="background:var(--brass-tint);border-color:transparent">
      <h3 style="margin-top:0">🎁 This usually produces</h3>
      <p class="muted" style="margin:0;color:var(--warn)">
        {{ template.produces.map((k) => DOCUMENT_TYPE_MAP[k]?.label).filter(Boolean).join(", ") }}
        — add these once you receive them.
      </p>
    </div>

    <button class="danger-text" @click="remove" v-reveal="4">Delete event</button>
  </div>
  <div v-else class="empty card card-lg"><div class="art">🤷</div><p class="muted">Event not found.</p></div>
</template>

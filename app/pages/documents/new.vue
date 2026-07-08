<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import { addDocument, suggestExpiry, saveFile } from "~/lib/repo";
import { useToast } from "~/composables/useToast";

const router = useRouter();
const { toast } = useToast();

const typeKey = ref("");
const title = ref("");
const number = ref("");
const issueDate = ref("");
const expiryDate = ref("");
const physicalLocation = ref("");
const attachment = ref<File | null>(null);

const selectedType = computed(() => DOCUMENT_TYPE_MAP[typeKey.value]);

watch(typeKey, (k) => {
  if (k && !title.value) title.value = DOCUMENT_TYPE_MAP[k]?.label ?? "";
});
watch([typeKey, issueDate], () => {
  const s = suggestExpiry(typeKey.value, issueDate.value || undefined);
  if (s) expiryDate.value = s;
});

const canSave = computed(() => !!typeKey.value && !!title.value.trim());

async function save() {
  if (!canSave.value) return;
  let fileId: string | undefined;
  if (attachment.value) fileId = (await saveFile(attachment.value)).id;
  const doc = await addDocument({
    title: title.value.trim(),
    typeKey: typeKey.value,
    number: number.value.trim() || undefined,
    issueDate: issueDate.value || undefined,
    expiryDate: expiryDate.value || undefined,
    physicalLocation: physicalLocation.value.trim() || undefined,
    fileId,
  });
  toast(`Saved “${doc.title}”`);
  router.push(`/documents/${doc.id}`);
}
</script>

<template>
  <div class="stack-lg">
    <div v-reveal="0">
      <p class="marker" style="margin-bottom:10px">Add to your almirah</p>
      <h1 style="margin:0 0 28px">New document</h1>
    </div>

    <div class="stack" v-reveal="{ delay: 0.04 }" style="max-width:560px">
      <div>
        <label for="type">What kind of document is it?</label>
        <select id="type" v-model="typeKey">
          <option value="" disabled>Choose a type…</option>
          <option v-for="t in DOCUMENT_TYPES" :key="t.key" :value="t.key">
            {{ t.label }}
          </option>
        </select>
        <Transition name="hintfx">
          <div v-if="selectedType?.hint" class="row"
            style="margin-top:12px;background:var(--warn-soft);color:var(--warn);padding:10px 14px;border-radius:var(--r-sm);font-size:0.88rem;font-weight:560">
            💡 {{ selectedType.hint }}
          </div>
        </Transition>
      </div>

      <div>
        <label for="title">Name it <span class="hint">so you recognise it at a glance</span></label>
        <input id="title" v-model="title" placeholder="e.g. Amma's passport" />
      </div>

      <div>
        <label for="loc">Where is the original kept? <span class="hint">the question families actually ask</span></label>
        <input id="loc" v-model="physicalLocation" placeholder="e.g. Steel almirah, top drawer" />
      </div>

      <div class="row" style="align-items:flex-start">
        <div style="flex:1;min-width:170px">
          <label for="issue">Issued on</label>
          <input id="issue" v-model="issueDate" type="date" />
        </div>
        <div style="flex:1;min-width:170px">
          <label for="expiry">Expires on
            <span class="hint" v-if="selectedType?.expires">auto-filled — adjust if needed</span>
          </label>
          <input id="expiry" v-model="expiryDate" type="date" :disabled="selectedType && !selectedType.expires" />
        </div>
      </div>

      <div>
        <label for="num">Document number <span class="hint">optional — stored on-device, shown masked</span></label>
        <input id="num" v-model="number" inputmode="text" autocomplete="off" />
      </div>

      <div>
        <label>Attach a scan or photo <span class="hint">optional — never leaves this device</span></label>
        <DropZone v-model="attachment" />
      </div>

      <div class="row" style="margin-top:6px">
        <button class="primary" :disabled="!canSave" @click="save">Save document</button>
        <NuxtLink class="btn ghost" to="/documents">Cancel</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hintfx-enter-active { transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.2, 1.2, 0.4, 1); }
.hintfx-enter-from { opacity: 0; transform: translateY(-6px); }
</style>

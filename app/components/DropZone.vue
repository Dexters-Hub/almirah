<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from "vue";

const file = defineModel<File | null>({ default: null });
const over = ref(false);
const input = ref<HTMLInputElement | null>(null);
const ACCEPT = ["image/", "application/pdf"];

const previewUrl = ref<string | null>(null);
function setFile(f: File | null) {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null;
  file.value = f;
}
function accept(f: File) {
  return ACCEPT.some((a) => f.type.startsWith(a));
}
function onDrop(e: DragEvent) {
  over.value = false;
  const f = e.dataTransfer?.files?.[0];
  if (f && accept(f)) setFile(f);
}
function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f && accept(f)) setFile(f);
}
const sizeKb = computed(() => (file.value ? Math.round(file.value.size / 1024) : 0));
onBeforeUnmount(() => previewUrl.value && URL.revokeObjectURL(previewUrl.value));
</script>

<template>
  <div>
    <div v-if="!file" class="dz" :class="{ over }" role="button" tabindex="0"
      @click="input?.click()" @keydown.enter.prevent="input?.click()"
      @dragover.prevent="over = true" @dragenter.prevent="over = true"
      @dragleave.prevent="over = false" @drop.prevent="onDrop">
      <div class="dz-icon" aria-hidden="true">{{ over ? "📥" : "🗂️" }}</div>
      <div class="dz-text">
        <b>{{ over ? "Drop it here" : "Drag a scan or photo here" }}</b>
        <span class="muted">or <u>click to browse</u> · image or PDF · stays on your device</span>
      </div>
      <input ref="input" type="file" accept="image/*,application/pdf" hidden @change="onPick" />
    </div>

    <div v-else class="dz-file">
      <div class="dz-thumb" aria-hidden="true">
        <img v-if="previewUrl" :src="previewUrl" alt="" />
        <span v-else>📄</span>
      </div>
      <div class="grow">
        <b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ file.name }}</b>
        <span class="muted" style="font-size:.85rem">{{ sizeKb }} KB · attached locally</span>
      </div>
      <button class="btn ghost sm" @click="setFile(null)">Remove</button>
    </div>
  </div>
</template>

<style scoped>
.dz {
  display: flex; align-items: center; gap: 16px; padding: 22px;
  border: 2px dashed var(--line-2); border-radius: var(--r);
  background: var(--panel); cursor: pointer;
  transition: border-color .2s, background .2s, transform .2s, box-shadow .2s;
}
.dz:hover { border-color: var(--ink-3); }
.dz.over {
  border-color: var(--accent); background: var(--accent-soft);
  transform: scale(1.015); box-shadow: var(--shadow-2);
}
.dz-icon { font-size: 2rem; transition: transform .2s; }
.dz.over .dz-icon { transform: scale(1.25) translateY(-2px); }
.dz-text { display: flex; flex-direction: column; gap: 2px; }
.dz-text b { font-size: 1rem; }
.dz-text .muted { font-size: .88rem; }

.dz-file { display: flex; align-items: center; gap: 14px; padding: 12px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); }
.dz-thumb { width: 52px; height: 52px; border-radius: 11px; overflow: hidden; background: var(--panel); display: grid; place-items: center; font-size: 1.5rem; flex: 0 0 52px; }
.dz-thumb img { width: 100%; height: 100%; object-fit: cover; }
</style>

<script setup lang="ts">
import { computed } from "vue";
import type { Document } from "~/lib/model";
import { expiryState } from "~/lib/lifecycle";

const props = defineProps<{ doc: Document }>();
const state = computed(() => expiryState(props.doc));
const cls = computed(() => {
  switch (state.value.status) {
    case "expired":
      return "danger";
    case "expiring":
      return "warn";
    case "active":
      return "ok";
    default:
      return "neutral";
  }
});
</script>

<template>
  <span class="badge" :class="cls"><span class="dot" aria-hidden="true"></span>{{ state.label }}</span>
</template>

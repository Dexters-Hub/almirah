<script setup lang="ts">
import { computed } from "vue";
import type { Document } from "~/lib/model";
import { expiryState } from "~/lib/lifecycle";

const props = defineProps<{ doc: Document }>();
const { t } = useI18n();
const state = computed(() => expiryState(props.doc));
const label = computed(() => {
  const s = state.value;
  if (s.status === "lost") return t("expiry.lost");
  if (s.daysLeft == null) return t("expiry.none");
  if (s.status === "expired") return t("expiry.expiredAgo", { n: -s.daysLeft });
  if (s.status === "expiring") return t("expiry.expiresIn", { n: s.daysLeft });
  return t("expiry.valid", { n: s.daysLeft });
});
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
  <span class="badge" :class="cls"><span class="dot" aria-hidden="true"></span>{{ label }}</span>
</template>

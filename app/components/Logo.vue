<script setup lang="ts">
// Monoline almirah mark: a cabinet with a centre seam and two handles.
// Uses currentColor so it takes on the active accent.
withDefaults(defineProps<{ size?: number }>(), { size: 26 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 32 32" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="5" y="3" width="22" height="26" rx="4" />
    <line x1="16" y1="6" x2="16" y2="26" />
    <line x1="12.5" y1="15" x2="12.5" y2="18" />
    <line x1="19.5" y1="15" x2="19.5" y2="18" />
  </svg>
</template>

<script setup lang="ts">
// A minimal almirah: a rounded cabinet with two doors, brass handles, and a
// small connecting node between them — a nod to "relationships, not folders".
withDefaults(defineProps<{ size?: number }>(), { size: 30 });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="alm-teal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#126455" />
        <stop offset="1" stop-color="#093b31" />
      </linearGradient>
      <linearGradient id="alm-brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e6bd7e" />
        <stop offset="1" stop-color="#b4813a" />
      </linearGradient>
    </defs>
    <rect x="4" y="3" width="32" height="34" rx="8" fill="url(#alm-teal)" />
    <rect x="4" y="3" width="32" height="34" rx="8" fill="none" stroke="rgba(255,255,255,.12)" />
    <line x1="20" y1="8" x2="20" y2="32" stroke="rgba(255,255,255,.28)" stroke-width="1.5" />
    <circle cx="16.2" cy="20" r="1.7" fill="url(#alm-brass)" />
    <circle cx="23.8" cy="20" r="1.7" fill="url(#alm-brass)" />
    <path d="M16.2 20 h7.6" stroke="url(#alm-brass)" stroke-width="1.4" stroke-linecap="round" opacity=".85" />
  </svg>
</template>

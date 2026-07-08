<script setup lang="ts">
import { useToast } from "~/composables/useToast";
const { toasts } = useToast();
</script>

<template>
  <div class="toaster" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast-fx">
      <div v-for="t in toasts" :key="t.id" class="toast">
        <span class="tick" aria-hidden="true">✓</span>{{ t.text }}
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-fx-enter-active, .toast-fx-leave-active {
  transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.toast-fx-enter-from { opacity: 0; transform: translateY(16px) scale(0.9); }
.toast-fx-leave-to { opacity: 0; transform: translateY(8px) scale(0.96); }
</style>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";

const props = withDefaults(
  defineProps<{ value: number; max: number; size?: number }>(),
  { size: 96 },
);

const { $gsap, $reducedMotion } = useNuxtApp() as any;
const r = computed(() => props.size / 2 - 7);
const circ = computed(() => 2 * Math.PI * r.value);
const target = computed(() => (props.max ? props.value / props.max : 0));
const dash = ref(0); // animated 0..1

function animateTo(v: number) {
  if ($reducedMotion || !$gsap) { dash.value = v; return; }
  $gsap.to(dash, { value: v, duration: 0.9, ease: "power3.out" });
}
onMounted(() => animateTo(target.value));
watch(target, (v) => animateTo(v));

const offset = computed(() => circ.value * (1 - dash.value));
const complete = computed(() => props.max > 0 && props.value >= props.max);
</script>

<template>
  <div class="ring-wrap" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none"
        stroke="var(--line-strong)" stroke-width="7" />
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none"
        :stroke="complete ? 'var(--ok)' : 'var(--brass)'" stroke-width="7" stroke-linecap="round"
        :stroke-dasharray="circ" :stroke-dashoffset="offset"
        :transform="`rotate(-90 ${size / 2} ${size / 2})`" />
    </svg>
    <div class="label">
      <div class="n">{{ value }}<span class="muted" style="font-size:0.7em">/{{ max }}</span></div>
      <div class="d">ready</div>
    </div>
  </div>
</template>

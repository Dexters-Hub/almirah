<script setup lang="ts">
import { typeIcon } from "~/lib/icons";
const props = withDefaults(defineProps<{ type: string; size?: number }>(), { size: 18 });
</script>

<template>
  <component :is="typeIcon(props.type)" :size="props.size" :stroke-width="1.7" />
</template>

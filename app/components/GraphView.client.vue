<script setup lang="ts">
import { ref, shallowRef, watch, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useElementSize } from "@vueuse/core";
import ForceGraph from "force-graph";
import type { GraphData } from "~/lib/graph";

const props = withDefaults(defineProps<{ data: GraphData; height?: string }>(), {
  height: "62vh",
});
const router = useRouter();

const root = ref<HTMLDivElement | null>(null);
const container = ref<HTMLDivElement | null>(null);
const { width: elW, height: elH } = useElementSize(container);
const graph = shallowRef<any>(null);
const hoverName = ref<string | null>(null);

const hlNodes = new Set<string>();
const hlLinks = new Set<any>();

function css(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const radius = (n: any) => 6 + Math.sqrt(n.val) * 2.8;

onMounted(() => {
  if (!container.value) return;
  const c = {
    teal: css("--teal", "#0e5b4d"),
    gold: css("--gold", "#b98a3e"),
    ink: css("--ink", "#17150f"),
    surface: css("--surface", "#ffffff"),
    line: css("--line-2", "#ddd8cc"),
  };

  const g = ForceGraph()(container.value)
    .graphData(props.data as any)
    .backgroundColor("rgba(0,0,0,0)")
    .nodeRelSize(5)
    .d3VelocityDecay(0.26)
    .linkColor((l: any) => (hlLinks.has(l) ? c.gold : c.line))
    .linkWidth((l: any) => (hlLinks.has(l) ? 2.6 : 1.2))
    // Always-on gentle flow so the web looks alive; brightens on hover.
    .linkDirectionalParticles(2)
    .linkDirectionalParticleSpeed(0.006)
    .linkDirectionalParticleWidth((l: any) => (hlLinks.has(l) ? 3.2 : 1.6))
    .linkDirectionalParticleColor((l: any) => (hlLinks.has(l) ? c.gold : c.line))
    .onNodeHover((node: any) => {
      setHover(node);
      hoverName.value = node?.name ?? null;
    })
    .onNodeClick((node: any) => node?.route && router.push(node.route))
    .onBackgroundClick(() => {
      setHover(null);
      hoverName.value = null;
    })
    .nodePointerAreaPaint((node: any, color: string, ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius(node) + 5, 0, 2 * Math.PI);
      ctx.fill();
    })
    .nodeCanvasObject((node: any, ctx: CanvasRenderingContext2D, scale: number) => {
      const anyHot = hlNodes.size > 0;
      const on = hlNodes.has(node.id);
      const r = radius(node) * (on ? 1.18 : 1);
      ctx.globalAlpha = !anyHot || on ? 1 : 0.14;

      if (on) {
        ctx.shadowColor = c.gold;
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = node.kind === "event" ? c.teal : c.surface;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = (on ? 3 : 1.6) / scale;
      ctx.strokeStyle = on ? c.gold : node.kind === "event" ? c.teal : c.line;
      ctx.stroke();

      // Emoji inside the node
      ctx.font = `${r * 1.05}px system-ui, "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.emoji, node.x, node.y + r * 0.06);

      if (scale > 0.5 || on) {
        const fs = Math.max(12 / scale, 3.5);
        ctx.font = `650 ${fs}px "Manrope Variable", system-ui, sans-serif`;
        ctx.textBaseline = "top";
        ctx.fillStyle = node.kind === "event" ? c.teal : c.ink;
        ctx.fillText(node.name, node.x, node.y + r + 4 / scale);
      }
      ctx.globalAlpha = 1;
    })
    .onEngineStop(() => g.zoomToFit(500, 50));

  // Spread the layout so nodes breathe.
  g.d3Force("charge")?.strength(-240);
  g.d3Force("link")?.distance(90);

  graph.value = g;
});

function setHover(node: any) {
  hlNodes.clear();
  hlLinks.clear();
  if (node && graph.value) {
    hlNodes.add(node.id);
    for (const l of graph.value.graphData().links) {
      const s = l.source.id ?? l.source;
      const t = l.target.id ?? l.target;
      if (s === node.id || t === node.id) {
        hlLinks.add(l);
        hlNodes.add(s);
        hlNodes.add(t);
      }
    }
  }
  if (container.value) container.value.style.cursor = node ? "pointer" : "grab";
}

const zoomIn = () => graph.value?.zoom(graph.value.zoom() * 1.4, 350);
const zoomOut = () => graph.value?.zoom(graph.value.zoom() * 0.7, 350);
const fit = () => graph.value?.zoomToFit(500, 50);
const shuffle = () => graph.value?.d3ReheatSimulation();

watch([elW, elH], ([w, h]) => {
  if (graph.value && w && h) graph.value.width(w).height(h);
});
watch(
  () => props.data,
  (d) => {
    if (graph.value) {
      graph.value.graphData(d as any);
      setTimeout(() => graph.value?.zoomToFit(500, 50), 350);
    }
  },
);
onBeforeUnmount(() => graph.value?._destructor?.());
</script>

<template>
  <div ref="root" class="graph-root" :style="{ height }">
    <div ref="container" class="graph-canvas" role="img"
      aria-label="Interactive graph of your documents and the life events that use them" />
    <div class="graph-controls">
      <button aria-label="Zoom in" @click="zoomIn">＋</button>
      <button aria-label="Zoom out" @click="zoomOut">−</button>
      <button aria-label="Fit to view" @click="fit">⤢</button>
      <button aria-label="Reshuffle layout" @click="shuffle">↻</button>
    </div>
    <div class="graph-hint">
      <span v-if="hoverName" class="ml-name"><b>{{ hoverName }}</b> · click to open</span>
      <span v-else>Drag nodes · scroll to zoom · hover to trace</span>
    </div>
  </div>
</template>

<style scoped>
.graph-root { position: relative; width: 100%; }
.graph-canvas { width: 100%; height: 100%; min-height: 300px; }
.graph-controls {
  position: absolute; top: 12px; right: 12px; display: flex; flex-direction: column; gap: 6px;
}
.graph-controls button {
  width: 38px; height: 38px; min-height: 38px; padding: 0; border-radius: 10px;
  background: var(--surface); border: 1px solid var(--line-2); font-size: 1.05rem;
  box-shadow: var(--shadow-1); line-height: 1;
}
.graph-controls button:hover { border-color: var(--teal); color: var(--teal); }
.graph-hint {
  position: absolute; bottom: 12px; left: 14px; font-size: .78rem; color: var(--ink-3);
  background: color-mix(in srgb, var(--surface) 80%, transparent); backdrop-filter: blur(6px);
  padding: 5px 12px; border-radius: 999px; border: 1px solid var(--line);
  max-width: calc(100% - 90px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.graph-hint b { color: var(--ink); }
</style>

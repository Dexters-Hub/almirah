<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, reactive } from "vue";
import { useRouter } from "vue-router";
import { useElementSize } from "@vueuse/core";
import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCenter,
  forceCollide,
  type Simulation,
} from "d3-force";
import type { GraphData, GraphNode } from "~/lib/graph";
import { typeIcon } from "~/lib/icons";
import { catColor } from "~/lib/categories";

const props = withDefaults(defineProps<{ data: GraphData; height?: string }>(), {
  height: "62vh",
});
const router = useRouter();

interface SimNode extends GraphNode {
  x: number; y: number; vx?: number; vy?: number; fx?: number | null; fy?: number | null;
}
interface SimLink { source: any; target: any; role: string }

const wrap = ref<HTMLDivElement | null>(null);
const svgEl = ref<SVGSVGElement | null>(null);
const { width: elW, height: elH } = useElementSize(wrap);

const nodes = ref<SimNode[]>([]);
const links = ref<SimLink[]>([]);
const frame = ref(0); // bumps each tick to push new positions to the DOM
const view = reactive({ x: 0, y: 0, k: 1 });
const hovered = ref<string | null>(null);

let sim: Simulation<SimNode, SimLink> | null = null;
let raf = 0;

const radius = (n: SimNode) => (n.kind === "event" ? 9 : 5.5) + Math.sqrt(n.val) * 1.8;

// Neighbours of the hovered node, for the trace/dim effect.
const neighbours = computed(() => {
  const set = new Set<string>();
  if (hovered.value) {
    set.add(hovered.value);
    for (const l of links.value) {
      const s = (l.source.id ?? l.source) as string;
      const t = (l.target.id ?? l.target) as string;
      if (s === hovered.value) set.add(t);
      if (t === hovered.value) set.add(s);
    }
  }
  return set;
});
const nodeState = (n: SimNode) => {
  if (!hovered.value) return "";
  return neighbours.value.has(n.id) ? (n.id === hovered.value ? "hot" : "near") : "dim";
};
const linkHot = (l: SimLink) => {
  const s = (l.source.id ?? l.source) as string;
  const t = (l.target.id ?? l.target) as string;
  return hovered.value === s || hovered.value === t;
};

// Position views recompute every tick (via `frame`) but keep stable keys, so
// Vue patches coordinates instead of recreating SVG elements (no flicker).
const linkView = computed(() => {
  void frame.value;
  return links.value.map((l, i) => {
    const s = l.source, t = l.target;
    const dx = t.x - s.x, dy = t.y - s.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    // Trim each end to the circle rim (+gap) so lines never pierce nodes.
    const r1 = radius(s) + 3, r2 = radius(t) + 3;
    return {
      i,
      x1: s.x + ux * r1, y1: s.y + uy * r1,
      x2: t.x - ux * r2, y2: t.y - uy * r2,
      hot: linkHot(l), dim: !!hovered.value && !linkHot(l),
    };
  });
});
const nodeView = computed(() => {
  void frame.value;
  return nodes.value.map((n) => ({ n, x: n.x, y: n.y }));
});

function build() {
  const w = elW.value || 800;
  const h = elH.value || 500;
  const n = props.data.nodes.length || 1;
  // Seed on a ring so the layout opens outward, not exploding from a point.
  const R = Math.min(w, h) * 0.32 + n * 6;
  const ns: SimNode[] = props.data.nodes.map((node, i) => ({
    ...node,
    x: w / 2 + Math.cos((i / n) * Math.PI * 2) * R,
    y: h / 2 + Math.sin((i / n) * Math.PI * 2) * R,
  }));
  const byId = new Map(ns.map((nd) => [nd.id, nd]));
  const ls: SimLink[] = props.data.links
    .map((l) => ({ source: byId.get(l.source), target: byId.get(l.target), role: l.role }))
    .filter((l) => l.source && l.target);

  nodes.value = ns;
  links.value = ls;

  sim?.stop();
  sim = forceSimulation<SimNode, SimLink>(ns)
    .velocityDecay(0.55)
    .force("charge", forceManyBody().strength(-360))
    .force("link", forceLink<SimNode, SimLink>(ls).id((d: any) => d.id).distance(100).strength(0.65))
    .force("center", forceCenter(w / 2, h / 2))
    .force("collide", forceCollide<SimNode>().radius((d) => radius(d) + 22))
    .force("pointer", pointerForce) // cursor repels nearby nodes — "molecules"
    .stop();

  // Pre-warm: settle synchronously so the graph appears at rest, no fly-in.
  for (let i = 0; i < 260; i++) sim.tick();
  // Live ticks (from drag) push new positions to the DOM via rAF.
  sim.on("tick", () => {
    if (!raf) raf = requestAnimationFrame(() => { frame.value++; raf = 0; });
  });
  frame.value++;
  fit();
}

onMounted(build);
watch(() => props.data, build, { deep: false });
watch([elW, elH], ([w, h]) => {
  if (sim && w && h) {
    sim.force("center", forceCenter(w / 2, h / 2));
    for (let i = 0; i < 40; i++) sim.tick();
    frame.value++;
    fit();
  }
});

// ---- cursor "molecular" force ----
const pointer = { x: 0, y: 0, active: false };
function pointerForce(alpha: number) {
  if (!pointer.active) return;
  const R = 118, DEAD = 40;
  for (const nd of nodes.value as SimNode[]) {
    // Never shove the node you're aiming at, or nodes right under the cursor —
    // otherwise they flee and you can't click them.
    if (nd.id === hovered.value) continue;
    const dx = nd.x - pointer.x, dy = nd.y - pointer.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < R && d > DEAD) {
      const push = (1 - d / R) * 6 * alpha; // gentle
      nd.vx = (nd.vx ?? 0) + (dx / d) * push;
      nd.vy = (nd.vy ?? 0) + (dy / d) * push;
    }
  }
}
function onSvgMove(e: PointerEvent) {
  if (panning) { onBgMove(e); return; }
  const g = toGraph(e.clientX, e.clientY);
  pointer.x = g.gx; pointer.y = g.gy;
  pointer.active = true;
  sim?.alphaTarget(0.08).restart(); // gentle drift, not a stampede
}
function onSvgLeave() {
  pointer.active = false;
  panning = false;
  sim?.alphaTarget(0);
}

// ---- pan / zoom (manual, crisp, no extra deps) ----
function onWheel(e: WheelEvent) {
  e.preventDefault();
  const rect = svgEl.value!.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  const factor = e.deltaY < 0 ? 1.12 : 0.89;
  const k = Math.min(3, Math.max(0.25, view.k * factor));
  // keep the point under the cursor fixed
  view.x = sx - ((sx - view.x) * k) / view.k;
  view.y = sy - ((sy - view.y) * k) / view.k;
  view.k = k;
}

let panning = false;
let panStart = { x: 0, y: 0, vx: 0, vy: 0 };
function onBgDown(e: PointerEvent) {
  panning = true;
  panStart = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
  (e.target as Element).setPointerCapture?.(e.pointerId);
}
function onBgMove(e: PointerEvent) {
  if (!panning) return;
  view.x = panStart.vx + (e.clientX - panStart.x);
  view.y = panStart.vy + (e.clientY - panStart.y);
}
function onBgUp() { panning = false; }

// ---- node drag ----
let drag: { node: SimNode; moved: boolean; sx: number; sy: number } | null = null;
function toGraph(clientX: number, clientY: number) {
  const rect = svgEl.value!.getBoundingClientRect();
  return {
    gx: (clientX - rect.left - view.x) / view.k,
    gy: (clientY - rect.top - view.y) / view.k,
  };
}
function onNodeDown(e: PointerEvent, n: SimNode) {
  e.stopPropagation();
  drag = { node: n, moved: false, sx: e.clientX, sy: e.clientY };
  sim?.alphaTarget(0.3).restart();
  window.addEventListener("pointermove", onNodeMove);
  window.addEventListener("pointerup", onNodeUp);
}
function onNodeMove(e: PointerEvent) {
  if (!drag) return;
  if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 4) drag.moved = true;
  const { gx, gy } = toGraph(e.clientX, e.clientY);
  drag.node.fx = gx;
  drag.node.fy = gy;
}
function onNodeUp(e: PointerEvent, n?: SimNode) {
  window.removeEventListener("pointermove", onNodeMove);
  window.removeEventListener("pointerup", onNodeUp);
  sim?.alphaTarget(0);
  const d = drag;
  drag = null;
  if (d) {
    d.node.fx = null;
    d.node.fy = null;
    if (!d.moved && d.node.route) router.push(d.node.route); // a click, not a drag
  }
  void e; void n;
}

const zoomBy = (f: number) => {
  const cx = (elW.value || 0) / 2, cy = (elH.value || 0) / 2;
  const k = Math.min(3, Math.max(0.25, view.k * f));
  view.x = cx - ((cx - view.x) * k) / view.k;
  view.y = cy - ((cy - view.y) * k) / view.k;
  view.k = k;
};
function fit() {
  if (!nodes.value.length) return;
  const xs = nodes.value.map((n) => n.x), ys = nodes.value.map((n) => n.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const pad = 70;
  const w = elW.value || 800, h = elH.value || 500;
  const k = Math.min(3, Math.max(0.3, Math.min(w / (maxX - minX + pad), h / (maxY - minY + pad))));
  view.k = k;
  view.x = w / 2 - ((minX + maxX) / 2) * k;
  view.y = h / 2 - ((minY + maxY) / 2) * k;
}
const shuffle = () => sim?.alpha(0.6).restart();

onBeforeUnmount(() => { sim?.stop(); if (raf) cancelAnimationFrame(raf); });
</script>

<template>
  <div ref="wrap" class="graph-root" :style="{ height }">
    <svg ref="svgEl" class="graph-svg" @wheel="onWheel"
      @pointerdown="onBgDown" @pointermove="onSvgMove" @pointerup="onBgUp" @pointerleave="onSvgLeave"
      :class="{ panning }">
      <g :transform="`translate(${view.x} ${view.y}) scale(${view.k})`">
        <!-- edges -->
        <line v-for="l in linkView" :key="'l' + l.i"
          class="edge" :class="{ hot: l.hot, dim: l.dim }"
          :x1="l.x1" :y1="l.y1" :x2="l.x2" :y2="l.y2" />
        <!-- nodes -->
        <g v-for="item in nodeView" :key="item.n.id" class="node" :class="[item.n.kind, 'cat-' + item.n.category, nodeState(item.n)]"
          :transform="`translate(${item.x} ${item.y})`"
          @pointerdown="onNodeDown($event, item.n)" @pointerup="onNodeUp($event, item.n)"
          @pointerenter="hovered = item.n.id" @pointerleave="hovered = null">
          <circle class="halo" :r="radius(item.n) + 5" />
          <circle class="body" :r="radius(item.n)" />
          <g v-if="item.n.kind === 'doc'" transform="translate(-9 -9)" style="pointer-events:none">
            <component :is="typeIcon(item.n.typeKey)" :size="18" :stroke-width="1.9" :color="catColor(item.n.category)" />
          </g>
          <text class="label" :y="radius(item.n) + 13">{{ item.n.name }}</text>
        </g>
      </g>
    </svg>

    <div class="graph-controls">
      <button aria-label="Zoom in" @click="zoomBy(1.25)">＋</button>
      <button aria-label="Zoom out" @click="zoomBy(0.8)">−</button>
      <button aria-label="Fit to view" @click="fit">⤢</button>
      <button aria-label="Reshuffle" @click="shuffle">↻</button>
    </div>
    <div class="graph-hint">
      <template v-if="hovered">
        <b>{{ nodes.find((n) => n.id === hovered)?.name }}</b> · click to open
      </template>
      <template v-else>Drag nodes · scroll to zoom · hover to trace</template>
    </div>
  </div>
</template>

<style scoped>
.graph-root { position: relative; width: 100%; }
.graph-svg { width: 100%; height: 100%; display: block; cursor: grab; touch-action: none; }
.graph-svg.panning { cursor: grabbing; }

.edge { stroke: var(--line-2); stroke-width: 1; transition: stroke .2s, stroke-width .2s, opacity .2s; }
.edge.hot { stroke: var(--ink-2); stroke-width: 1.6; }
.edge.dim { opacity: .08; }

.node { cursor: pointer; transition: opacity .2s; }
.node .halo { fill: transparent; transition: fill .2s; }
.node .body { fill: var(--surface); stroke: var(--line-2); stroke-width: 1.6; transition: stroke .2s, stroke-width .2s, fill .2s; }
/* Colour document nodes by category — the Obsidian "groups" look. */
.node.cat-identity .body { fill: var(--cat-identity-soft); stroke: var(--cat-identity); }
.node.cat-education .body { fill: var(--cat-education-soft); stroke: var(--cat-education); }
.node.cat-health .body { fill: var(--cat-health-soft); stroke: var(--cat-health); }
.node.cat-insurance .body { fill: var(--cat-insurance-soft); stroke: var(--cat-insurance); }
.node.cat-vehicle .body { fill: var(--cat-vehicle-soft); stroke: var(--cat-vehicle); }
.node.cat-financial .body { fill: var(--cat-financial-soft); stroke: var(--cat-financial); }
.node.cat-property .body { fill: var(--cat-property-soft); stroke: var(--cat-property); }
.node.cat-legal .body { fill: var(--cat-legal-soft); stroke: var(--cat-legal); }
.node.event .body { fill: var(--accent); stroke: var(--accent); }
.node .emoji { text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.node .label { text-anchor: middle; dominant-baseline: hanging; font: 560 12px "Manrope Variable", system-ui, sans-serif; fill: var(--ink-2); pointer-events: none; letter-spacing: -0.01em; }
.node.event .label { fill: var(--ink); font-weight: 680; }

.node.hot .body { stroke: var(--accent); stroke-width: 2.2; }
.node.hot .halo { fill: color-mix(in srgb, var(--accent) 12%, transparent); }
.node.near .body { stroke: var(--ink-3); }
.node.dim { opacity: .18; }

.graph-controls { position: absolute; top: 12px; right: 12px; display: flex; flex-direction: column; gap: 6px; }
.graph-controls button { width: 38px; height: 38px; min-height: 38px; padding: 0; border-radius: 10px; background: var(--surface); border: 1px solid var(--line-2); font-size: 1.05rem; box-shadow: var(--shadow-1); line-height: 1; }
.graph-controls button:hover { border-color: var(--accent); color: var(--accent); }
.graph-hint { position: absolute; bottom: 12px; left: 14px; font-size: .78rem; color: var(--ink-3); background: color-mix(in srgb, var(--surface) 82%, transparent); backdrop-filter: blur(6px); padding: 5px 12px; border-radius: 999px; border: 1px solid var(--line); max-width: calc(100% - 90px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.graph-hint b { color: var(--ink); }
</style>

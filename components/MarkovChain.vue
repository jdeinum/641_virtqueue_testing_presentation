<script setup lang="ts">
// A tiny lost kick under the uniform strategy, as a Markov chain. The driver
// kicks then waits; the buggy device clears then waits. step builds it up:
//   0 the start state, 1 its two ½ branches, 2 the whole chain,
//   4+ the bug path in red. The slide passes step = 2: the whole chain.
import { computed } from 'vue'

// solve > 0 walks the chain backwards: h(s) = chance of reaching the bug
// from s. 1 the ends (h = 1 at the bug, 0 at a clean end), 2 the states one
// step before them, 3 the next layer, 4 the start: h(s0) = p_b.
const props = withDefaults(defineProps<{ step: number; solve?: number }>(), { solve: 0 })
const s = computed(() => props.step)

type Node = { id: string; x: number; y: number; top: string; bot: string; at: number; kind?: 'bug' | 'ok'; h: string; solveAt: number }
const nodes: Node[] = [
  { id: 's0', x: 90, y: 165, top: 'drv: kick · dev: clear', bot: 'pending = 0', at: 0, h: '1/2', solveAt: 4 },
  { id: 'a', x: 350, y: 70, top: 'drv: wait · dev: clear', bot: 'pending = 1', at: 1, h: '1', solveAt: 2 },
  { id: 'b', x: 350, y: 260, top: 'drv: kick · dev: wait', bot: 'pending = 0', at: 1, h: '0', solveAt: 3 },
  { id: 'bug', x: 610, y: 70, top: 'both waiting', bot: 'deadlock', at: 2, kind: 'bug', h: '1', solveAt: 1 },
  { id: 'c', x: 610, y: 260, top: 'drv: wait · dev: wake', bot: 'pending = 1', at: 2, h: '0', solveAt: 2 },
  { id: 'ok', x: 870, y: 260, top: 'request served', bot: 'clean end', at: 2, kind: 'ok', h: '0', solveAt: 1 },
]
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
type Edge = { from: string; to: string; t: 1 | 2; label: string; p: string; at: number; bug?: boolean }
const edges: Edge[] = [
  { from: 's0', to: 'a', t: 1, label: 'kick', p: '1/2', at: 1, bug: true },
  { from: 's0', to: 'b', t: 2, label: 'clear', p: '1/2', at: 1 },
  { from: 'a', to: 'bug', t: 2, label: 'clear', p: '1', at: 2, bug: true },
  { from: 'b', to: 'c', t: 1, label: 'kick', p: '1', at: 2 },
  { from: 'c', to: 'ok', t: 2, label: 'serve', p: '1', at: 2 },
]
const NW = 168
const NH = 46
const on = (at: number) => (s.value >= at ? 1 : 0)
const hot = computed(() => s.value >= 4)
// edge endpoints on the node borders
function seg(e: Edge) {
  const a = byId[e.from]
  const b = byId[e.to]
  const dx = b.x - a.x
  const dy = b.y - a.y
  const k = (n: Node, sign: number) => {
    const tx = dx === 0 ? Infinity : NW / 2 / Math.abs(dx)
    const ty = dy === 0 ? Infinity : NH / 2 / Math.abs(dy)
    const t = Math.min(tx, ty)
    return { x: n.x + sign * dx * t, y: n.y + sign * dy * t }
  }
  return { p: k(a, 1), q: k(b, -1) }
}
// edge labels sit on either side of the line, never across it: the step
// name on the upper side, the probability on the lower side
function lab(e: Edge) {
  const { p, q } = seg(e)
  const mx = (p.x + q.x) / 2
  const my = (p.y + q.y) / 2
  const dx = q.x - p.x
  const dy = q.y - p.y
  if (Math.abs(dy) < 1) return { n: { x: mx, y: my - 9, a: 'middle' }, p: { x: mx, y: my + 24, a: 'middle' } }
  // diagonal: the name goes up and to the left of the line, the
  // probability down and to the right (or mirrored for a falling edge)
  const up = dy < 0
  return {
    n: { x: mx + (up ? -8 : 8), y: my - 8, a: up ? 'end' : 'start' },
    p: { x: mx + (up ? 10 : -10), y: my + 20, a: up ? 'start' : 'end' },
  }
}
const color = (t: 1 | 2) => (t === 1 ? 'var(--c-driver)' : 'var(--c-device)')
const working = (n: Node) => props.solve > 0 && props.solve === n.solveAt
const stroke = (n: Node) =>
  working(n) ? 'var(--c-accent)' :
  hot.value && n.id === 'a' ? 'var(--c-bug)' : 'var(--c-grid)'
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <svg class="fig" viewBox="0 0 960 330" width="100%">
      <defs>
        <marker id="mc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="var(--c-muted)" />
        </marker>
      </defs>
      <g v-for="e in edges" :key="e.from + e.to" :opacity="on(e.at)">
        <line :x1="seg(e).p.x" :y1="seg(e).p.y" :x2="seg(e).q.x" :y2="seg(e).q.y"
          :style="{ stroke: hot && e.bug ? 'var(--c-bug)' : color(e.t) }" :stroke-width="hot && e.bug ? 3 : 1.5"
          marker-end="url(#mc-arrow)" />
        <text :x="lab(e).n.x" :y="lab(e).n.y" :text-anchor="lab(e).n.a"
          class="mono" :style="{ fontSize: '13px', fill: color(e.t) }">T{{ e.t }} {{ e.label }}</text>
        <text :x="lab(e).p.x" :y="lab(e).p.y" :text-anchor="lab(e).p.a"
          class="mono" font-weight="700" :style="{ fontSize: '18px', fill: hot && e.bug ? 'var(--c-bug)' : 'var(--c-fg)' }">{{ e.p }}</text>
      </g>
      <g v-for="n in nodes" :key="n.id" :opacity="on(n.at)">
        <rect :x="n.x - NW / 2" :y="n.y - NH / 2" :width="NW" :height="NH" rx="6" fill="var(--c-cell-head)"
          :style="{ stroke: stroke(n) }" stroke-width="2" />
        <text :x="n.x" :y="n.y - 4" text-anchor="middle" class="mono" style="font-size:11px">{{ n.top }}</text>
        <text :x="n.x" :y="n.y + 14" text-anchor="middle" class="mono" font-weight="700"
          :style="{ fontSize: '12.5px', fill: n.kind === 'bug' ? 'var(--c-bug)' : n.kind === 'ok' ? 'var(--c-ok)' : 'var(--c-fg)' }">{{ n.bot }}</text>
      </g>
      <text x="90" y="128" text-anchor="middle" class="muted" style="font-size:12px">start</text>
      <!-- backward solve: h under each node -->
      <text v-for="n in nodes" :key="'h' + n.id" :x="n.x" :y="n.y + NH / 2 + 20" text-anchor="middle" class="mono"
        :opacity="solve >= n.solveAt ? 1 : 0" font-weight="700"
        :style="{ fontSize: '14px', fill: n.id === 's0' ? 'var(--c-accent)' : 'var(--c-fg)' }">h = {{ n.h }}</text>
    </svg>

  </div>
</template>

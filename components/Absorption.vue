<script setup lang="ts">
// Solving a tiny state graph backwards, the way the harness does. Clicks: 1
// terminals get h = 1 (bug) or 0 (clean end), 2..4 each state takes the
// weighted average of its successors, ending with h(s0) = p_b. No captions:
// the speaker notes carry the explanation.
import { computed } from 'vue'

const props = defineProps<{ step: number }>()

const nodes: Record<string, { x: number; y: number; h: number; at: number; label?: string }> = {
  s0: { x: 90, y: 160, h: 0.5, at: 4 },
  a: { x: 250, y: 80, h: 0.75, at: 3 },
  b: { x: 250, y: 240, h: 0.25, at: 3 },
  c: { x: 410, y: 160, h: 0.5, at: 2 },
  bug: { x: 570, y: 80, h: 1, at: 1, label: 'bug' },
  ok: { x: 570, y: 240, h: 0, at: 1, label: 'clean' },
}
const edges: [string, string][] = [
  ['s0', 'a'], ['s0', 'b'], ['a', 'c'], ['a', 'bug'], ['b', 'c'], ['b', 'ok'], ['c', 'bug'], ['c', 'ok'],
]
const known = (n: string) => props.step >= nodes[n].at
const working = computed(() => Object.keys(nodes).filter((n) => nodes[n].at === props.step))
const line = (a: string, b: string) => {
  const A = nodes[a]
  const B = nodes[b]
  const dx = B.x - A.x
  const dy = B.y - A.y
  const l = Math.hypot(dx, dy)
  const r = 26
  return { x1: A.x + (dx / l) * r, y1: A.y + (dy / l) * r, x2: B.x - (dx / l) * (r + 4), y2: B.y - (dy / l) * (r + 4) }
}
const fill = (n: string) =>
  n === 'bug' ? 'var(--c-bug)' : n === 'ok' ? 'var(--c-ok)' : working.value.includes(n) ? 'var(--c-accent)' : 'var(--c-cell)'
</script>

<template>
  <svg class="fig" viewBox="0 0 680 330" width="100%">
    <defs>
      <marker id="ab-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0 0 L10 5 L0 10 z" fill="var(--c-muted)" />
      </marker>
    </defs>
    <g v-for="[a, b] in edges" :key="a + b">
      <line v-bind="line(a, b)" stroke="var(--c-muted)" stroke-width="1.5" marker-end="url(#ab-arrow)" />
      <text :x="(nodes[a].x + nodes[b].x) / 2" :y="(nodes[a].y + nodes[b].y) / 2 - 6" text-anchor="middle"
        style="font-size:12px" class="muted">½</text>
    </g>
    <g v-for="(n, id) in nodes" :key="id">
      <circle :cx="n.x" :cy="n.y" r="26" :fill="fill(id)" :fill-opacity="id === 'bug' || id === 'ok' ? 0.35 : 1"
        stroke="var(--c-fg)" stroke-width="1.2" />
      <text :x="n.x" :y="n.y + 5" text-anchor="middle" style="font-size:14px" class="mono">{{ n.label ?? id }}</text>
      <text v-if="known(id)" :x="n.x" :y="n.y + 46" text-anchor="middle" style="font-size:14px" class="mono"
        :fill="id === 's0' ? 'var(--c-accent)' : 'var(--c-fg)'" :font-weight="id === 's0' ? 700 : 400">
        h = {{ n.h }}
      </text>
    </g>
  </svg>
</template>

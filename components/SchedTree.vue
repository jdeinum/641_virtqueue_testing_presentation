<script setup lang="ts">
// The report's scheduling tree figure, animated. Clicks: 0 the decision at step
// s, 1 the decision at s + 1 where T2 is not enabled, 2 a whole run is one path.
import { computed } from 'vue'

const props = defineProps<{ step: number }>()

type N = [number, number] // (x, depth)
const key = (n: N) => `${n[0]},${n[1]}`

function children(n: N): N[] {
  const [x, d] = n
  if (d === 0) return [[1, 1], [5, 1]]
  if (d === 1) return [[x - 1, 2], [x + 1, 2]]
  if (key(n) === '0,2') return [[-1, 3], [1, 3]]
  return []
}

const disabled = computed(() => (props.step >= 1 ? ['0,2'] : []))
const cur = computed<N>(() => (props.step >= 1 ? [0, 2] : [1, 1]))
const path = computed(() =>
  props.step >= 2
    ? ['3,0>1,1', '1,1>0,2', '0,2>-1,3']
    : props.step >= 1
      ? ['3,0>1,1', '1,1>0,2']
      : ['3,0>1,1'],
)

type E = { a: N; b: N; k: number }
const edges = computed(() => {
  const out: E[] = []
  const walk = (n: N) =>
    children(n).forEach((c, k) => {
      if (k === 1 && disabled.value.includes(key(n))) return
      out.push({ a: n, b: c, k })
      walk(c)
    })
  walk([3, 0])
  return out
})
const nodes = computed(() => [[3, 0] as N, ...edges.value.map((e) => e.b)])
const leaves = computed(() => nodes.value.filter((n) => children(n).length === 0))

const X = (x: number) => 110 + (x + 1) * 52
const Y = (d: number) => 40 + d * 72
const probs = computed(() => (props.step >= 1 ? ['1', '0'] : ['½', '½']))
</script>

<template>
  <svg class="fig" viewBox="0 0 760 330" width="100%">
    <!-- depth labels -->
    <text v-for="(l, d) in ['s − 1', 's', 's + 1', 's + 2']" :key="l" :x="40" :y="Y(d) + 5"
      class="muted" style="font-size:14px">{{ l }}</text>

    <!-- edges -->
    <g v-for="e in edges" :key="`${key(e.a)}>${key(e.b)}`">
      <line :x1="X(e.a[0])" :y1="Y(e.a[1])" :x2="X(e.b[0])" :y2="Y(e.b[1])"
        :stroke="path.includes(`${key(e.a)}>${key(e.b)}`) ? 'var(--c-fg)' : 'var(--c-grid)'"
        :stroke-width="path.includes(`${key(e.a)}>${key(e.b)}`) ? 3 : 1.5" />
      <text :x="(X(e.a[0]) + X(e.b[0])) / 2 + (e.k === 0 ? -16 : 8)" :y="(Y(e.a[1]) + Y(e.b[1])) / 2"
        style="font-size:12px" :fill="e.k === 0 ? 'var(--c-driver)' : 'var(--c-device)'">T{{ e.k + 1 }}</text>
    </g>
    <!-- the tree continues below each leaf -->
    <g v-for="n in leaves" :key="`stub-${key(n)}`" stroke="var(--c-grid)" stroke-dasharray="2 3">
      <line :x1="X(n[0])" :y1="Y(n[1])" :x2="X(n[0]) - 14" :y2="Y(n[1]) + 24" />
      <line :x1="X(n[0])" :y1="Y(n[1])" :x2="X(n[0]) + 14" :y2="Y(n[1]) + 24" />
    </g>
    <!-- nodes -->
    <circle v-for="n in nodes" :key="key(n)" :cx="X(n[0])" :cy="Y(n[1])" r="9"
      :fill="key(n) === key(cur) ? 'var(--c-accent)' : 'var(--c-cell)'" stroke="var(--c-fg)" stroke-width="1.2" />

    <!-- probability table -->
    <g transform="translate(560,90)">
      <text x="0" y="0" font-weight="700" style="font-size:15px">Thread</text>
      <text x="110" y="0" font-weight="700" style="font-size:15px">P(pick)</text>
      <line x1="0" y1="10" x2="170" y2="10" stroke="var(--c-grid)" />
      <text x="0" y="40" fill="var(--c-driver)" style="font-size:15px">T1</text>
      <text x="130" y="40" class="mono" style="font-size:16px">{{ probs[0] }}</text>
      <text x="0" y="72" fill="var(--c-device)" style="font-size:15px" :opacity="step >= 1 ? 0.4 : 1">T2</text>
      <text x="130" y="72" class="mono" style="font-size:16px">{{ probs[1] }}</text>
    </g>

  </svg>
</template>

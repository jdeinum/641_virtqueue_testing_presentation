<script setup lang="ts">
// The base model, before any restriction: two small functions sharing x.
// Clicks:
//   0      thread 1 and thread 2 side by side, every line numbered (the
//          scheduler may pause before any of them)
//   1      thread 2 slides below thread 1, making room for the tree
//   2      the root of the scheduling tree (x = 1)
//   3..5   interleaving A, one state per click: T1, T1, T1
//   6..8   interleaving B, one state per click: T2, T1, T2
import { computed } from 'vue'

const props = defineProps<{ step: number }>()
const s = computed(() => props.step)

type Line = { code: string; shared: boolean }
const threads = [
  {
    name: 'Thread 1',
    color: 'var(--c-driver)',
    lines: [
      { code: 'a = x', shared: true },
      { code: 'a = a + 1', shared: false },
      { code: 'x = a', shared: true },
    ] as Line[],
  },
  {
    name: 'Thread 2',
    color: 'var(--c-device)',
    lines: [
      { code: 'b = x', shared: true },
      { code: 'b = b * 2', shared: false },
      { code: 'x = b', shared: true },
    ] as Line[],
  },
]

const LH = 28
const HW = 150 // width of a code line's highlight
const listings = threads
// thread 2 starts beside thread 1, then moves below it
const place = (i: number) =>
  i === 0 ? 'translate(0px, 0px)' : s.value >= 1 ? 'translate(0px, 140px)' : 'translate(480px, 0px)'
// shared memory sits between the threads, and follows thread 2's move
const memPlace = computed(() => (s.value >= 1 ? 'translate(200px, 93px)' : 'translate(300px, 30px)'))

// the scheduling tree: two interleavings of height 3, one state per click.
// t / line: the step taken to reach the node. T1 branches left, T2 right.
type Node = { id: string; parent?: string; x: number; y: number; at: number; t?: 1 | 2; line?: number; x_: number; a: string; b: string; taken?: (1 | 2)[] }
const nodes: Node[] = [
  { id: 'r', x: 600, y: 30, at: 2, x_: 1, a: '–', b: '–' },
  { id: 'a1', parent: 'r', x: 512, y: 110, at: 3, t: 1, line: 1, x_: 1, a: '1', b: '–', taken: [1] },
  { id: 'a2', parent: 'a1', x: 462, y: 190, at: 4, t: 1, line: 2, x_: 1, a: '2', b: '–', taken: [1] },
  { id: 'a3', parent: 'a2', x: 424, y: 270, at: 5, t: 1, line: 3, x_: 2, a: '2', b: '–', taken: [] },
  { id: 'b1', parent: 'r', x: 688, y: 110, at: 6, t: 2, line: 1, x_: 1, a: '–', b: '1', taken: [1] },
  { id: 'b2', parent: 'b1', x: 640, y: 190, at: 7, t: 1, line: 1, x_: 1, a: '1', b: '1', taken: [2] },
  { id: 'b3', parent: 'b2', x: 690, y: 270, at: 8, t: 2, line: 2, x_: 1, a: '1', b: '2', taken: [] },
]
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
const NW = 92
const NH = 44
const shown = (n: Node) => s.value >= n.at
const current = computed(() => nodes.find((n) => n.at === s.value))
// x as of the tree state on screen
const xNow = computed(() => current.value?.x_ ?? 1)
// the line just executed, highlighted in the code
const execAt = (t: number, i: number) =>
  current.value?.t === t + 1 && current.value?.line === i + 1
// faint stubs for the branches not taken: the tree keeps going
const stubs = computed(() =>
  nodes
    .filter((n) => n.taken && shown(n))
    .flatMap((n) => ([1, 2] as const).filter((t) => !n.taken!.includes(t)).map((t) => ({ n, t }))),
)
const treeOn = computed(() => s.value >= 2)
</script>

<template>
  <div class="relative">
    <svg class="fig" viewBox="0 0 800 360" width="100%">
      <!-- shared memory -->
      <g class="mover" :style="{ transform: memPlace }">
        <rect width="110" height="64" rx="6" fill="var(--c-cell-head)" stroke="var(--c-grid)" stroke-width="1.5" />
        <text x="55" y="20" text-anchor="middle" class="muted" style="font-size:12px">shared memory</text>
        <text x="55" y="48" text-anchor="middle" class="mono" style="font-size:19px" font-weight="700">x = {{ xNow }}</text>
      </g>

      <!-- the two threads; a number is a point where the scheduler may pause -->
      <g v-for="(l, t) in listings" :key="l.name" class="mover" :style="{ transform: place(t) }">
        <g>
          <text x="0" y="16" font-weight="700" style="font-size:17px" :fill="l.color">{{ l.name }}</text>
          <g v-for="(line, i) in l.lines" :key="i" :transform="`translate(0,${26 + i * LH})`">
            <rect x="28" y="0" :width="HW" :height="LH - 3" rx="4" fill="var(--c-accent)"
              :opacity="execAt(t, i) ? 0.25 : 0" />
            <text x="20" y="18" text-anchor="end" class="mono" style="font-size:15px; fill: var(--c-accent)"
              font-weight="700">{{ i + 1 }}</text>
            <text x="38" y="18" class="mono" style="font-size:17px">{{ line.code }}</text>
          </g>
        </g>
      </g>

      <!-- the scheduling tree, from click 2 -->
      <g :opacity="treeOn ? 1 : 0">
        <g v-for="st in stubs" :key="st.n.id + st.t">
          <line :x1="st.n.x" :y1="st.n.y + NH / 2" :x2="st.n.x + (st.t === 1 ? -26 : 26)" :y2="st.n.y + NH / 2 + 22"
            stroke="var(--c-grid)" stroke-dasharray="3 3" />
        </g>
        <g v-for="n in nodes.filter((n) => n.parent)" :key="'e' + n.id" :opacity="shown(n) ? 1 : 0">
          <line :x1="byId[n.parent!].x" :y1="byId[n.parent!].y + NH / 2" :x2="n.x" :y2="n.y - NH / 2"
            :stroke="n.t === 1 ? 'var(--c-driver)' : 'var(--c-device)'" stroke-width="1.5" />
          <text :x="(byId[n.parent!].x + n.x) / 2 + (n.t === 1 ? -10 : 10)" :y="(byId[n.parent!].y + n.y) / 2 + 4"
            :text-anchor="n.t === 1 ? 'end' : 'start'" class="mono" style="font-size:13px"
            :fill="n.t === 1 ? 'var(--c-driver)' : 'var(--c-device)'">T{{ n.t }}:{{ n.line }}</text>
        </g>
        <g v-for="n in nodes" :key="n.id" :opacity="shown(n) ? 1 : 0">
          <rect :x="n.x - NW / 2" :y="n.y - NH / 2" :width="NW" :height="NH" rx="6" fill="var(--c-cell-head)"
            :stroke="current?.id === n.id ? 'var(--c-accent)' : 'var(--c-grid)'" stroke-width="1.5" />
          <text :x="n.x" :y="n.y - 2" text-anchor="middle" class="mono" style="font-size:15px" font-weight="700">x = {{ n.x_ }}</text>
          <text :x="n.x" :y="n.y + 13" text-anchor="middle" class="mono muted" style="font-size:12px">a={{ n.a }} b={{ n.b }}</text>
        </g>
        <text x="600" y="345" text-anchor="middle" class="muted" style="font-size:13px" :opacity="s >= 8 ? 1 : 0">
          2 of the 20 interleavings of 3 + 3 steps
        </text>
      </g>
    </svg>

  </div>
</template>

<style scoped>
.mover {
  transition: transform 0.7s ease;
}
</style>

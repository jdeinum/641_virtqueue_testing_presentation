<script setup lang="ts">
// The problem: real programs have many more instructions and many more
// threads than the base model, and the number of interleavings of n threads
// that each take k steps, (nk)! / (k!)^n, explodes. Clicks:
//   0 n threads, each with k instructions (the ⋮ hides the rest)
//   1 the formula
//   2 an empty table
//   3 the k axis: label and column headers
//   4 the n axis: label and row headers
//   5 the n = 2 row
//   6 n = 3
//   7 n = 4
//   8 any n, and unbounded k: infinitely many schedules
import { computed } from 'vue'

const props = defineProps<{ step: number }>()
const s = computed(() => props.step)

const threads = [
  { name: 'Thread 1', color: 'var(--c-driver)', lines: ['a = x', 'a = a + 1', 'x = a'], last: 'y = a' },
  { name: 'Thread 2', color: 'var(--c-device)', lines: ['b = x', 'b = b * 2', 'x = b'], last: 'b = y' },
  { name: 'Thread n', color: 'var(--c-fg)', lines: ['z = y', 'z = f(z)', 'y = z'], last: 'x = z' },
]

const cols = ['3', '20', '100', '1000', '∞']
const table: { n: string; vals: string[] }[] = [
  { n: '2', vals: ['20', '1.4 × 10<sup>11</sup>', '9.1 × 10<sup>58</sup>', '2.0 × 10<sup>600</sup>', '∞'] },
  { n: '3', vals: ['1680', '5.8 × 10<sup>26</sup>', '3.8 × 10<sup>140</sup>', '6.4 × 10<sup>1427</sup>', '∞'] },
  { n: '4', vals: ['3.7 × 10<sup>5</sup>', '2.0 × 10<sup>45</sup>', '8.4 × 10<sup>236</sup>', '7.0 × 10<sup>2402</sup>', '∞'] },
  { n: 'any', vals: ['…', '…', '…', '…', '∞'] },
]
// rows appear one per click; the last click adds "any" and lights up ∞
const ROW0 = 5
const rowOn = (r: number) => s.value >= ROW0 + r
const tableOn = computed(() => s.value >= 2)
const kOn = computed(() => s.value >= 3)
const nOn = computed(() => s.value >= 4)
// infeasible to enumerate: over a week of work. At 10^7 interleavings a
// second a week is about 6 × 10^12, so that means more than that, unbounded
// runs, or unbounded threads. Feasible: 20, 1680, 3.7 × 10^5, and
// 1.4 × 10^11 (about 4 hours).
const feasible = new Set(['0,0', '1,0', '2,0', '0,1'])
// a cell's red box shows up with its row
const cellClass = (r: number, c: number) => (feasible.has(`${r},${c}`) ? '' : 'hl-bug')
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- n threads, k instructions each -->
    <div class="grid grid-cols-[1fr_1fr_auto_1fr] gap-6 items-start font-mono">
      <template v-for="(t, i) in threads" :key="t.name">
        <div v-if="i === 2" class="self-center text-3xl opacity-60 px-2">…</div>
        <div>
          <div class="font-sans font-bold mb-1" :style="{ color: t.color }">{{ t.name }}</div>
          <div v-for="(l, j) in t.lines" :key="j" class="flex gap-3 leading-6">
            <span class="w-6 text-right font-bold" style="color: var(--c-accent)">{{ j + 1 }}</span><span>{{ l }}</span>
          </div>
          <div class="flex gap-3 leading-6 opacity-60"><span class="w-6" /><span>⋮</span></div>
          <div class="flex gap-3 leading-6">
            <span class="w-6 text-right font-bold" style="color: var(--c-accent)"><i>k</i></span><span>{{ t.last }}</span>
          </div>
        </div>
      </template>
    </div>

    <!-- interleavings -->
    <div class="flex flex-col items-center gap-2 transition-opacity duration-500" :class="s >= 1 ? 'opacity-100' : 'opacity-0'">
      <div class="text-lg">
        interleavings of <i>n</i> threads, <i>k</i> steps each:
        <span class="font-mono ml-2 whitespace-nowrap">(nk)! / (k!)<sup>n</sup></span>
      </div>
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 fade" :class="{ on: tableOn }">
        <div />
        <div class="text-center text-sm mb-1 fade" :class="{ on: kOn }"><i>k</i>: steps per thread</div>
        <div />
        <div class="text-sm text-right whitespace-nowrap fade" :class="{ on: nOn }"><i>n</i>: num threads</div>
        <table class="bound">
          <thead>
            <tr>
              <th class="corner" />
              <th v-for="c in cols" :key="c" :class="kOn ? 'on' : 'off'">{{ c }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, r) in table" :key="row.n">
              <th :class="nOn ? 'on' : 'off'">{{ row.n }}</th>
              <td v-for="(v, c) in row.vals" :key="c" :class="[cellClass(r, c), rowOn(r) ? 'on' : 'off']" v-html="v" />
            </tr>
          </tbody>
        </table>
        <!-- legend, with the first red box -->
        <div class="flex items-center gap-2 text-sm fade whitespace-nowrap" :class="{ on: s >= ROW0 }">
          <span class="legend-swatch" /> infeasible <span class="opacity-60">(&gt; 1 week)</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bound {
  margin: 0;
  border-collapse: collapse;
  font-size: 0.85rem;
  border: 1px solid var(--c-grid);
}
.bound th,
.bound td {
  padding: 5px 12px;
  white-space: nowrap;
  text-align: center;
  border: 1px solid var(--c-grid);
  transition: all 0.4s ease;
}
.bound td {
  min-width: 100px;
  font-variant-numeric: tabular-nums;
}
.bound thead th,
.bound tbody th {
  background: var(--c-cell-head);
  font-weight: 700;
}
.bound .corner {
  background: var(--c-cell);
}
.bound .off {
  color: transparent;
}
.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}
.fade.on {
  opacity: 1;
}
.legend-swatch {
  display: inline-block;
  width: 18px;
  height: 14px;
  border: 2px solid var(--c-bug);
  border-radius: 2px;
}
.hl-bug.on {
  color: var(--c-bug);
  box-shadow: inset 0 0 0 2px var(--c-bug);
}
</style>

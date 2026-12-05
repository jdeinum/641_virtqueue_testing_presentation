<script setup lang="ts">
// Why the problem has to be bounded: the number of interleavings of n threads
// that each take k steps is (nk)! / (k!)^n. Clicks: 1 the table, 2 unbounded
// steps never finish, 3 a device-driver pair fixes n = 2, 4 the request limit r
// bounds k.
const props = defineProps<{ step: number }>()

const cols = ['5', '10', '20', '50', 'unbounded']
const rows: { n: string; vals: string[] }[] = [
  { n: '2', vals: ['252', '1.8 × 10<sup>5</sup>', '1.4 × 10<sup>11</sup>', '1.0 × 10<sup>29</sup>', '∞'] },
  { n: '3', vals: ['7.6 × 10<sup>5</sup>', '5.5 × 10<sup>12</sup>', '5.8 × 10<sup>26</sup>', '2.0 × 10<sup>69</sup>', '∞'] },
  { n: '4', vals: ['1.2 × 10<sup>10</sup>', '4.7 × 10<sup>21</sup>', '2.0 × 10<sup>45</sup>', '9.2 × 10<sup>116</sup>', '∞'] },
  { n: 'any', vals: ['…', '…', '…', '…', '∞'] },
]

const isInf = (c: number) => c === cols.length - 1
const cellClass = (r: number, c: number) => {
  const s = props.step
  if (s >= 4) return r === 0 && !isInf(c) ? 'hl-ok' : 'dim'
  if (s >= 3) return r === 0 ? 'hl-row' : 'dim'
  if (s >= 2) return isInf(c) ? 'hl-bug' : ''
  return ''
}
</script>

<template>
  <div class="transition-opacity duration-500" :class="step >= 1 ? 'opacity-100' : 'opacity-0'">
    <div class="text-center mt-2 mb-5 text-xl">
      interleavings of <i>n</i> threads, <i>k</i> steps each:
      <span class="font-mono ml-2">(nk)! / (k!)<sup>n</sup></span>
    </div>
    <table class="bound">
      <thead>
        <tr>
          <th colspan="2" />
          <th :colspan="cols.length" class="axis">steps <i>k</i></th>
        </tr>
        <tr>
          <th colspan="2" />
          <th v-for="(c, i) in cols" :key="c" :class="step >= 2 && step < 3 && isInf(i) ? 'hl-bug' : ''">{{ c }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, r) in rows" :key="row.n">
          <th v-if="r === 0" :rowspan="rows.length" class="axis axis-left">threads <i>n</i></th>
          <th :class="step >= 3 && r === 0 ? 'hl-row-head' : ''">{{ row.n }}</th>
          <td v-for="(v, c) in row.vals" :key="c" :class="cellClass(r, c)" v-html="v" />
        </tr>
      </tbody>
    </table>
    <div class="flex justify-center gap-12 mt-6 text-lg">
      <span class="transition-opacity duration-500" :class="step >= 3 ? 'opacity-100' : 'opacity-0'"
        style="color: var(--c-accent)">n = 2: one device, one driver</span>
      <span class="transition-opacity duration-500" :class="step >= 4 ? 'opacity-100' : 'opacity-0'"
        style="color: var(--c-ok)">k bounded: at most r requests</span>
    </div>
  </div>
</template>

<style scoped>
.bound {
  margin: 0 auto;
  border-collapse: separate;
  border-spacing: 4px;
  font-size: 1.05rem;
}
.bound th,
.bound td {
  padding: 7px 14px;
  white-space: nowrap;
  text-align: center;
  border: none;
  border-radius: 4px;
  transition: all 0.4s ease;
}
.bound td {
  background: var(--c-cell);
  min-width: 120px;
  font-variant-numeric: tabular-nums;
}
.bound thead th {
  color: var(--c-muted);
  font-weight: 600;
}
.bound tbody th {
  font-weight: 700;
}
.bound .axis {
  color: var(--c-fg);
  font-weight: 400;
  padding-bottom: 0;
}
.bound .axis-left {
  padding-right: 4px;
}
.dim {
  opacity: 0.25;
}
.hl-bug {
  color: var(--c-bug) !important;
  box-shadow: inset 0 0 0 2px var(--c-bug);
}
.hl-row {
  box-shadow: inset 0 0 0 2px var(--c-accent);
}
.hl-row-head {
  color: var(--c-accent);
}
.hl-ok {
  box-shadow: inset 0 0 0 2px var(--c-ok);
}
</style>

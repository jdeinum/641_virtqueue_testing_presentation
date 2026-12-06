<script setup lang="ts">
// How far the exact PCT p_b sits above Burckhardt's bound 1 / (n k^(d-1)),
// queue size 2. Clicks: 1 ratio against depth d (6 requests), 2 ratio against
// run length k at d = 4.
import { bugColor, logScale, linScale, decades, pow10Label } from '../utils/chart'
import { looseByDepth, looseByK } from '../utils/results'
import BugLegend from './BugLegend.vue'

const props = defineProps<{ step: number }>()

const LO = 1
const HI = 1e8
const W = 400
const L = 74
const R = W - 44
const T = 34
const B = 300
const y = logScale(LO, HI, B, T)
const ticks = decades(LO, HI).filter((_, i) => i % 2 === 0)

const xd = linScale(1, 4, L + 10, R - 10)
const xk = linScale(0, 300, L, R)

const panels = [
  { key: 'd', title: 'against depth d', axis: 'PCT depth d (6 requests, k ≈ 120)', at: 2, data: looseByDepth, x: xd, xt: [1, 2, 3, 4] },
  { key: 'k', title: 'against k', axis: 'longest run k (d = 4)', at: 3, data: looseByK, x: xk, xt: [0, 100, 200, 300] },
]
const path = (x: (v: number) => number, pts: [number, number][]) =>
  pts.map(([a, v], i) => `${i ? 'L' : 'M'}${x(a).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
function endLabels(data: Record<number, [number, number][]>) {
  const ls = [1, 2, 3, 4].map((b) => ({ b, y: y(data[b][data[b].length - 1][1]) + 4 })).sort((a, c) => a.y - c.y)
  for (let i = 1; i < ls.length; i++) ls[i].y = Math.max(ls[i].y, ls[i - 1].y + 13)
  return ls
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="relative grid grid-cols-2 gap-6">
      <BugLegend class="absolute z-10" style="right: 0; top: -82px" :style="{ opacity: props.step >= 1 ? 1 : 0, transition: 'opacity 0.4s' }" />
      <svg v-for="pn in panels" :key="pn.key" class="fig" :viewBox="`0 0 ${W} 340`" width="100%"
        :style="{ opacity: props.step >= 1 ? 1 : 0, transition: 'opacity 0.4s' }">
        <text :x="L" y="18" font-weight="700" style="font-size:15px">{{ pn.title }}</text>
        <g v-for="t in ticks" :key="t">
          <line :x1="L" :x2="R" :y1="y(t)" :y2="y(t)" style="stroke: var(--c-grid)" />
          <text :x="L - 6" :y="y(t) + 4" text-anchor="end" class="mono" style="font-size:13px">{{ pow10Label(t) }}×</text>
        </g>
        <text v-for="t in pn.xt" :key="'x' + t" :x="pn.x(t)" :y="B + 16" text-anchor="middle" class="mono" style="font-size:13px">{{ t }}</text>
        <text x="14" :y="(T + B) / 2" text-anchor="middle" style="font-size:14px" :transform="`rotate(-90 14 ${(T + B) / 2})`">exact p<tspan baseline-shift="sub" style="font-size:9px">b</tspan> ÷ bound</text>
        <text :x="(L + R) / 2" :y="B + 34" text-anchor="middle" class="muted" style="font-size:12px">{{ pn.axis }}</text>

        <g v-for="b in [1, 2, 3, 4]" :key="b" :opacity="props.step >= pn.at ? 1 : 0" style="transition: opacity 0.4s">
          <path :d="path(pn.x, pn.data[b])" fill="none" :style="{ stroke: bugColor(b) }" stroke-width="2" stroke-linejoin="round" />
          <circle v-for="(p, i) in pn.data[b]" v-show="pn.key === 'd'" :key="i" :cx="pn.x(p[0])" :cy="y(p[1])" r="4"
            :style="{ fill: bugColor(b), stroke: 'var(--c-bg)' }" stroke-width="2" />
        </g>
        <text v-for="l in endLabels(pn.data)" :key="'l' + l.b" :opacity="props.step >= pn.at ? 1 : 0" :x="R + 6" :y="l.y" class="mono" style="font-size:11px">#{{ l.b }}</text>
      </svg>
    </div>
  </div>
</template>

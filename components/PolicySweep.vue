<script setup lang="ts">
// p_b against the scheduler's parameter, one line per bug, at queue size 2
// and 6 requests. Clicks: 1 biased(p), 2 sticky(s).
import { bugColor, logScale, linScale, decades, pow10Label } from '../utils/chart'
import { policies, uniformPb } from '../utils/results'
import BugLegend from './BugLegend.vue'

const props = defineProps<{ step: number }>()

const LO = 1e-7
const HI = 1
const W = 400
const L = 74
const R = W - 44
const T = 34
const B = 300
const x = linScale(0, 1, L, R)
const y = logScale(LO, HI, B, T)
const ticks = decades(LO, HI)
const xt = [0, 0.25, 0.5, 0.75, 1]

const panels = [
  { key: 'biased' as const, title: 'biased(p)', axis: 'p: chance the driver steps', at: 2 },
  { key: 'sticky' as const, title: 'sticky(s)', axis: 's: chance the last thread steps again', at: 3 },
]
// end labels: at each line's last value, pushed apart to stay 13px clear
function endLabels(key: 'biased' | 'sticky') {
  const ls = [1, 2, 3, 4].map((b) => {
    const pts = policies[key][b]
    return { b, y: y(pts[pts.length - 1][1]) + 4 }
  }).sort((a, c) => a.y - c.y)
  for (let i = 1; i < ls.length; i++) ls[i].y = Math.max(ls[i].y, ls[i - 1].y + 13)
  return ls
}
const path = (pts: [number, number][]) => pts.map(([p, v], i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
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
        <text :x="L - 6" :y="y(t) + 4" text-anchor="end" class="mono" style="font-size:13px">{{ pow10Label(t) }}</text>
      </g>
      <g v-for="t in xt" :key="t">
        <text :x="x(t)" :y="B + 16" text-anchor="middle" class="mono" style="font-size:13px">{{ t }}</text>
      </g>
      <text x="14" :y="(T + B) / 2" text-anchor="middle" style="font-size:14px" :transform="`rotate(-90 14 ${(T + B) / 2})`">exact p<tspan baseline-shift="sub" style="font-size:9px">b</tspan></text>
      <text :x="(L + R) / 2" :y="B + 34" text-anchor="middle" class="muted" style="font-size:12px">{{ pn.axis }}</text>

      <!-- uniform = 0.5 -->
      <line :x1="x(0.5)" :x2="x(0.5)" :y1="T" :y2="B" style="stroke: var(--c-muted)" stroke-dasharray="4 4" />
      <text :x="x(0.5) + 4" :y="T + 10" class="muted" style="font-size:11px">= uniform</text>

      <g v-for="b in [1, 2, 3, 4]" :key="b" :opacity="props.step >= pn.at ? 1 : 0" style="transition: opacity 0.4s">
        <path :d="path(policies[pn.key][b])" fill="none" :style="{ stroke: bugColor(b) }" stroke-width="2" stroke-linejoin="round" />
        <circle :cx="x(0.5)" :cy="y(uniformPb[b])" r="4" :style="{ fill: bugColor(b), stroke: 'var(--c-bg)' }" stroke-width="2" />

      </g>
      <text v-for="l in endLabels(pn.key)" :key="'l' + l.b" :opacity="props.step >= pn.at ? 1 : 0" :x="R + 6" :y="l.y" class="mono" style="font-size:11px">#{{ l.b }}</text>
    </svg>
  </div>
  </div>
</template>

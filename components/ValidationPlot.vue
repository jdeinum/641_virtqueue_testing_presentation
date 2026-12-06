<script setup lang="ts">
// Exact p_b against the sampled estimate (seeded runs until 1000 failures),
// every configuration in validate.csv with p_b > 0. Clicks:
//   0 axes and the y = x diagonal
//   1 the points, coloured by bug, shaped by strategy
import { bugColor, logScale, decades, pow10Label } from '../utils/chart'
import { validation } from '../utils/results'
import BugLegend from './BugLegend.vue'

const props = defineProps<{ step: number }>()

const LO = 1e-5
const HI = 1
const L = 70
const R = 430
const T = 16
const B = 376
const x = logScale(LO, HI, L, R)
const y = logScale(LO, HI, B, T)
const ticks = decades(LO, HI)

const shapes = ['uniform', 'biased', 'sticky', 'pct'] as const
const label: Record<string, string> = { uniform: 'uniform', biased: 'biased', sticky: 'sticky', pct: 'PCT' }
// marker path centred on 0,0, about 9px across
const marker: Record<string, string> = {
  uniform: 'M -4.5 0 a 4.5 4.5 0 1 0 9 0 a 4.5 4.5 0 1 0 -9 0',
  biased: 'M -4 -4 h 8 v 8 h -8 Z',
  sticky: 'M 0 -5 L 5 4 L -5 4 Z',
  pct: 'M 0 -5.5 L 5.5 0 L 0 5.5 L -5.5 0 Z',
}
</script>

<template>
  <div class="grid grid-cols-[3fr_1fr] gap-6 items-center">
    <svg class="fig mx-auto block" viewBox="0 0 450 420" style="height: 370px">
      <!-- grid and axes -->
      <g v-for="t in ticks" :key="t">
        <line :x1="L" :x2="R" :y1="y(t)" :y2="y(t)" style="stroke: var(--c-grid)" stroke-width="1" />
        <line :x1="x(t)" :x2="x(t)" :y1="T" :y2="B" style="stroke: var(--c-grid)" stroke-width="1" />
        <text :x="L - 8" :y="y(t) + 4" text-anchor="end" class="mono" style="font-size:16px">{{ pow10Label(t) }}</text>
        <text :x="x(t)" :y="B + 18" text-anchor="middle" class="mono" style="font-size:16px">{{ pow10Label(t) }}</text>
      </g>
      <text :x="(L + R) / 2" y="414" text-anchor="middle" style="font-size:15px">exact p<tspan baseline-shift="sub" style="font-size:11px">b</tspan></text>
      <text x="16" :y="(T + B) / 2" text-anchor="middle" style="font-size:15px" :transform="`rotate(-90 16 ${(T + B) / 2})`">sampled p<tspan baseline-shift="sub" style="font-size:11px">b</tspan></text>

      <!-- y = x -->
      <line :x1="x(LO)" :y1="y(LO)" :x2="x(HI)" :y2="y(HI)" style="stroke: var(--c-muted)" stroke-width="1.5" stroke-dasharray="5 4" />

      <!-- points -->
      <g :opacity="props.step >= 1 ? 1 : 0" style="transition: opacity 0.4s">
        <path v-for="(p, i) in validation" :key="i" :d="marker[p[1]]"
          :transform="`translate(${x(p[2])},${y(p[3])})`"
          :style="{ fill: bugColor(p[0]), stroke: 'var(--c-bg)' }" stroke-width="1.5" />
      </g>
    </svg>

    <!-- legends -->
    <div class="flex flex-col gap-5 text-sm" :style="{ opacity: props.step >= 1 ? 1 : 0, transition: 'opacity 0.4s' }">
      <BugLegend />
      <div class="flex flex-col gap-1 px-3 py-2 rounded border text-xs w-fit" style="border-color: var(--c-grid)">
        <div v-for="s in shapes" :key="s" class="flex items-center gap-2">
          <svg width="11" height="11" viewBox="-7 -7 14 14"><path :d="marker[s]" style="fill: var(--c-muted)" /></svg>{{ label[s] }}
        </div>
      </div>
    </div>
  </div>
</template>

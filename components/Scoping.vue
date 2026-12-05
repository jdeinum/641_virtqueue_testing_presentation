<script setup lang="ts">
// How the problem is made tractable, following the report. Clicks: 1 a device
// and driver are two threads, 2 the spec fixes each side's moves, 3 bounding
// the request count r bounds every run.
import { computed } from 'vue'
import { linScale, logScale } from '../utils/chart'

const props = defineProps<{ step: number }>()
const s = computed(() => props.step)

const constraints = [
  { title: 'Two parties', body: 'one driver, one device' },
  { title: 'The spec fixes the moves', body: 'each side follows a short script' },
  { title: 'Bound the requests r', body: 'every run ends' },
]

// one row per side: the program counters each one walks through (src/model)
const driver = ['write desc', 'write ring', 'publish idx', 'read avail_event', 'kick',
  'read used.idx', 'read used elem', 'arm used_event', 'recheck', 'wait']
const device = ['wait', 'read avail.idx', 'read ring', 'read desc', 'write used elem',
  'publish used.idx', 'read used_event', 'interrupt', 'arm avail_event', 'recheck']

// reachable states and longest run, bug 1 at q = 2 (results/full/pct_bound_q2.csv)
const sizes = [
  { r: 1, states: 50, k: 19 },
  { r: 2, states: 470, k: 41 },
  { r: 3, states: 1878, k: 60 },
  { r: 6, states: 32839, k: 117 },
  { r: 10, states: 267878, k: 193 },
  { r: 14, states: 854926, k: 269 },
]
const bx = linScale(0, sizes.length, 70, 540)
const by = logScale(10, 1e6, 250, 40)

const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : `${n}`)
</script>

<template>
  <div class="grid grid-cols-[2fr_5fr] gap-6 items-center">
    <!-- the constraints, one per click -->
    <div class="flex flex-col gap-3">
      <div v-for="(c, i) in constraints" :key="c.title" class="p-3 rounded border-2 transition-all duration-500"
        :class="s > i ? 'opacity-100' : 'opacity-0'"
        :style="{ borderColor: s === i + 1 ? 'var(--c-accent)' : 'var(--c-grid)' }">
        <div class="font-bold">{{ i + 1 }}. {{ c.title }}</div>
        <div class="text-sm opacity-70">{{ c.body }}</div>
      </div>
    </div>

    <svg class="fig" viewBox="0 0 600 300" width="100%">
      <!-- 1: two threads around shared memory -->
      <g v-if="s === 1">
        <rect x="40" y="90" width="140" height="80" rx="8" fill="var(--c-cell)" stroke="var(--c-driver)" stroke-width="2" />
        <text x="110" y="126" text-anchor="middle" font-weight="700" fill="var(--c-driver)">Driver</text>
        <text x="110" y="148" text-anchor="middle" class="muted" style="font-size:12px">guest kernel</text>
        <rect x="420" y="90" width="140" height="80" rx="8" fill="var(--c-cell)" stroke="var(--c-device)" stroke-width="2" />
        <text x="490" y="126" text-anchor="middle" font-weight="700" fill="var(--c-device)">Device</text>
        <text x="490" y="148" text-anchor="middle" class="muted" style="font-size:12px">VMM process</text>
        <rect x="225" y="100" width="150" height="60" rx="8" fill="var(--c-cell-head)" stroke="var(--c-grid)" />
        <text x="300" y="126" text-anchor="middle" style="font-size:13px">shared memory</text>
        <text x="300" y="144" text-anchor="middle" class="muted" style="font-size:11px">the virtqueue</text>
        <line x1="182" y1="130" x2="223" y2="130" stroke="var(--c-fg)" />
        <line x1="377" y1="130" x2="418" y2="130" stroke="var(--c-fg)" />
        <text x="300" y="220" text-anchor="middle" style="font-size:16px">n = 2: a device and its driver are a two-thread program</text>
        <text x="300" y="248" text-anchor="middle" class="muted" style="font-size:13px">
          96% of real concurrency bugs need ≤ 2 threads (Lu et al., 2008)
        </text>
      </g>

      <!-- 2: each side's script from the spec -->
      <g v-if="s === 2">
        <g v-for="(row, side) in [driver, device]" :key="side">
          <text x="0" :y="side === 0 ? 46 : 176" font-weight="700" style="font-size:14px"
            :fill="side === 0 ? 'var(--c-driver)' : 'var(--c-device)'">{{ side === 0 ? 'Driver' : 'Device' }}</text>
          <g v-for="(label, i) in row" :key="label + i"
            :transform="`translate(${(i % 5) * 120},${(side === 0 ? 56 : 186) + Math.floor(i / 5) * 40})`">
            <rect width="112" height="30" rx="5" fill="var(--c-cell)"
              :stroke="side === 0 ? 'var(--c-driver)' : 'var(--c-device)'" />
            <text x="56" y="19" text-anchor="middle" class="mono" style="font-size:10px">{{ label }}</text>
          </g>
        </g>
        <text x="300" y="290" text-anchor="middle" class="muted" style="font-size:13px">
          every step is fixed by the VIRTIO spec · only the interleaving is free
        </text>
      </g>

      <!-- 3: bounding r bounds the state space -->
      <g v-if="s >= 3">
        <text x="70" y="22" style="font-size:13px" class="muted">reachable states (log scale)</text>
        <line x1="66" x2="550" y1="250" y2="250" stroke="var(--c-grid)" />
        <g v-for="(z, i) in sizes" :key="z.r">
          <rect :x="bx(i) + 12" :y="by(z.states)" :width="bx(1) - bx(0) - 24" :height="250 - by(z.states)" rx="4"
            fill="var(--c-accent)" opacity="0.8" />
          <text :x="bx(i + 0.5)" :y="by(z.states) - 8" text-anchor="middle" class="mono" style="font-size:12px">{{ fmt(z.states) }}</text>
          <text :x="bx(i + 0.5)" y="270" text-anchor="middle" style="font-size:13px">r = {{ z.r }}</text>
          <text :x="bx(i + 0.5)" y="288" text-anchor="middle" class="muted" style="font-size:11px">k = {{ z.k }}</text>
        </g>
      </g>
    </svg>
  </div>
</template>

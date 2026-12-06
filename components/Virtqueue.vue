<script setup lang="ts">
// The report's split virtqueue figure, animated through one request's
// lifecycle. Every highlighted access is one scheduling point in the harness.
// Clicks 1..8: write descriptor, write ring entry, publish avail.idx, kick,
// device reads, device completes, interrupt, driver reclaims.
import { computed } from 'vue'

const props = defineProps<{ step: number }>()
const s = computed(() => props.step)

const cw = 84
const ch = 28
const cx = (i: number) => 200 + i * cw
const DRV = 'var(--c-driver)'
const DEV = 'var(--c-device)'

// who is touching what at this step
const hot = computed(() => {
  const h: Record<string, string> = {}
  if (s.value === 1) h.desc0 = DRV
  if (s.value === 2) h.avail0 = DRV
  if (s.value === 3) h.availIdx = DRV
  if (s.value === 5) Object.assign(h, { availIdx: DEV, avail0: DEV, desc0: DEV })
  if (s.value === 6) Object.assign(h, { used0: DEV, usedIdx: DEV })
  if (s.value === 8) Object.assign(h, { used0: DRV, usedIdx: DRV, desc0: DRV })
  return h
})
const descFilled = computed(() => s.value >= 1 && s.value < 8)
</script>

<template>
  <svg class="fig" viewBox="0 0 820 420" width="100%">
    <!-- driver and device -->
    <rect x="20" y="60" width="110" height="300" rx="6" fill="var(--c-cell-head)" :stroke="DRV" stroke-width="2" />
    <text x="75" y="215" text-anchor="middle" font-weight="700" :fill="DRV">Driver</text>
    <text x="75" y="237" text-anchor="middle" style="font-size:13px" :fill="DRV">thread 1</text>
    <rect x="690" y="60" width="110" height="300" rx="6" fill="var(--c-cell-head)" :stroke="DEV" stroke-width="2" />
    <text x="745" y="215" text-anchor="middle" font-weight="700" :fill="DEV">Device</text>
    <text x="745" y="237" text-anchor="middle" style="font-size:13px" :fill="DEV">thread 2</text>

    <!-- the rings and table all live in memory both threads share -->
    <rect x="178" y="38" width="464" height="336" rx="10" fill="none" style="stroke: var(--c-accent)" stroke-width="1.5" stroke-dasharray="6 4" />
    <rect x="190" y="30" width="146" height="16" fill="var(--c-bg)" />
    <text x="198" y="43" font-weight="700" style="font-size:12px; fill: var(--c-accent)">shared memory (state)</text>

    <!-- (b) available ring -->
    <text x="410" y="58" text-anchor="middle" style="font-size:13px" class="muted">available ring (driver → device)</text>
    <g>
      <rect :x="cx(0)" y="66" :width="cw" :height="ch" fill="var(--c-cell-head)"
        :stroke="hot.availIdx ?? 'var(--c-grid)'" :stroke-width="hot.availIdx ? 3 : 1" />
      <text :x="cx(0) + cw / 2" y="85" text-anchor="middle" class="mono" style="font-size:13px">idx: {{ s >= 3 ? 1 : 0 }}</text>
      <g v-for="i in 4" :key="`a${i}`">
        <rect :x="cx(i)" y="66" :width="cw" :height="ch" fill="var(--c-cell)"
          :stroke="i === 1 && hot.avail0 ? hot.avail0 : 'var(--c-grid)'" :stroke-width="i === 1 && hot.avail0 ? 3 : 1" />
        <text v-if="i === 1 && s >= 2" :x="cx(i) + cw / 2" y="85" text-anchor="middle" class="mono" style="font-size:13px">0</text>
      </g>
    </g>

    <!-- (a) descriptor table -->
    <text x="410" y="134" text-anchor="middle" style="font-size:13px" class="muted">descriptor table</text>
    <g v-for="(h, i) in ['#', 'addr', 'len', 'flags', 'next']" :key="h">
      <rect :x="cx(i)" y="142" :width="cw" :height="ch" fill="var(--c-cell-head)" stroke="var(--c-grid)" />
      <text :x="cx(i) + cw / 2" y="161" text-anchor="middle" style="font-size:12px" font-style="italic">{{ h }}</text>
    </g>
    <g v-for="r in 4" :key="`d${r}`">
      <rect :x="cx(0)" :y="142 + r * ch" :width="cw" :height="ch" fill="var(--c-cell-head)" stroke="var(--c-grid)" />
      <text :x="cx(0) + cw / 2" :y="161 + r * ch" text-anchor="middle" class="mono" style="font-size:12px">{{ r - 1 }}</text>
      <rect :x="cx(1)" :y="142 + r * ch" :width="cw * 4" :height="ch" fill="var(--c-cell)"
        :stroke="r === 1 && hot.desc0 ? hot.desc0 : 'var(--c-grid)'" :stroke-width="r === 1 && hot.desc0 ? 3 : 1" />
      <g v-if="r === 1 && descFilled" class="mono" style="font-size:12px">
        <text :x="cx(1) + cw / 2" :y="161 + ch" text-anchor="middle">0x1000</text>
        <text :x="cx(2) + cw / 2" :y="161 + ch" text-anchor="middle">512</text>
        <text :x="cx(3) + cw / 2" :y="161 + ch" text-anchor="middle">WRITE</text>
        <text :x="cx(4) + cw / 2" :y="161 + ch" text-anchor="middle">–</text>
      </g>
    </g>

    <!-- (c) used ring -->
    <g>
      <rect :x="cx(0)" y="316" :width="cw" :height="ch" fill="var(--c-cell-head)"
        :stroke="hot.usedIdx ?? 'var(--c-grid)'" :stroke-width="hot.usedIdx ? 3 : 1" />
      <text :x="cx(0) + cw / 2" y="335" text-anchor="middle" class="mono" style="font-size:13px">idx: {{ s >= 6 ? 1 : 0 }}</text>
      <g v-for="i in 4" :key="`u${i}`">
        <rect :x="cx(i)" y="316" :width="cw" :height="ch" fill="var(--c-cell)"
          :stroke="i === 1 && hot.used0 ? hot.used0 : 'var(--c-grid)'" :stroke-width="i === 1 && hot.used0 ? 3 : 1" />
        <text v-if="i === 1 && s >= 6" :x="cx(i) + cw / 2" y="335" text-anchor="middle" class="mono" style="font-size:12px">(0, 512)</text>
      </g>
    </g>
    <text x="410" y="362" text-anchor="middle" style="font-size:13px" class="muted">used ring (device → driver)</text>

    <!-- notifications -->
    <path d="M75 60 V30 H745 V60" fill="none" stroke-dasharray="6 4"
      :stroke="s === 4 ? DRV : 'var(--c-grid)'" :stroke-width="s === 4 ? 3 : 1.5" marker-end="url(#vq-arrow)" />
    <text x="410" y="24" text-anchor="middle" style="font-size:13px" :fill="s === 4 ? DRV : 'var(--c-muted)'">kick</text>
    <path d="M745 360 V390 H75 V360" fill="none" stroke-dasharray="6 4"
      :stroke="s === 7 ? DEV : 'var(--c-grid)'" :stroke-width="s === 7 ? 3 : 1.5" marker-end="url(#vq-arrow)" />
    <text x="410" y="406" text-anchor="middle" style="font-size:13px" :fill="s === 7 ? DEV : 'var(--c-muted)'">interrupt</text>
    <defs>
      <marker id="vq-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="var(--c-muted)" />
      </marker>
    </defs>
  </svg>
</template>

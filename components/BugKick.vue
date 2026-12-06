<script setup lang="ts">
// Bug 4 (kick lost while the device activates), drawn like the Why Care
// slides: code per thread, shared state in the middle, a schedule ribbon (one
// row per thread). Clicks:
//   0 the code: the buggy device starts by clearing any pending kick
//   1..4 a safe interleaving, chunk by chunk: the device clears and waits,
//        the driver's 5 steps, the device serves, the driver waits
//   5 its caption: the kick wakes the waiting device
//   6..9 the bug interleaving, chunk by chunk: the driver's 5 steps (the
//        kick sets pending), the clear that wipes it, the device waits, the
//        driver waits
//   10 its caption: both sides wait forever
import { computed } from 'vue'

const props = defineProps<{ step: number }>()
const s = computed(() => props.step)

const driverCode = ['write desc', 'write ring', 'avail.idx ← 1', 'read event', 'kick: pending ← 1', 'wait for used']
const deviceCode = ['pending ← 0', 'wait until pending', 'serve request']
// a comment after a device line, drawn muted so it reads as a comment
const deviceNote: Record<number, string> = { 0: '// clear it' }

type Cell = { who: 'drv' | 'dev'; line: number; label: string; p: number; mark?: 'bug' | 'ok'; chunk?: number }
const safe: Cell[] = [
  { who: 'dev', line: 1, label: 'clear', p: 0, chunk: 1 },
  { who: 'dev', line: 2, label: 'wait', p: 0, chunk: 1 },
  { who: 'drv', line: 1, label: 'desc', p: 0, chunk: 2 },
  { who: 'drv', line: 2, label: 'ring', p: 0, chunk: 2 },
  { who: 'drv', line: 3, label: 'idx', p: 0, chunk: 2 },
  { who: 'drv', line: 4, label: 'event', p: 0, chunk: 2 },
  { who: 'drv', line: 5, label: 'kick', p: 1, mark: 'ok', chunk: 2 },
  { who: 'dev', line: 3, label: 'serve', p: 0, chunk: 3 },
  { who: 'drv', line: 6, label: 'wait', p: 0, chunk: 4 },
]
const bad: Cell[] = [
  { who: 'drv', line: 1, label: 'desc', p: 0, chunk: 6 },
  { who: 'drv', line: 2, label: 'ring', p: 0, chunk: 6 },
  { who: 'drv', line: 3, label: 'idx', p: 0, chunk: 6 },
  { who: 'drv', line: 4, label: 'event', p: 0, chunk: 6 },
  { who: 'drv', line: 5, label: 'kick', p: 1, chunk: 6 },
  { who: 'dev', line: 1, label: 'clear', p: 0, mark: 'bug', chunk: 7 },
  { who: 'dev', line: 2, label: 'wait', p: 0, chunk: 8 },
  { who: 'drv', line: 6, label: 'wait', p: 0, chunk: 9 },
]
const BUG = 6
const full = computed(() => (s.value >= BUG ? bad : safe))
const cells = computed(() => full.value.filter((c) => c.chunk! <= s.value))
const pending = computed(() => {
  const c = cells.value
  return c.length ? c[c.length - 1].p : 0
})
// red once the clear has wiped the kick
const bug = computed(() => s.value >= BUG + 1)
// the waits that never return in the bug interleaving
const redLine = (who: 'drv' | 'dev', i: number) =>
  (who === 'dev' && i === 1 && s.value >= BUG + 2) || (who === 'drv' && i === 5 && s.value >= BUG + 3)

const CW = 58
// laid out for the whole schedule, so cells don't move as chunks appear
const x0 = computed(() => 400 - (full.value.length * CW) / 2)
const rowY = { drv: 204, dev: 254 }
const color = (w: 'drv' | 'dev') => (w === 'drv' ? 'var(--c-driver)' : 'var(--c-device)')
const stroke = (c: Cell) => (c.mark === 'bug' ? 'var(--c-bug)' : c.mark === 'ok' ? 'var(--c-ok)' : color(c.who))
</script>

<template>
  <svg class="fig" viewBox="0 0 800 364" width="100%">
    <!-- the two threads -->
    <g transform="translate(30,6)">
      <rect width="240" height="148" rx="6" fill="var(--c-cell)" stroke="var(--c-driver)" />
      <text style="fill: var(--c-driver)" x="12" y="24" font-weight="700">Driver</text>
      <text v-for="(l, i) in driverCode" :key="i" x="14" :y="48 + i * 18" class="mono" style="font-size:13px"
        :style="{ fill: redLine('drv', i) ? 'var(--c-bug)' : 'var(--c-fg)' }"
        :font-weight="redLine('drv', i) ? 700 : 400">{{ i + 1 }}  {{ l }}</text>
    </g>
    <g transform="translate(530,6)">
      <rect width="240" height="148" rx="6" fill="var(--c-cell)" stroke="var(--c-device)" />
      <text style="fill: var(--c-device)" x="12" y="24" font-weight="700">Device</text>
      <text v-for="(l, i) in deviceCode" :key="i" x="14" :y="48 + i * 18" class="mono" style="font-size:13px"
        :style="{ fill: redLine('dev', i) ? 'var(--c-bug)' : 'var(--c-fg)' }"
        :font-weight="redLine('dev', i) ? 700 : 400">{{ i + 1 }}  {{ l }}<tspan v-if="deviceNote[i]" dx="8" font-weight="400" style="fill: var(--c-muted)">{{ deviceNote[i] }}</tspan></text>
      <text x="14" y="126" class="muted" style="font-size:11px">buggy: clears before checking for work</text>
    </g>

    <!-- shared state -->
    <g transform="translate(400,72)">
      <rect x="-100" y="-48" width="200" height="96" rx="8" fill="var(--c-cell-head)"
        :stroke="bug ? 'var(--c-bug)' : 'var(--c-grid)'" stroke-width="2" />
      <text y="-22" text-anchor="middle" class="muted" style="font-size:13px">shared memory</text>
      <text y="20" text-anchor="middle" class="mono" style="font-size:24px" font-weight="700"
        :style="{ fill: bug ? 'var(--c-bug)' : 'var(--c-fg)' }">pending = {{ pending }}</text>
    </g>

    <!-- schedule ribbon, one row per thread -->
    <g :opacity="cells.length ? 1 : 0">
      <text :x="x0 - 12" :y="rowY.drv + 22" text-anchor="end" font-weight="700" style="font-size:13px; fill: var(--c-driver)">Driver</text>
      <text :x="x0 - 12" :y="rowY.dev + 22" text-anchor="end" font-weight="700" style="font-size:13px; fill: var(--c-device)">Device</text>
      <text :x="x0 - 12" y="192" text-anchor="end" class="muted mono" style="font-size:11px">pending</text>
    </g>
    <g v-for="(c, i) in cells" :key="`${bug}-${i}`" class="cell">
      <rect :x="x0 + i * CW + 3" :y="rowY[c.who]" :width="CW - 6" height="34" rx="4" fill="var(--c-cell)"
        :stroke="stroke(c)" :stroke-width="c.mark ? 2.5 : 1.5" />
      <text :x="x0 + i * CW + CW / 2" :y="rowY[c.who] + 22" text-anchor="middle" style="font-size:12px">{{ c.label }}</text>
      <text :x="x0 + i * CW + CW / 2" y="192" text-anchor="middle" class="mono" style="font-size:11px"
        :style="{ fill: c.mark === 'bug' ? 'var(--c-bug)' : 'var(--c-muted)' }">{{ c.p }}</text>
    </g>

    <!-- captions -->
    <text v-if="s >= 5 && s < BUG" x="400" y="334" text-anchor="middle" style="font-size:16px; fill: var(--c-ok)" font-weight="700">
      the device was already waiting, so the kick wakes it
    </text>
    <text v-if="s === BUG + 4" x="400" y="334" text-anchor="middle" style="font-size:16px; fill: var(--c-bug)" font-weight="700">
      clear wipes the kick → both sides wait forever: deadlock
    </text>
  </svg>
</template>

<style scoped>
.cell {
  animation: cell-in 0.35s ease both;
}
@keyframes cell-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

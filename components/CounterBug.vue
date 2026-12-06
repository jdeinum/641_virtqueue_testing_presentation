<script setup lang="ts">
// The report's Algorithm 1: T1 aborts if C >= 2^10 and otherwise resets C to 1,
// T2 doubles C. Steps:
//   0 code
//   1..3 the first three picks of a coin flip schedule, one per click (C: 1, 2, 4)
//   4 the rest of it, ticking in
//   5 the abort check turns red
//   6 the schedule the bug needs, T2 ten times, all at once
//   7 its probability under a coin flip, (1/2)^10. Once C reaches 1024 the
//     abort is certain: doubling never lowers C, and the next T1 step aborts.
import { computed, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{ step: number }>()

type Cell = { t: 1 | 2; c: number | 'abort' }

function trace(picks: (1 | 2)[]): Cell[] {
  let c = 1
  return picks.map((t) => {
    if (t === 2) {
      c *= 2
      return { t, c }
    }
    if (c >= 1024) return { t, c: 'abort' }
    c = 1
    return { t, c }
  })
}

const typical = trace([1, 2, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 1, 2, 2, 1])
// from C = 1: T2 ten times in a row
const required = trace([2, 2, 2, 2, 2, 2, 2, 2, 2, 2])

// the coin flip schedule until step 6, then the one the bug needs
const full = computed(() => (props.step >= 6 ? required : typical))
// How many squares are on screen. Going from the first square to the whole
// coin flip schedule ticks one square at a time, so shared C counts along.
const TICK_MS = 180
const shown = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
watch(
  () => props.step,
  () => {
    clearInterval(timer)
    const target = props.step >= 4 ? full.value.length : props.step
    // only the rest of the coin flip schedule ticks in; single picks and the
    // required schedule jump straight there
    if (props.step !== 4 || shown.value < 1 || target <= shown.value) {
      shown.value = target
      return
    }
    timer = setInterval(() => {
      shown.value++
      if (shown.value >= target) clearInterval(timer)
    }, TICK_MS)
  },
  { immediate: true },
)
onUnmounted(() => clearInterval(timer))

const cells = computed(() => full.value.slice(0, shown.value))
const current = computed(() => {
  const last = cells.value[cells.value.length - 1]
  return last ? last.c : 1
})
// C at or past 1024 means the abort can no longer be avoided
const doomed = computed(() => current.value === 'abort' || current.value >= 1024)
const cw = 44
// the ribbon is laid out for the full schedule, so cells don't move as more appear
const x0 = computed(() => 400 - (full.value.length * cw) / 2)
</script>

<template>
  <svg class="fig" viewBox="0 0 800 330" width="100%">
    <!-- the two threads -->
    <g transform="translate(40,20)">
      <rect width="230" height="96" rx="6" fill="var(--c-cell)" stroke="var(--c-driver)" />
      <text x="12" y="24" font-weight="700" fill="var(--c-driver)">Thread 1</text>
      <text x="12" y="50" class="mono" style="font-size:14px">loop:</text>
      <text x="30" y="68" class="mono" style="font-size:14px"
        :style="{ fill: step >= 5 ? 'var(--c-bug)' : 'var(--c-fg)' }"
        :font-weight="step >= 5 ? 700 : 400">if C ≥ 1024: abort()</text>
      <text x="30" y="86" class="mono" style="font-size:14px">else: C ← 1</text>
    </g>
    <g transform="translate(530,20)">
      <rect width="230" height="96" rx="6" fill="var(--c-cell)" stroke="var(--c-device)" />
      <text x="12" y="24" font-weight="700" fill="var(--c-device)">Thread 2</text>
      <text x="12" y="50" class="mono" style="font-size:14px">loop:</text>
      <text x="30" y="68" class="mono" style="font-size:14px">C ← C · 2</text>
    </g>

    <!-- shared counter -->
    <g transform="translate(400,68)">
      <rect x="-70" y="-44" width="140" height="88" rx="8" fill="var(--c-cell-head)"
        :stroke="doomed ? 'var(--c-bug)' : 'var(--c-grid)'" stroke-width="2" />
      <text y="-20" text-anchor="middle" class="muted" style="font-size:13px">shared C</text>
      <text y="22" text-anchor="middle" class="mono" style="font-size:30px" font-weight="700"
        :style="{ fill: doomed ? 'var(--c-bug)' : 'var(--c-fg)' }">
        {{ current === 'abort' ? 'abort!' : current }}
      </text>
    </g>

    <!-- schedule ribbon -->
    <g v-for="(cell, i) in cells" :key="`${full === required ? 'req' : 'typ'}-${i}`" :transform="`translate(${x0 + i * cw},188)`"
      class="cell">
      <rect width="40" height="34" rx="4" fill="var(--c-cell)"
        :stroke="cell.t === 1 ? 'var(--c-driver)' : 'var(--c-device)'" stroke-width="1.5" />
      <text x="20" y="22" text-anchor="middle" style="font-size:13px" font-weight="700"
        :fill="cell.t === 1 ? 'var(--c-driver)' : 'var(--c-device)'">T{{ cell.t }}</text>
      <text x="20" y="-8" text-anchor="middle" class="mono" style="font-size:11px"
        :fill="cell.c === 'abort' ? 'var(--c-bug)' : 'var(--c-muted)'">{{ cell.c === 'abort' ? '✗' : cell.c }}</text>
    </g>

    <!-- probability -->
    <text v-if="step >= 7" x="400" y="296" text-anchor="middle" class="mono"
      style="font-size:34px; fill: var(--c-bug)" font-weight="700">≈ 0.001</text>
  </svg>
</template>

<style scoped>
/* each new cell fades in as it is added */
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

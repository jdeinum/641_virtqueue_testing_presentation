<script setup lang="ts">
// PCT with n = 2 threads and depth d = 2. Clicks: 1 the highest priority thread
// runs until the change point, 2 its priority drops and the other thread takes
// over, 3 where the bound comes from.
import { computed } from 'vue'

const props = defineProps<{ step: number }>()

// T1 needs 8 steps, T2 needs 6, change point after step 4
const schedule: (1 | 2)[] = [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1]
const change = 4
const shown = computed(() => (props.step >= 2 ? schedule.length : props.step >= 1 ? change : 0))
const prio = computed(() => (props.step >= 2 ? { 1: 1, 2: 2 } : { 1: 3, 2: 2 }))
const W = 44
const X = (i: number) => 130 + i * W
const color = (t: 1 | 2) => (t === 1 ? 'var(--c-driver)' : 'var(--c-device)')
</script>

<template>
  <svg class="fig" viewBox="0 0 780 320" width="100%">
    <!-- lanes with current priority -->
    <g v-for="t in [1, 2] as const" :key="t">
      <text x="20" :y="t === 1 ? 64 : 134" font-weight="700" :fill="color(t)">T{{ t }}</text>
      <rect x="60" :y="t === 1 ? 44 : 114" width="54" height="30" rx="15" fill="var(--c-cell-head)"
        :stroke="color(t)" />
      <text x="87" :y="t === 1 ? 64 : 134" text-anchor="middle" class="mono" style="font-size:13px">p={{ prio[t] }}</text>
    </g>
    <line x1="125" y1="95" x2="760" y2="95" stroke="var(--c-grid)" />
    <line x1="125" y1="165" x2="760" y2="165" stroke="var(--c-grid)" />

    <g v-for="(t, i) in schedule.slice(0, shown)" :key="i">
      <rect :x="X(i) + 2" :y="t === 1 ? 44 : 114" :width="W - 4" height="30" rx="4" :fill="color(t)" opacity="0.85" />
      <text :x="X(i) + W / 2" y="185" text-anchor="middle" class="muted mono" style="font-size:11px">{{ i + 1 }}</text>
    </g>

    <!-- change point -->
    <g v-if="step >= 1">
      <line :x1="X(change)" y1="30" :x2="X(change)" y2="170" stroke="var(--c-accent)" stroke-width="2" stroke-dasharray="5 4" />
      <text :x="X(change)" y="22" text-anchor="middle" style="font-size:13px" fill="var(--c-accent)">change point k₁ = {{ change }}</text>
    </g>
    <text v-if="step === 0" x="440" y="225" text-anchor="middle" style="font-size:14px">
      each thread gets a random priority: T1 = 3, T2 = 2 (higher runs first)
    </text>
    <text v-if="step === 1" x="440" y="225" text-anchor="middle" style="font-size:14px">
      always run the enabled thread with the highest priority
    </text>
    <text v-if="step === 2" x="440" y="225" text-anchor="middle" style="font-size:14px">
      at k₁ the running thread drops to priority 1, so T2 runs until it finishes or blocks
    </text>

    <g v-if="step >= 3" style="font-size:14px">
      <text x="440" y="222" text-anchor="middle">random priority order: 1/n chance the right thread starts on top</text>
      <text x="440" y="248" text-anchor="middle">each of the d − 1 change points: 1/k chance it lands on the right step</text>
      <text x="440" y="290" text-anchor="middle" style="font-size:18px" font-weight="700" fill="var(--c-accent)">
        P(find a depth-d bug) ≥ 1 / (n · k^(d−1))
      </text>
    </g>
  </svg>
</template>

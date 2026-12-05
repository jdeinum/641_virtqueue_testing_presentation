<script setup lang="ts">
// Bug 4 (kick lost while the device activates) as two schedules. Clicks: 1 the
// schedule that loses the kick, 2 one that doesn't, 3 the closed forms.
import { computed } from 'vue'

const props = defineProps<{ step: number }>()

type Slot = { who: 'drv' | 'dev'; label: string; mark?: 'bug' | 'ok' | 'pending' }

const bad: Slot[] = [
  { who: 'drv', label: 'write desc' },
  { who: 'drv', label: 'write ring' },
  { who: 'drv', label: 'avail.idx' },
  { who: 'drv', label: 'read event' },
  { who: 'drv', label: 'kick', mark: 'pending' },
  { who: 'dev', label: 'Clear', mark: 'bug' },
  { who: 'dev', label: 'Wait' },
  { who: 'drv', label: 'Wait' },
]
const good: Slot[] = [
  { who: 'dev', label: 'Clear' },
  { who: 'dev', label: 'Wait' },
  { who: 'drv', label: 'write desc' },
  { who: 'drv', label: 'write ring' },
  { who: 'drv', label: 'avail.idx' },
  { who: 'drv', label: 'read event' },
  { who: 'drv', label: 'kick', mark: 'ok' },
  { who: 'dev', label: 'wakes up' },
]

const slots = computed(() => (props.step >= 2 ? good : props.step >= 1 ? bad : []))
const W = 74
const X = (i: number) => 150 + i * W
const laneY = { drv: 50, dev: 130 }
const color = (w: 'drv' | 'dev') => (w === 'drv' ? 'var(--c-driver)' : 'var(--c-device)')
</script>

<template>
  <svg class="fig" viewBox="0 0 760 330" width="100%">
    <text x="20" y="74" font-weight="700" fill="var(--c-driver)">Driver</text>
    <text x="20" y="154" font-weight="700" fill="var(--c-device)">Device</text>
    <line x1="140" y1="105" x2="745" y2="105" stroke="var(--c-grid)" />
    <line x1="140" y1="185" x2="745" y2="185" stroke="var(--c-grid)" />

    <g v-for="(sl, i) in slots" :key="`${step >= 2}-${i}`">
      <rect :x="X(i) + 2" :y="laneY[sl.who]" :width="W - 4" height="44" rx="5" fill="var(--c-cell)"
        :stroke="sl.mark === 'bug' ? 'var(--c-bug)' : sl.mark === 'ok' ? 'var(--c-ok)' : color(sl.who)"
        :stroke-width="sl.mark ? 3 : 1.5" />
      <text :x="X(i) + W / 2" :y="laneY[sl.who] + 27" text-anchor="middle" style="font-size:12px">{{ sl.label }}</text>
      <text :x="X(i) + W / 2" y="205" text-anchor="middle" class="muted mono" style="font-size:11px">{{ i + 1 }}</text>
    </g>

    <!-- annotations -->
    <g v-if="step === 0">
      <text x="400" y="240" text-anchor="middle" style="font-size:15px">
        buggy device starts with <tspan class="mono" fill="var(--c-device)">Clear</tspan> (drop any pending kick),
        then <tspan class="mono" fill="var(--c-device)">Wait</tspan>
      </text>
      <text x="400" y="268" text-anchor="middle" class="muted" style="font-size:13px">
        the fix: Clear, then check avail.idx before waiting
      </text>
    </g>
    <g v-if="step === 1">
      <path :d="`M${X(4) + W / 2} 96 Q ${X(5)} 108 ${X(5) + W / 2} 128`" fill="none" stroke="var(--c-bug)"
        stroke-width="1.5" stroke-dasharray="4 3" />
      <text :x="X(5) + W / 2" y="245" text-anchor="middle" style="font-size:13px" fill="var(--c-bug)">kick discarded</text>
      <text x="400" y="280" text-anchor="middle" style="font-size:16px" fill="var(--c-bug)" font-weight="700">
        both sides wait forever → deadlock
      </text>
    </g>
    <g v-if="step === 2">
      <path :d="`M${X(6) + W / 2} 96 Q ${X(7)} 108 ${X(7) + W / 2} 128`" fill="none" stroke="var(--c-ok)" stroke-width="1.5" />
      <text x="400" y="260" text-anchor="middle" style="font-size:16px" fill="var(--c-ok)" font-weight="700">
        device was already waiting, so the kick wakes it
      </text>
    </g>
    <g v-if="step >= 3">
      <text x="400" y="240" text-anchor="middle" style="font-size:14px">
        exposed ⇔ the driver's first 5 steps all run before the device's first step
      </text>
      <g style="font-size:14px" class="mono">
        <text x="120" y="275">uniform: (½)⁵ = 1/32</text>
        <text x="420" y="275">biased(p): p⁵</text>
        <text x="120" y="305">sticky(s): s⁴ / 2</text>
        <text x="420" y="305">PCT: ½ · ((k−4)/k)^(d−1)</text>
      </g>
    </g>
  </svg>
</template>

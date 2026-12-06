<script setup lang="ts">
// From bug 4's full code to the steps the PCT toy keeps. Steps:
//   0 every step of both threads, as on the lost kick slide
//   1 the steps that never touch `pending` fade out, the three that race
//     (kick, clear, serve) are highlighted
const props = defineProps<{ step: number }>()

type Chip = { label: string; code: string; keep?: boolean; wait?: boolean }
const driver: Chip[] = [
  { label: 'desc', code: 'write desc' },
  { label: 'ring', code: 'write ring' },
  { label: 'idx', code: 'avail.idx ← 1' },
  { label: 'event', code: 'read event' },
  { label: 'kick', code: 'pending ← 1', keep: true },
  { label: 'wait', code: 'wait for used', wait: true },
]
const device: Chip[] = [
  { label: 'clear', code: 'pending ← 0', keep: true },
  { label: 'wait', code: 'until pending', wait: true },
  { label: 'serve', code: 'serve request', keep: true },
]
const W = 92
const GAP = 12
const x = (i: number) => 150 + i * (W + GAP)
const cut = (c: Chip) => props.step >= 1 && !c.keep && !c.wait
</script>

<template>
  <svg class="fig" viewBox="0 0 820 290" width="100%">
    <g v-for="(row, r) in [driver, device]" :key="r" :transform="`translate(0,${r === 0 ? 30 : 140})`">
      <text x="0" y="34" font-weight="700" style="font-size:16px" :fill="r === 0 ? 'var(--c-driver)' : 'var(--c-device)'">
        {{ r === 0 ? 'Driver' : 'Device' }}
      </text>
      <text x="0" y="54" class="muted" style="font-size:12px">thread {{ r + 1 }}</text>
      <g v-for="(c, i) in row" :key="c.label + i" :transform="`translate(${x(i)},0)`" :opacity="cut(c) ? 0.25 : 1">
        <rect :width="W" height="56" rx="6" fill="var(--c-cell)"
          :stroke="step >= 1 && c.keep ? 'var(--c-accent)' : r === 0 ? 'var(--c-driver)' : 'var(--c-device)'"
          :stroke-width="step >= 1 && c.keep ? 3 : 1.5"
          :stroke-dasharray="c.wait ? '5 4' : undefined" />
        <text :x="W / 2" y="24" text-anchor="middle" font-weight="700" style="font-size:15px">{{ c.label }}</text>
        <text :x="W / 2" y="43" text-anchor="middle" class="mono muted" style="font-size:10px">{{ c.code }}</text>
      </g>
    </g>

    <!-- 1: why the rest can go -->
    <g :opacity="step >= 1 ? 1 : 0">
      <text x="150" y="112" class="muted" style="font-size:13px">desc, ring, idx, event never touch pending: they only delay the kick</text>
      <text x="460" y="260" text-anchor="middle" style="font-size:16px">
        only <tspan font-weight="700" style="fill: var(--c-accent)">kick, clear, serve</tspan> touch pending → we keep just these
      </text>
    </g>
  </svg>
</template>

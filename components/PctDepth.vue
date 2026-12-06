<script setup lang="ts">
// Bug depth (Burckhardt et al.): the fewest ordering constraints between
// steps of different threads that are enough to trigger the bug. Clicks:
//   1 a depth 1 bug, an order violation: one constraint
//   2 a depth 2 bug, an atomicity violation: T1's check and use are meant to
//     run together, and T2 slips in between. Two constraints
const props = defineProps<{ step: number }>()
const on = (n: number) => (props.step >= n ? 1 : 0)
const drv = 'var(--c-driver)'
const dev = 'var(--c-device)'
</script>

<template>
  <svg class="fig" viewBox="0 0 820 270" width="100%">
    <defs>
      <marker id="pd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" fill="var(--c-accent)" />
      </marker>
    </defs>

    <!-- depth 1: use before init -->
    <g :opacity="on(1)" transform="translate(10,0)">
      <text x="190" y="22" text-anchor="middle" font-weight="700" style="font-size:16px">depth 1</text>
      <text x="190" y="42" text-anchor="middle" class="muted" style="font-size:13px">order violation</text>
      <text x="10" y="80" font-weight="700" :style="{ fill: drv, fontSize: '14px' }">T1</text>
      <text x="10" y="170" font-weight="700" :style="{ fill: dev, fontSize: '14px' }">T2</text>
      <line x1="40" y1="75" x2="370" y2="75" style="stroke: var(--c-grid)" />
      <line x1="40" y1="165" x2="370" y2="165" style="stroke: var(--c-grid)" />
      <rect x="230" y="58" width="110" height="34" rx="5" fill="var(--c-cell)" :style="{ stroke: drv }" />
      <text x="285" y="80" text-anchor="middle" class="mono" style="font-size:13px">x = init</text>
      <rect x="60" y="148" width="110" height="34" rx="5" fill="var(--c-cell)" :style="{ stroke: dev }" />
      <text x="115" y="170" text-anchor="middle" class="mono" style="font-size:13px">use x</text>
      <line x1="170" y1="150" x2="228" y2="92" style="stroke: var(--c-accent)" stroke-width="2.5" marker-end="url(#pd-arrow)" />
      <text x="190" y="230" text-anchor="middle" style="font-size:14px">1 constraint: use before init</text>
    </g>

    <!-- depth 2: atomicity violation -->
    <g :opacity="on(2)" transform="translate(430,0)">
      <text x="190" y="22" text-anchor="middle" font-weight="700" style="font-size:16px">depth 2</text>
      <text x="190" y="42" text-anchor="middle" class="muted" style="font-size:13px">atomicity violation</text>
      <!-- T1 assumes its check and use run together -->
      <rect x="42" y="52" width="336" height="46" rx="8" fill="none" style="stroke: var(--c-driver)" stroke-dasharray="5 4" opacity="0.7" />
      <text x="48" y="116" style="font-size:12px; fill: var(--c-driver)">assumed atomic</text>
      <text x="10" y="80" font-weight="700" :style="{ fill: drv, fontSize: '14px' }">T1</text>
      <text x="10" y="170" font-weight="700" :style="{ fill: dev, fontSize: '14px' }">T2</text>
      <line x1="40" y1="75" x2="370" y2="75" style="stroke: var(--c-grid)" />
      <line x1="40" y1="165" x2="370" y2="165" style="stroke: var(--c-grid)" />
      <rect x="50" y="58" width="110" height="34" rx="5" fill="var(--c-cell)" :style="{ stroke: drv }" />
      <text x="105" y="80" text-anchor="middle" class="mono" style="font-size:13px">if x ≠ null</text>
      <rect x="260" y="58" width="110" height="34" rx="5" fill="var(--c-cell)" :style="{ stroke: drv }" />
      <text x="315" y="80" text-anchor="middle" class="mono" style="font-size:13px">use x</text>
      <rect x="155" y="148" width="110" height="34" rx="5" fill="var(--c-cell)" :style="{ stroke: dev }" />
      <text x="210" y="170" text-anchor="middle" class="mono" style="font-size:13px">x = null</text>
      <line x1="140" y1="92" x2="190" y2="146" style="stroke: var(--c-accent)" stroke-width="2.5" marker-end="url(#pd-arrow)" />
      <line x1="232" y1="146" x2="282" y2="94" style="stroke: var(--c-accent)" stroke-width="2.5" marker-end="url(#pd-arrow)" />
      <text x="190" y="230" text-anchor="middle" style="font-size:14px">2 constraints: check, then null, then use</text>
    </g>
  </svg>
</template>

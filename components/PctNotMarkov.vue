<script setup lang="ts">
// Why PCT is not a Markov chain: two runs reach the same global state S, but
// their hidden PCT choices differ, so they pick different next steps. Clicks:
//   1 run A reaches S with T1 still on top → T1 steps next
//   2 run B reaches the same S after its change point → T2 steps next
const props = defineProps<{ step: number }>()
const on = (n: number) => (props.step >= n ? 1 : 0)
const drv = 'var(--c-driver)'
const dev = 'var(--c-device)'
</script>

<template>
  <svg class="fig" viewBox="0 0 820 260" width="100%">
    <defs>
      <marker id="nm-d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" :fill="drv" />
      </marker>
      <marker id="nm-v" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" :fill="dev" />
      </marker>
    </defs>

    <!-- the shared state -->
    <rect x="330" y="100" width="160" height="60" rx="8" fill="var(--c-cell-head)" style="stroke: var(--c-fg)" stroke-width="2" />
    <text x="410" y="126" text-anchor="middle" font-weight="700" style="font-size:16px">state S</text>
    <text x="410" y="146" text-anchor="middle" class="muted" style="font-size:12px">both threads enabled</text>

    <!-- run A -->
    <g :opacity="on(1)">
      <rect x="10" y="20" width="220" height="56" rx="6" fill="var(--c-cell)" :style="{ stroke: drv }" />
      <text x="120" y="44" text-anchor="middle" font-weight="700" :style="{ fill: drv, fontSize: '14px' }">run A</text>
      <text x="120" y="64" text-anchor="middle" class="mono" style="font-size:12px">T1 still on top</text>
      <path d="M230 52 C 280 60, 300 90, 328 112" fill="none" :style="{ stroke: drv }" stroke-width="2" marker-end="url(#nm-d)" />
      <path d="M490 112 C 530 80, 560 60, 598 52" fill="none" :style="{ stroke: drv }" stroke-width="2" marker-end="url(#nm-d)" />
      <rect x="600" y="28" width="200" height="44" rx="6" fill="var(--c-cell)" :style="{ stroke: drv }" />
      <text x="700" y="56" text-anchor="middle" font-weight="700" :style="{ fill: drv, fontSize: '15px' }">T1 steps next</text>
    </g>

    <!-- run B -->
    <g :opacity="on(2)">
      <rect x="10" y="184" width="220" height="56" rx="6" fill="var(--c-cell)" :style="{ stroke: dev }" />
      <text x="120" y="208" text-anchor="middle" font-weight="700" :style="{ fill: dev, fontSize: '14px' }">run B</text>
      <text x="120" y="228" text-anchor="middle" class="mono" style="font-size:12px">change point hit: T2 on top</text>
      <path d="M230 208 C 280 200, 300 170, 328 148" fill="none" :style="{ stroke: dev }" stroke-width="2" marker-end="url(#nm-v)" />
      <path d="M490 148 C 530 180, 560 200, 598 208" fill="none" :style="{ stroke: dev }" stroke-width="2" marker-end="url(#nm-v)" />
      <rect x="600" y="186" width="200" height="44" rx="6" fill="var(--c-cell)" :style="{ stroke: dev }" />
      <text x="700" y="214" text-anchor="middle" font-weight="700" :style="{ fill: dev, fontSize: '15px' }">T2 steps next</text>
    </g>
  </svg>
</template>

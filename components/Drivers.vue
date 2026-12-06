<script setup lang="ts">
// What a driver is: the software the operating system uses to talk to a
// physical device. Steps:
//   0 an application, the operating system and a physical keyboard
//   1 the keyboard driver inside the OS, linking the two
const props = defineProps<{ step: number }>()
const on = (n: number) => (props.step >= n ? 1 : 0)
</script>

<template>
  <svg class="fig" viewBox="0 0 800 250" width="100%">
    <defs>
      <marker id="dr-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" fill="var(--c-fg)" />
      </marker>
    </defs>

    <!-- 0: application, OS, hardware -->
    <rect x="10" y="70" width="170" height="90" rx="8" fill="var(--c-cell)" stroke="var(--c-grid)" stroke-width="1.5" />
    <text x="95" y="110" text-anchor="middle" font-weight="700" style="font-size:16px">application</text>
    <text x="95" y="132" text-anchor="middle" class="muted" style="font-size:13px">e.g. a text editor</text>

    <rect x="240" y="20" width="320" height="190" rx="10" fill="var(--c-cell)" stroke="var(--c-grid)" stroke-width="1.5" />
    <text x="258" y="46" class="muted" style="font-size:14px">operating system</text>

    <rect x="620" y="70" width="170" height="90" rx="8" fill="var(--c-cell)" stroke="var(--c-device)" stroke-width="2" />
    <text x="705" y="110" text-anchor="middle" font-weight="700" style="font-size:16px; fill: var(--c-device)">keyboard</text>
    <text x="705" y="132" text-anchor="middle" class="muted" style="font-size:13px">physical device</text>

    <!-- 1: the driver in the OS, between the two -->
    <g :opacity="on(1)">
      <rect x="290" y="85" width="220" height="60" rx="8" fill="var(--c-cell-head)" stroke="var(--c-driver)" stroke-width="2" />
      <text x="400" y="121" text-anchor="middle" font-weight="700" style="font-size:16px; fill: var(--c-driver)">keyboard driver</text>
      <line x1="182" y1="115" x2="288" y2="115" stroke="var(--c-fg)" stroke-width="1.5" marker-start="url(#dr-arrow)" marker-end="url(#dr-arrow)" />
      <line x1="512" y1="115" x2="618" y2="115" stroke="var(--c-fg)" stroke-width="1.5" marker-start="url(#dr-arrow)" marker-end="url(#dr-arrow)" />
      <text x="235" y="104" text-anchor="middle" class="muted" style="font-size:12px">"a key"</text>
      <text x="565" y="104" text-anchor="middle" class="muted" style="font-size:12px">signals</text>
    </g>
  </svg>
</template>

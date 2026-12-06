<script setup lang="ts">
// The harness. Clicks:
//   1 it models a virtqueue: driver and device around shared memory
//   2 Sans-IO: each side is a state machine that yields one effect per step,
//     and the scheduler picks who steps next
//   3 one seed: every choice comes from a single integer, so runs replay
//   4 one step function feeds both the seeded runs and the exact solver
const props = defineProps<{ step: number }>()
const on = (n: number) => (props.step >= n ? 1 : 0)
</script>

<template>
  <div class="grid grid-cols-[3fr_2fr] gap-8 items-center">
    <svg class="fig" viewBox="0 0 520 340" width="100%">
      <defs>
        <marker id="h-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="var(--c-muted)" />
        </marker>
      </defs>

      <!-- 1: the model -->
      <g :opacity="on(1)">
        <rect x="10" y="150" width="140" height="64" rx="8" fill="var(--c-cell)" style="stroke: var(--c-driver)" stroke-width="2" />
        <text x="80" y="178" text-anchor="middle" font-weight="700" style="fill: var(--c-driver)">Driver</text>
        <text x="80" y="198" text-anchor="middle" class="muted" style="font-size:12px">state machine</text>
        <rect x="370" y="150" width="140" height="64" rx="8" fill="var(--c-cell)" style="stroke: var(--c-device)" stroke-width="2" />
        <text x="440" y="178" text-anchor="middle" font-weight="700" style="fill: var(--c-device)">Device</text>
        <text x="440" y="198" text-anchor="middle" class="muted" style="font-size:12px">state machine</text>
        <rect x="190" y="154" width="140" height="56" rx="8" fill="var(--c-cell-head)" style="stroke: var(--c-grid)" />
        <text x="260" y="178" text-anchor="middle" style="font-size:13px">shared memory</text>
        <text x="260" y="196" text-anchor="middle" class="muted" style="font-size:11px">descriptors · rings · events</text>
        <line x1="152" y1="182" x2="188" y2="182" style="stroke: var(--c-fg)" />
        <line x1="332" y1="182" x2="368" y2="182" style="stroke: var(--c-fg)" />
      </g>

      <!-- 2: the scheduler picks who steps; each step yields one effect -->
      <g :opacity="on(2)">
        <rect x="185" y="20" width="150" height="56" rx="8" fill="var(--c-cell-head)" style="stroke: var(--c-accent)" stroke-width="2" />
        <text x="260" y="46" text-anchor="middle" font-weight="700" style="fill: var(--c-accent)">scheduler</text>
        <text x="260" y="64" text-anchor="middle" class="muted" style="font-size:11px">picks who steps next</text>
        <path d="M185 60 C 120 70, 90 100, 85 146" fill="none" style="stroke: var(--c-muted)" stroke-dasharray="4 3" marker-end="url(#h-arrow)" />
        <path d="M335 60 C 400 70, 430 100, 435 146" fill="none" style="stroke: var(--c-muted)" stroke-dasharray="4 3" marker-end="url(#h-arrow)" />
        <text x="96" y="92" text-anchor="end" class="mono" style="font-size:11px; fill: var(--c-muted)">step()</text>
        <text x="424" y="92" class="mono" style="font-size:11px; fill: var(--c-muted)">step()</text>
        <text x="80" y="234" text-anchor="middle" class="mono" style="font-size:11px">→ Read / Write /</text>
        <text x="80" y="248" text-anchor="middle" class="mono" style="font-size:11px">Notify / Wait …</text>
        <text x="440" y="234" text-anchor="middle" class="mono" style="font-size:11px">→ one effect</text>
        <text x="440" y="248" text-anchor="middle" class="mono" style="font-size:11px">per step</text>
      </g>

      <!-- 3: one seed -->
      <g :opacity="on(3)">
        <rect x="380" y="26" width="120" height="44" rx="22" fill="var(--c-cell)" style="stroke: var(--c-accent)" />
        <text x="440" y="53" text-anchor="middle" class="mono" style="font-size:14px" font-weight="700">seed = 42</text>
        <line x1="378" y1="48" x2="337" y2="48" style="stroke: var(--c-accent)" marker-end="url(#h-arrow)" />
      </g>

      <!-- 4: one step function, two uses -->
      <g :opacity="on(4)">
        <text x="260" y="242" text-anchor="middle" class="mono" style="font-size:12px; fill: var(--c-accent)">same step()</text>
        <line x1="260" y1="248" x2="260" y2="262" style="stroke: var(--c-muted)" />
        <line x1="260" y1="262" x2="150" y2="292" style="stroke: var(--c-muted)" marker-end="url(#h-arrow)" />
        <line x1="260" y1="262" x2="370" y2="292" style="stroke: var(--c-muted)" marker-end="url(#h-arrow)" />
        <rect x="40" y="294" width="170" height="40" rx="6" fill="var(--c-cell)" style="stroke: var(--c-grid)" />
        <text x="125" y="319" text-anchor="middle" style="font-size:13px">seeded runs</text>
        <rect x="310" y="294" width="170" height="40" rx="6" fill="var(--c-cell)" style="stroke: var(--c-grid)" />
        <text x="395" y="319" text-anchor="middle" style="font-size:13px">exact solver</text>
      </g>
    </svg>

    <div class="flex flex-col gap-5">
      <div v-click="1"><b>Models a virtqueue</b><div class="text-sm opacity-75">driver and device are the two threads, around shared guest memory</div></div>
      <div v-click="2"><b>Sans-IO</b><div class="text-sm opacity-75">each side is a plain state machine; one step yields one effect, which is one scheduling point</div></div>
      <div v-click="3"><b>One seed</b><div class="text-sm opacity-75">every choice comes from a single integer, so any run replays exactly</div></div>
      <div v-click="4"><b>One step function</b><div class="text-sm opacity-75">the seeded runs and the exact solver share it, so they can't disagree</div></div>
    </div>
  </div>
</template>

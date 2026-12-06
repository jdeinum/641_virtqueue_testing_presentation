<script setup lang="ts">
// What a paravirtual device is. Clicks:
//   1 the guest VM, whose kernel runs a virtio driver (thread 1)
//   2 the VMM process on the host, which implements the virtio device (thread 2)
//   3 both read and write the same rings in shared guest memory (the virtqueue)
const props = defineProps<{ step: number }>()
const on = (n: number) => (props.step >= n ? 1 : 0)
</script>

<template>
  <svg class="fig" viewBox="0 0 800 350" width="100%">
    <defs>
      <marker id="pv-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" fill="var(--c-fg)" />
      </marker>
    </defs>

    <!-- the host, with the guest -->
    <g :opacity="on(1)">
    <rect x="2" y="2" width="796" height="300" rx="10" fill="none" stroke="var(--c-grid)" stroke-width="1.5" />
    <text x="18" y="26" class="muted" style="font-size:13px">host machine</text>
    <rect x="20" y="256" width="760" height="34" rx="6" fill="var(--c-cell)" stroke="var(--c-grid)" />
    <text x="400" y="278" text-anchor="middle" class="muted" style="font-size:13px">host kernel · real disk, NIC, …</text>
    </g>

    <!-- 1: guest VM -->
    <g :opacity="on(1)">
      <rect x="20" y="40" width="290" height="200" rx="8" fill="var(--c-cell)" stroke="var(--c-driver)" stroke-width="2" />
      <text x="36" y="64" font-weight="700" fill="var(--c-driver)" style="font-size:15px">Guest VM</text>
      <rect x="40" y="78" width="250" height="40" rx="5" fill="var(--c-cell-head)" stroke="var(--c-grid)" />
      <text x="165" y="103" text-anchor="middle" style="font-size:13px">applications</text>
      <rect x="40" y="128" width="250" height="96" rx="5" fill="var(--c-cell-head)" stroke="var(--c-grid)" />
      <text x="56" y="148" class="muted" style="font-size:12px">guest kernel</text>
      <rect x="70" y="160" width="190" height="48" rx="6" fill="var(--c-cell)" stroke="var(--c-driver)" stroke-width="2" />
      <text x="165" y="189" text-anchor="middle" font-weight="700" style="font-size:15px" fill="var(--c-driver)">virtio driver</text>
      <text x="165" y="220" text-anchor="middle" style="font-size:12px; fill: var(--c-driver)">thread 1</text>
    </g>

    <!-- 2: the VMM -->
    <g :opacity="on(2)">
      <rect x="490" y="40" width="290" height="200" rx="8" fill="var(--c-cell)" stroke="var(--c-device)" stroke-width="2" />
      <text x="506" y="64" font-weight="700" fill="var(--c-device)" style="font-size:15px">VMM process</text>
      <text x="506" y="84" class="muted" style="font-size:12px">e.g. Firecracker, Cloud Hypervisor</text>
      <rect x="540" y="160" width="190" height="48" rx="6" fill="var(--c-cell-head)" stroke="var(--c-device)" stroke-width="2" />
      <text x="635" y="189" text-anchor="middle" font-weight="700" style="font-size:15px" fill="var(--c-device)">virtio device</text>
      <text x="680" y="226" text-anchor="middle" style="font-size:12px; fill: var(--c-device)">thread 2</text>
      <text x="635" y="128" text-anchor="middle" class="muted" style="font-size:12px">a program, not hardware</text>
      <line x1="635" y1="210" x2="635" y2="254" stroke="var(--c-fg)" marker-end="url(#pv-arrow)" />
    </g>

    <!-- 3: shared memory -->
    <g :opacity="on(3)">
      <rect x="335" y="155" width="130" height="58" rx="6" fill="var(--c-cell-head)" stroke="var(--c-accent)" stroke-width="2" />
      <text x="400" y="145" text-anchor="middle" style="font-size:12px; fill: var(--c-accent)" font-weight="700">shared by both</text>
      <text x="400" y="178" text-anchor="middle" style="font-size:13px">shared state</text>
      <text x="400" y="198" text-anchor="middle" class="mono" style="font-size:13px; fill: var(--c-accent)" font-weight="700">virtqueue</text>
      <line x1="262" y1="184" x2="333" y2="184" stroke="var(--c-fg)" marker-start="url(#pv-arrow)" marker-end="url(#pv-arrow)" />
      <line x1="467" y1="184" x2="538" y2="184" stroke="var(--c-fg)" marker-start="url(#pv-arrow)" marker-end="url(#pv-arrow)" />
    </g>

    <text x="400" y="344" text-anchor="middle" style="font-size:15px" :opacity="on(3)">
      the guest knows it is virtualized → better performance
    </text>
  </svg>
</template>

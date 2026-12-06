<script setup lang="ts">
// The bug colour key shared by the result charts: one row per bug, stacked in
// a small box, with each bug's estimated depth (the smallest PCT d with p_b > 0).
import { bugColor, bugName } from '../utils/chart'

const depth: Record<number, number> = { 1: 2, 2: 2, 3: 2, 4: 1 }
</script>

<template>
  <div class="flex flex-col gap-1 px-3 py-2 rounded border text-xs w-fit"
    style="border-color: var(--c-grid); background: var(--c-bg)">
    <div v-for="b in [1, 2, 3, 4]" :key="b" class="flex items-center gap-2 whitespace-nowrap">
      <span class="inline-block w-2.5 h-2.5 shrink-0 rounded-full" :style="{ background: bugColor(b) }" />
      <span>{{ bugName[b] }}<span class="opacity-70"> (d = {{ depth[b] }})</span></span>
    </div>
  </div>
</template>

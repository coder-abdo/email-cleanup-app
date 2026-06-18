<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  valueClass?: string
}>()
</script>

<template>
  <div class="bg-slate-900 p-6 rounded-xl border border-slate-800 transition-all hover:border-slate-700">
    <span class="text-slate-500 text-xs font-semibold uppercase block">{{ label }}</span>
    <span class="text-2xl font-bold mt-1 block" :class="valueClass || 'text-white'">{{ value }}</span>
  </div>
</template>

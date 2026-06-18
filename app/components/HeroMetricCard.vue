<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
}>()
</script>

<template>
  <div class="bg-gradient-to-br from-indigo-600 to-violet-600 p-8 rounded-2xl shadow-xl border border-indigo-500/20 transition-all hover:scale-[1.01] duration-300">
    <span class="text-indigo-200 text-xs font-bold uppercase tracking-widest block">{{ label }}</span>
    <span class="text-6xl font-black block mt-2 text-white">{{ value }}</span>
  </div>
</template>

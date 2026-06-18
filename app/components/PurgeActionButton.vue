<script setup lang="ts">
defineProps<{
  loading: boolean
}>()

defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    @click="$emit('click')"
    :disabled="loading"
    class="w-full h-14 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center text-base cursor-pointer"
  >
    <span v-if="loading" class="flex items-center gap-2">
      <span class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
      Executing Auto-Purge Protocol...
    </span>
    <span v-else>Purge Neglected Inbox Items Now</span>
  </button>
</template>

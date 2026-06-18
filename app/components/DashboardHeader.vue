<script setup lang="ts">
defineProps<{
  title?: string
  subtitle?: string
}>()

defineEmits<{
  signOut: []
}>()
</script>

<template>
  <header class="mb-12 flex justify-between items-center">
    <div>
      <h1 class="text-3xl font-black tracking-tight text-white">
        {{ title || 'Inbox Purge Engine' }}
      </h1>
      <p class="text-slate-400 text-sm mt-1">
        {{ subtitle || 'Automating your database and email lifecycle cleanup.' }}
      </p>
    </div>
    <div class="flex gap-3">
      <button
        @click="$emit('signOut')"
        class="bg-red-950/40 hover:bg-red-900/40 text-red-400 font-medium text-xs px-4 py-2 rounded-lg border border-red-900/30 transition-colors cursor-pointer"
      >
        Sign Out
      </button>
    </div>
  </header>
</template>

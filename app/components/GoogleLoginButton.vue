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
    class="w-full h-14 bg-white hover:bg-slate-100 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all shadow-xl shadow-white/5 flex items-center justify-center gap-3 text-base group cursor-pointer"
  >
    <template v-if="loading">
      <span class="animate-spin h-5 w-5 border-2 border-slate-950 border-t-transparent rounded-full" />
      Connecting to Google OAuth...
    </template>
    <template v-else>
      <svg class="w-5 h-5 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
        <path fill="#EA4335" d="M12 5.04c1.65 0 3.13.57 4.3 1.69l3.21-3.21C17.56 1.83 14.99 1 12 1 7.35 1 3.4 3.65 1.5 7.5l3.86 2.99c.9-2.71 3.43-4.45 6.64-4.45z"/>
        <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.43h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.87 3.39-8.48z"/>
        <path fill="#FBBC05" d="M5.36 14.51c-.23-.69-.36-1.43-.36-2.2s.13-1.51.36-2.2L1.5 7.12C.54 9.05 0 11.21 0 12.5s.54 3.45 1.5 5.38l3.86-3.37z"/>
        <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.92l-3.66-2.84c-1.01.68-2.31 1.08-4.3 1.08-3.21 0-5.74-1.74-6.64-4.45L1.5 16.86C3.4 20.35 7.35 23 12 23z"/>
      </svg>
      Continue with Gmail
    </template>
  </button>
</template>

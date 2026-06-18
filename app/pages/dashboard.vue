<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})
// Separate UI from Logic using our custom composable
const { metrics, isPurging, triggerCleanup, handleSignOut } = await useDashboard()
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 antialiased flex flex-col justify-between">
    <div class="max-w-4xl w-full mx-auto px-6 py-16">
      
      <DashboardHeader @sign-out="handleSignOut" />

      <div class="space-y-6">
        <HeroMetricCard
          label="Neglected Emails Tracked"
          :value="metrics?.totalNeglected ?? 0"
        />

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            label="Unread over 30 Days"
            :value="metrics?.unreadOver30Days ?? 0"
          />
          <MetricCard
            label="Unopened Newsletters"
            :value="metrics?.newslettersUnopened ?? 0"
          />
          <MetricCard
            label="Estimated Space Saved"
            :value="`${metrics?.spaceSavedMB ?? 0} MB`"
            value-class="text-emerald-400"
          />
        </div>

        <PurgeActionButton
          :loading="isPurging"
          @click="triggerCleanup"
        />
      </div>

    </div>
  </div>
</template>
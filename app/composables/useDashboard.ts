import { ref } from 'vue'
import type { Metrics } from '~/types/metrics'
import { API_METRICS, API_PURGE, API_LOGOUT } from '~/constants/endpoints'

export async function useDashboard() {
  // Reusable fetch/API functions
  const fetchMetrics = () => {
    return useFetch<Metrics>(API_METRICS, {
      default: () => ({
        totalNeglected: 1140,
        unreadOver30Days: 720,
        newslettersUnopened: 420,
        spaceSavedMB: 310.4
      })
    })
  }

  const purgeInbox = () => {
    return $fetch(API_PURGE, { method: 'POST' })
  }

  const logoutUser = () => {
    return $fetch(API_LOGOUT, { method: 'POST' })
  }

  // Fetch dashboard numbers safely from our server engine (using Nuxt SSR useFetch)
  const { data: metrics, pending, refresh } = await fetchMetrics()

  const isPurging = ref(false)

  const triggerCleanup = async () => {
    isPurging.value = true
    try {
      await purgeInbox()
      await refresh()
    } catch (error) {
      console.error('Failed to run purge cleanup:', error)
    } finally {
      isPurging.value = false
    }
  }

  const handleSignOut = async () => {
    try {
      await logoutUser()
      window.location.href = '/'
    } catch (error) {
      console.error('Failed to sign out:', error)
    }
  }

  return {
    metrics,
    pending,
    isPurging,
    triggerCleanup,
    handleSignOut
  }
}

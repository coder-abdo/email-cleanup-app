import { ref } from 'vue'
import { API_LOGIN } from '~/constants/endpoints'

export function useLogin() {
  const isRedirecting = ref(false)

  const handleGoogleLogin = () => {
    isRedirecting.value = true
    // Redirect the browser directly to our server-side API route
    // which builds the secure Google Authorization URL
    window.location.href = API_LOGIN
  }

  return {
    isRedirecting,
    handleGoogleLogin
  }
}

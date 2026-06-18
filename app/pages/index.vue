<script setup lang="ts">
definePageMeta({
  middleware: 'guest'
})
// Separate UI from Logic using our custom auth/login composable
const { isRedirecting, handleGoogleLogin } = useLogin()
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 antialiased flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
    
    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent blur-3xl pointer-events-none" />

    <main class="flex-1 flex flex-col items-center justify-center px-6 max-w-3xl mx-auto text-center relative z-10">
      
      <MarketingBadge>
        Automated Email Lifecycle Management
      </MarketingBadge>

      <h1 class="text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.15]">
        Declare bankruptcy on <br />
        <span class="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
          neglected emails.
        </span>
      </h1>

      <p class="mt-6 text-slate-400 text-lg md:text-xl max-w-xl leading-relaxed">
        Connect your inbox securely. Let our engine automatically analyze, flag, and purge stale subscriptions and unread clutter while you sleep.
      </p>

      <div class="mt-10 w-full max-w-sm">
        <GoogleLoginButton
          :loading="isRedirecting"
          @click="handleGoogleLogin"
        />
        
        <p class="mt-4 text-xs text-slate-500">
          By connecting, you authorize temporary <code>gmail.modify</code> scopes. <br />
          We never store your raw password.
        </p>
      </div>

    </main>

    <MainFooter />
  </div>
</template>
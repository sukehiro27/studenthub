// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/ui'],
  ssr: false,
  css: ['~/assets/main.css'],

  app: {
    baseURL: '/landing-page',
    head: {
      title: 'Kizuna',
      meta: [
        {
          name: 'Kizuna is a modern, text-focused social platform where you can share your thoughts, connect through private chats, and build meaningful relationships. Join our community today',
          content: 'Connect, share, and discover with our social media platform.'
        }
      ]
    }
  }
})
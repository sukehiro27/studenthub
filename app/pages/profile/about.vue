<template>
  <div class="min-h-screen bg-white dark:bg-gray-900 pb-14">
    <!-- Header -->
    <header class="relative flex items-center justify-center p-4 border-b border-gray-100 dark:border-gray-800">
      <UButton
        icon="i-lucide-arrow-left"
        class="bg-transparent absolute top-1.5 left-0 text-gray-900 dark:text-white active:bg-gray-100 dark:active:bg-gray-800 p-4"
        @click="router.back()"
      />
      <h1 class="text-xl font-bold dark:text-white">About</h1>
    </header>

    <div class="flex flex-col items-center px-6 pt-10 pb-6 gap-2">
      <!-- App Logo / Name -->
      <div class="w-20 h-20 rounded-2xl bg-blue-500 flex items-center justify-center shadow-lg mb-2">
        <span class="text-white text-3xl font-extrabold tracking-tight">K</span>
      </div>
      <h2 class="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Kizuna</h2>
      <p class="text-sm text-gray-400 dark:text-gray-500">Version 1.0.0</p>
    </div>

    <div class="px-5 flex flex-col gap-4">

      <!-- About Card -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">What is Kizuna?</h3>
        <p class="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
          <span class="font-semibold text-gray-900 dark:text-white">Kizuna</span> (絆) means <em>"bond"</em> in Japanese —
          a connection that ties people together. This platform is built for students to
          share knowledge, stay connected, and grow together as a community.
        </p>
      </div>

      <!-- Features -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Features</h3>
        <div class="flex flex-col gap-3">
          <div v-for="feature in features" :key="feature.label" class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0">
              <UIcon :name="feature.icon" class="w-4 h-4 text-blue-500" />
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-800 dark:text-white">{{ feature.label }}</p>
              <p class="text-xs text-gray-400 dark:text-gray-500">{{ feature.desc }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Built with -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Built with</h3>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="tech in techs"
            :key="tech"
            class="px-3 py-1 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-xs font-medium text-gray-600 dark:text-gray-300"
          >
            {{ tech }}
          </span>
        </div>
      </div>

      <!-- Developer -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Developer</h3>
        <p class="text-sm text-gray-700 dark:text-gray-300">Made with ❤️ as a student project.</p>
      </div>

    </div>

    <p class="text-center text-xs text-gray-300 dark:text-gray-600 mt-8 pb-4">© 2026 Kizuna. All rights reserved.</p>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const features = [
  { icon: 'i-lucide-file-text', label: 'Posts & Feeds', desc: 'Share updates with your community' },
  { icon: 'i-lucide-message-circle', label: 'Messaging', desc: 'DMs and group chats' },
  { icon: 'i-lucide-users', label: 'Friends & Follows', desc: 'Connect with other students' },
  { icon: 'i-lucide-bell', label: 'Notifications', desc: 'Stay updated in real-time' },
  { icon: 'i-lucide-shield', label: 'Privacy Controls', desc: 'You control who sees your posts' },
]

const techs = ['Nuxt 3', 'Vue 3', 'Firebase', 'Tailwind CSS', 'Nuxt UI']
</script>
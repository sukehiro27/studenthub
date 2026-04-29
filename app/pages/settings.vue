<template>
  <div>
    <NuxtPage />

    <header>
      <h1 class="text-center font-bold text-2xl p-4">Settings</h1>
      <UButton icon="i-lucide-arrow-left" class="bg-transparent absolute top-1.5 left-0 text-gray-900 active:bg-white/50 p-4" @click="goBack" />
    </header>

    <div>
      <div class="flex flex-col items-start gap-3 w-full p-4">
        <UButton to="/profile/editProfile" class="bg-transparent text-lg text-semibold"><UIcon name="i-lucide-pen" class="mr-2" />Edit Profile</UButton>

        <UButton to="/profile/changePassword" class="bg-transparent text-lg text-semibold"><UIcon name="i-lucide-edit" class="mr-2" />Change Password</UButton>

        <UButton to="/profile/changeEmail" class="bg-transparent text-lg text-semibold"><UIcon name="i-lucide-mail" class="mr-2" />Change Email</UButton>

        <UButton to="/profile/privacy" class="bg-transparent text-lg text-semibold"><UIcon name="i-lucide-key" class="mr-2" />Privacy</UButton>

        <UButton to="/profile/about" class="bg-transparent text-lg text-semibold"><UIcon name="i-lucide-circle-help" class="mr-2" />About</UButton>
      </div>
    </div>

    <footer>
      <p class="text-center text-sm text-gray-400 absolute bottom-0 left-0 right-0 p-6">© 2026 Kizuna. All rights reserved.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter()


const goBack = () => {
  router.back()
}
</script>
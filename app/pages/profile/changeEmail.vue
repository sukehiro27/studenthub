<template>
  <div>
    <NuxtPage />

    <header>
      <h1 class="text-center font-bold text-xl p-4">Change Email</h1>
      <UButton icon="i-lucide-arrow-left" class="bg-transparent absolute top-1.5 left-0 text-gray-900 active:bg-white/50 p-4" @click="goBack" />
    </header>

    <div class="p-6 flex flex-col gap-4">
      <div>
        <p class="font-semibold">New Email</p>
        <UInput v-model="newEmail" type="email" placeholder="New Email" color="secondary" class="w-full" />
      </div>

      <div>
        <p class="font-semibold">Current Password</p>
        <UInput v-model="password" type="password" placeholder="Enter your current password" color="secondary" class="w-full" />
      </div>

      <UButton
        class="rounded-full flex justify-center bg-blue-500 mt-3 w-full"
        size="xl"
        :loading="loading"
        :disabled="loading"
        @click="handleChangeEmail"
      >
        Save Email
      </UButton>

      <p v-if="errorMessage" class="text-red-500 text-sm mt-2">{{ errorMessage }}</p>
      <p v-if="successMessage" class="text-green-500 text-sm mt-2">{{ successMessage }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

const router = useRouter()
const { changeEmail } = useFirebaseAuth()

const newEmail = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const goBack = () => router.back()

const handleChangeEmail = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  // --- Validation ---
  if (!newEmail.value.trim()) {
    errorMessage.value = 'Please enter a new email.'
    return
  }

  // Basic email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(newEmail.value.trim())) {
    errorMessage.value = 'Please enter a valid email address.'
    return
  }

  if (!password.value.trim()) {
    errorMessage.value = 'Please enter your current password.'
    return
  }

  loading.value = true

  try {
    // Note: changeEmail in useFirebaseAuth expects (currentPassword, newEmail)
    const success = await changeEmail(password.value, newEmail.value.trim())

    if (success) {
      successMessage.value = '✅ Email updated successfully! Redirecting...'
      newEmail.value = ''
      password.value = ''
      setTimeout(() => router.back(), 1500)
    } else {
      errorMessage.value = 'Wrong password or email already in use. Try again.'
    }
  } catch {
    errorMessage.value = 'Something went wrong. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
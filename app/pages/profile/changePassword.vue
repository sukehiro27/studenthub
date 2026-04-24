<template>
  <div>
    <header>
      <h1 class="text-center font-bold text-xl p-4">Change Password</h1>
      <UButton icon="i-lucide-arrow-left" class="bg-transparent absolute top-1.5 left-0 text-gray-900 active:bg-white/50 p-4" @click="goBack" />
    </header>

    <div class="flex flex-col items-start gap-3 w-full p-4">
      <div class="w-full">
        <p class="font-semibold">Current Password</p>
        <UInput v-model="currentPassword" type="password" color="secondary" placeholder="Enter current password" class="w-full" />
      </div>

      <div class="w-full">
        <p class="font-semibold">New Password</p>
        <UInput v-model="newPassword" type="password" color="secondary" placeholder="Enter new password (min. 6 characters)" class="w-full" />
      </div>

      <div class="w-full">
        <p class="font-semibold">Confirm New Password</p>
        <UInput v-model="confirmPassword" type="password" color="secondary" placeholder="Re-enter new password" class="w-full" />
      </div>

      <!-- Live match indicator -->
      <p
        v-if="confirmPassword.length > 0"
        class="text-sm"
        :class="passwordsMatch ? 'text-green-500' : 'text-red-500'"
      >
        {{ passwordsMatch ? ' Passwords match' : ' Passwords do not match' }}
      </p>

      <UButton
        class="rounded-full flex justify-center bg-blue-500 mt-3 w-full"
        size="xl"
        :loading="loading"
        :disabled="loading"
        @click="handleChangePassword"
      >
        Save Password
      </UButton>

      <p v-if="errorMessage" class="text-red-500 text-sm mt-2">{{ errorMessage }}</p>
      <p v-if="successMessage" class="text-green-500 text-sm mt-2">{{ successMessage }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

const router = useRouter()
const { changePassword } = useFirebaseAuth()

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const goBack = () => router.back()

// Real-time match check
const passwordsMatch = computed(() =>
  newPassword.value.length > 0 && newPassword.value === confirmPassword.value
)

const handleChangePassword = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  // --- Validation ---
  if (!currentPassword.value.trim()) {
    errorMessage.value = 'Please enter your current password.'
    return
  }

  if (newPassword.value.length < 6) {
    errorMessage.value = 'New password must be at least 6 characters.'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'New passwords do not match.'
    return
  }

  if (newPassword.value === currentPassword.value) {
    errorMessage.value = 'New password must be different from your current password.'
    return
  }

  loading.value = true

  try {
    const success = await changePassword(currentPassword.value, newPassword.value)

    if (success) {
      successMessage.value = 'Password changed successfully! Redirecting...'
      currentPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
      setTimeout(() => router.back(), 1500)
    } else {
      errorMessage.value = 'Wrong current password. Please try again.'
    }
  } catch {
    errorMessage.value = 'Something went wrong. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
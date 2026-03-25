<template>
  <div>
    <header>
      <h1 class="text-center font-bold text-xl p-4">Change Password</h1>
      <UButton icon="i-lucide-arrow-left" class="bg-transparent absolute top-1.5 left-0 text-gray-900 active:bg-white/50 p-4" @click="goBack" />
    </header>

    <div class="flex flex-col items-start gap-3 w-full p-4">
      <div>
        <p class="font-semibold">Current Paswword</p>
        <UInput v-model="currentPassword" type="password" color="secondary" placeholder="Enter current password" class="w-96" />
      </div>

      <div>
        <p class="font-semibold">New Password</p>
        <UInput v-model="newPassword" type="password" color="secondary" placeholder="Enter new password" class="w-96" />
      </div>

      <div>
        <p class="font-semibold">Confirm Paswword</p>
        <UInput v-model="confirmPassword" type="password" color="secondary" placeholder="Confirm new password" class="w-96" />
      </div>

      <UButton class="rounded-full flex justify-center bg-blue-500 mt-3 w-full" size="xl" :loading="loading" @click="handleChangePassword">Save Password</UButton>

      <p v-if="message" class="center text-sm mt-2">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'


const router = useRouter()


const goBack = () => {
  router.back()
}

const { changePassword } = useFirebaseAuth()

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const message = ref('')

const handleChangePassword = async () => {
  if (!newPassword.value.trim() || !confirmPassword.value.trim()) {
    message.value = 'Password not match'
    return
  }

  loading.value = true
  message.value = ''

const success = await changePassword(
  currentPassword.value,
  newPassword.value,
)

loading.value = false

if (success) {
  message.value = 'Password changed successfully'

  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
}

else {
  message.value = 'Wrong password'
}
}

</script>
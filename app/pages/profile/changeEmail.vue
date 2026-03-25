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
        <UInput v-model="newEmail" placeholder="New Email" color="secondary" class="w-92" />
      </div>

      <div>
        <p class="font-semibold">Enter Password</p>
        <UInput v-model="password" type="password" placeholder="Password" color="secondary" class="w-92"/>
      </div>

      <UButton class="rounded-full flex justify-center bg-blue-500 mt-3 w-full" size="xl" :loading="loading" @click="handleChangeEmail">Save Email</UButton>

      <p v-if="errorMessage" class="text-red-500 text-s mt-2">{{ errorMessage }}</p>
      <p v-iv="successMessage" class="text-green-500 text-s mt-2">{{ successMessage }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

const router = useRouter()


const goBack = () => {
  router.back()
}

const { changeEmail } = useFirebaseAuth()

const newEmail = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleChangeEmail = async () => {

  errorMessage.value = ''
  successMessage.value = ''
  
  const success = await changeEmail(newEmail.value, password.value)

  if (success) {
       successMessage.value = 'Email updated successfully'

       setTimeout(() => {
        router.back()
       }, 1500)
    } else {
      errorMessage.value = 'Wrong password or invalid email'
    }

  }
</script>
<template>
  <UApp>
    <div>
      <NuxtPage />
      <div>
        <UContainer>
          <h1 class="text-3xl font-bold mb-4 text-center p-20">StudentHub</h1>
          <div>
            <UCard class="max-w-md mx-auto rounded-lg shadow-lg">
              <h2 class="text-2xl font-bold text-center mb-2">
                <UIcon name="i-lucide-user" class="mr-2" size="xl" />Login
              </h2>
              <div class="p-6">
                <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
                  <UFormField label="Email" name="email">
                    <UInput v-model="state.email" color="secondary" class="w-full" size="lg"/>
                  </UFormField>

                  <UFormField label="Password" name="password">
                    <UInput v-model="state.password" color="secondary" type="password" class="w-full" size="lg" />
                  </UFormField>

                  <div class="flex items-center justify-between">
                    <UCheckbox label="Remember me" color="secondary" size="lg" />
                    <NuxtLink to="" class="ml-2 text-sm text-blue-500 hover:underline">Forgot Password?</NuxtLink>
                  </div>

                  <UButton type="submit" color="secondary" class="w-full h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold">
                    Login
                  </UButton>

                  <div>
                    <p class="text-center text-sm">
                      Don't have an account?
                      <NuxtLink to="/register" class="text-blue-500 hover:underline">Sign Up</NuxtLink>
                    </p>
                  </div>
                </UForm>
              </div>
            </UCard>
            <p class="text-center text-sm mt-4">© 2026 StudentHub. All rights reserved.</p>
          </div>
        </UContainer>
      </div>
    </div>
  </UApp>
</template>

<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { ref } from 'vue'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useFirebaseAuth } from '~/composables/useFirebaseAuth'

const schema = z.object({
  email: z.email('Invalid email'),
  password: z.string('Password is required').min(8, 'Must be at least 8 characters')
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  email: undefined,
  password: undefined
})

const toast = useToast()
const error = ref<string | null>(null)
const loading = ref(false)

const { auth } = useFirebaseAuth()

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  error.value = null

  try {
    await signInWithEmailAndPassword(auth, state.email!, state.password!)

    toast.add({
      title: 'Success',
      description: 'You have been logged in.',
      color: 'success',
    })

    await navigateTo('/home')
  } catch (err: unknown) {
    if (err instanceof Error) {
      toast.add({
        title: 'Error',
        description: 'Login failed, please check your credentials.',
        color: 'error',
      })
    }
  } finally {
    loading.value = false
  }

  console.log(event.data)
}

const { user } = useFirebaseAuth()

const router = useRouter()
watch(user, (u) => {
  if (u) {
    router.replace('/home')
  }
}, { immediate: true })
</script>
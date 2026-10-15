<template>
  <UApp>
    <div>
      <NuxtPage />
      <div>
        <UContainer>
          <h1 class="text-3xl font-bold mb-4 text-center p-20">Kizuna</h1>
          <div>
            <UCard class="max-w-md mx-auto rounded-lg shadow-lg">
              <h2 class="text-2xl font-bold text-center mb-2">
                <UIcon name="i-lucide-user" class="mr-2" size="xl" />Login
              </h2>
              <div class="p-6">
                <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
                  <UFormField label="Email" name="email">
                    <UInput v-model="state.email" color="secondary" class="w-full" size="lg" />
                  </UFormField>

                  <UFormField label="Password" name="password">
                    <UInput v-model="state.password" color="secondary" type="password" class="w-full" size="lg" />
                  </UFormField>

                  <div class="flex items-center justify-between">
                    <UCheckbox v-model="rememberMe" label="Remember me" color="secondary" size="lg" />
                    <NuxtLink to="" class="ml-2 text-sm text-blue-500 hover:underline" @click.prevent="showForgotModal = true">
                      Forgot Password?
                    </NuxtLink>
                  </div>

                  <!-- ── Forgot Password Modal ───────────────────────────── -->
                  <UModal v-model:open="showForgotModal" title="Reset Password">
                    <template #body>
                      <div class="flex flex-col gap-4 p-2">
                        <p class="text-sm text-gray-500">
                          Enter your email and we'll send you a reset link.
                        </p>

                        <UInput v-model="resetEmail" type="email" placeholder="your@email.com" size="lg" />

                        <p v-if="resetSuccess" class="text-green-500 text-sm">
                           Reset link sent! Check your email inbox.
                        </p>
                        <p v-if="resetError" class="text-red-500 text-sm">
                          {{ resetError }}
                        </p>

                        <div class="flex gap-2">
                          <UButton
                            class="w-full bg-blue-500 text-white rounded-full"
                            :loading="resetLoading"
                            :disabled="resetLoading"
                            @click="handleForgotPassword"
                          >
                            Send Reset Link
                          </UButton>
                          <UButton
                            class="w-full bg-gray-200 text-gray-700 rounded-full"
                            variant="ghost"
                            @click="closeForgotModal"
                          >
                            Cancel
                          </UButton>
                        </div>
                      </div>
                    </template>
                  </UModal>

                  <UButton
                    type="submit"
                    color="secondary"
                    :loading="loading"
                    :disabled="loading"
                    class="w-full h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold"
                  >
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
            <p class="text-center text-sm mt-4">© 2026 Kizuna. All rights reserved.</p>
          </div>
        </UContainer>
      </div>
    </div>
  </UApp>
</template>

<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { ref, reactive, onMounted, watch } from 'vue'
import { signInWithEmailAndPassword, setPersistence, browserLocalPersistence, browserSessionPersistence } from 'firebase/auth'
import { useFirebaseAuth } from '~/composables/useFirebaseAuth'
import { useForgotPassword } from '@/composables/useForgotPassword'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Must be at least 8 characters')
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  email: undefined,
  password: undefined
})

const toast = useToast()
const loading = ref(false)
const rememberMe = ref(false)

const { auth, user } = useFirebaseAuth()
const router = useRouter()

// ── Load saved email if Remember Me was checked before ────────────────────
onMounted(() => {
  const savedEmail = localStorage.getItem('rememberedEmail')
  if (savedEmail) {
    state.email = savedEmail
    rememberMe.value = true
  }
})

// ── Submit ────────────────────────────────────────────────────────────────
async function onSubmit(_event: FormSubmitEvent<Schema>) {
  loading.value = true

  try {
    // Set Firebase persistence based on Remember Me
    await setPersistence(auth, rememberMe.value ? browserLocalPersistence : browserSessionPersistence)

    // 1. Authenticate user with email and password
    const userCredential = await signInWithEmailAndPassword(auth, state.email!, state.password!)
    const user = userCredential.user

    // 2. Check if email is verified
    if (!user.emailVerified) {
      toast.add({
        title: 'Email Not Verified',
        description: 'Please check your email inbox and verify your account before logging in.',
        color: 'warning',
      })
      // Sign out the user to prevent access until email is verified
      await auth.signOut()
      return
    }

    // Save or clear email based on Remember Me
    if (rememberMe.value) {
      localStorage.setItem('rememberedEmail', state.email!)
    } else {
      localStorage.removeItem('rememberedEmail')
    }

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
}

// ── Redirect if already logged in ────────────────────────────────────────
watch(user, (u) => {
  if (u) router.replace('/home')
}, { immediate: true })

// ── Forgot Password ───────────────────────────────────────────────────────
const { sendResetEmail } = useForgotPassword()

const showForgotModal = ref(false)
const resetEmail = ref('')
const resetLoading = ref(false)
const resetSuccess = ref(false)
const resetError = ref('')

const handleForgotPassword = async () => {
  resetError.value = ''
  resetSuccess.value = false

  if (!resetEmail.value.trim()) {
    resetError.value = 'Please enter your email.'
    return
  }

  resetLoading.value = true
  const { success, error } = await sendResetEmail(resetEmail.value)

  if (success) {
    resetSuccess.value = true
  } else {
    resetError.value = error || 'Something went wrong.'
  }

  resetLoading.value = false
}

const closeForgotModal = () => {
  showForgotModal.value = false
  resetEmail.value = ''
  resetSuccess.value = false
  resetError.value = ''
}
</script>
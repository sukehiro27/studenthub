<template>
  <UApp>
    <div>
      <NuxtPage />
      <div>
        <UContainer>
          <div>
            <UCard class="max-w-md mx-auto rounded-lg shadow-lg mt-15">
              <h2 class="text-2xl font-bold text-center mb-2">
                <UIcon name="i-lucide-user" class="mr-2" size="xl" />Registration
              </h2>
              <div class="p-6">
                <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
                  <UFormField label="Firstname" name="firstname" required>
                    <UInput v-model="state.firstname" color="secondary" class="w-full" size="lg" />
                  </UFormField>

                  <UFormField label="Lastname" name="lastname" required>
                    <UInput v-model="state.lastname" color="secondary" class="w-full" size="lg" />
                  </UFormField>

                  <UFormField label="Email" name="email" required>
                    <UInput v-model="state.email" color="secondary" class="w-full" size="lg" />
                  </UFormField>

                  <UFormField label="Password" name="password" required>
                    <UInput v-model="state.password" color="secondary" type="password" class="w-full" size="lg" />
                  </UFormField>

                  <UFormField label="Confirm Password" name="confirmPassword" required>
                    <UInput v-model="state.confirmPassword" color="secondary" type="password" class="w-full"
                      size="lg" />
                  </UFormField>

                  <div class="flex items-center gap-2">
                    <UCheckbox v-model="agreedToTerms" color="secondary" size="lg" />
                    <span class="text-sm">
                      I agree to the
                      <button type="button" class="text-blue-500 hover:underline font-medium"
                        @click="showTermsModal = true">
                        Terms and Conditions
                      </button>
                    </span>
                  </div>
                  <p v-if="termsError" class="text-red-500 text-xs -mt-2">
                    {{ termsError }}
                  </p>

                  <UModal v-model:open="showTermsModal" title="Terms and Conditions">
                    <template #body>
                      <div
                        class="flex flex-col gap-3 p-2 max-h-96 overflow-y-auto text-sm text-gray-600 dark:text-gray-300">
                        <p class="font-semibold text-gray-800 dark:text-white">Last updated: January 2026</p>

                        <p>Welcome to <strong>Kizuna</strong>. By registering, you agree to the following terms:</p>

                        <div>
                          <p class="font-semibold text-gray-800 dark:text-white mb-1">1. Account Responsibility</p>
                          <p>You are responsible for keeping your account credentials safe. Do not share your password
                            with others.</p>
                        </div>

                        <div>
                          <p class="font-semibold text-gray-800 dark:text-white mb-1">2. Acceptable Use</p>
                          <p>You agree not to use Kizuna to post harmful, offensive, or illegal content. Respect other
                            users at all times.</p>
                        </div>

                        <div>
                          <p class="font-semibold text-gray-800 dark:text-white mb-1">3. Privacy</p>
                          <p>Your data is stored securely using Firebase. We do not sell your personal information to
                            third parties.</p>
                        </div>

                        <div>
                          <p class="font-semibold text-gray-800 dark:text-white mb-1">4. Content</p>
                          <p>Posts and messages you create are your responsibility. Kizuna reserves the right to remove
                            content that violates these terms.</p>
                        </div>

                        <div>
                          <p class="font-semibold text-gray-800 dark:text-white mb-1">5. Termination</p>
                          <p>We reserve the right to suspend or terminate accounts that violate these terms without
                            prior notice.</p>
                        </div>

                        <div>
                          <p class="font-semibold text-gray-800 dark:text-white mb-1">6. Changes</p>
                          <p>We may update these terms from time to time. Continued use of the app means you accept the
                            updated terms.</p>
                        </div>
                      </div>
                    </template>
                    <template #footer>
                      <div class="flex gap-2 justify-end px-2 pb-2">
                        <UButton class="bg-blue-500 text-white rounded-full" @click="acceptTerms">
                          I Agree
                        </UButton>
                        <UButton variant="ghost" class="text-gray-500 hover:bg-gray-100 rounded-full"
                          @click="() => { showTermsModal = false }">
                          Close
                        </UButton>
                      </div>
                    </template>
                  </UModal>

                  <UButton type="submit" color="secondary" :loading="loading" :disabled="loading"
                    class="w-full h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold">
                    Register
                  </UButton>

                  <div>
                    <p class="text-center text-sm">
                      Have an account?
                      <NuxtLink to="/" class="text-blue-500 hover:underline">Sign In</NuxtLink>
                    </p>
                  </div>
                </UForm>
              </div>
            </UCard>
          </div>
        </UContainer>
      </div>
    </div>
  </UApp>
</template>

<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { ref, reactive } from 'vue'
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification, signOut } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { useFirebaseAuth } from '~/composables/useFirebaseAuth'
import { db } from '~/composables/usefirebase'

const schema = z.object({
  firstname: z.string().min(1, 'Firstname is required'),
  lastname: z.string().min(1, 'Lastname is required'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character (!@#$%^&*)'),
  confirmPassword: z.string().min(1, 'Confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  firstname: '',
  lastname: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const toast = useToast()
const loading = ref(false)

const agreedToTerms = ref(false)
const termsError = ref('')
const showTermsModal = ref(false)

const acceptTerms = () => {
  agreedToTerms.value = true
  termsError.value = ''
  showTermsModal.value = false
}

const { auth } = useFirebaseAuth()

async function onSubmit(_event: FormSubmitEvent<Schema>) {
  if (!agreedToTerms.value) {
    termsError.value = 'You must agree to the Terms and Conditions to register.'
    return
  }

  termsError.value = ''
  loading.value = true

  try {
    const displayName = `${state.firstname} ${state.lastname}`
    const photoURL = `https://ui-avatars.com/api/?name=${state.firstname}+${state.lastname}&background=random&size=128`

    // 1. Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(auth, state.email!, state.password!)
    const firebaseUser = userCredential.user

    // 2. Update the Firebase Auth profile
    await updateProfile(firebaseUser, { displayName, photoURL })

    // 3. Save user data to Firestore
    await setDoc(doc(db, 'users', firebaseUser.uid), {
      userId: firebaseUser.uid,
      displayName,
      displayName_lowercase: displayName.toLowerCase(),
      photoURL,
      bio: '',
      followers: [],
      following: [],
    })
    // 4. Send Email Verification
    await sendEmailVerification(firebaseUser)

    // Sign out the user to prevent access until email is verified
    await signOut(auth)

    navigateTo('/')


    toast.add({
      title: 'Success',
      description: 'Account created! Please check your email inbox to verify.',
      color: 'success',
    })

    await navigateTo('/ ')
  } catch (err: unknown) {
    if (err instanceof Error) {
      toast.add({
        title: 'Error',
        description: 'Registration failed, user may already exist.',
        color: 'error',
      })
    }
  } finally {
    loading.value = false
  }
}
</script>
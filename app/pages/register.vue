<template>
  <UApp>
    <div>
      <NuxtPage />
      <div>
        <UContainer>
          <div>
            <UCard class="max-w-md mx-auto rounded-lg shadow-lg mt-15 ">
              <h2 class="text-2xl font-bold text-center mb-2">
                <UIcon name="i-lucide-user" class="mr-2" size="xl" />Registration
              </h2>
              <div class="p-6">
                <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
                  <UFormField label="Firstname" name="firstname" required>
                    <UInput v-model="state.firstname" color="secondary" class="w-full" size="lg"/>
                  </UFormField>

                  <UFormField label="Lastname" name="lastname" required>
                    <UInput v-model="state.lastname" color="secondary" class="w-full" size="lg"/>
                  </UFormField>

                  <UFormField label="Email" name="email" required>
                    <UInput v-model="state.email" color="secondary" class="w-full" size="lg"/>
                  </UFormField>

                  <UFormField label="Password" name="password" required>
                    <UInput v-model="state.password" color="secondary" type="password" class="w-full" size="lg" />
                  </UFormField>

                  <UFormField label="Confirm Password" name="confirmPassword" required>
                    <UInput v-model="state.confirmPassword" color="secondary" type="password" class="w-full" size="lg" />
                  </UFormField>

                  <div class="flex items-center justify-between">
                    <UCheckbox label="I agree to the terms and conditions" color="secondary" size="lg" />
                  </div>

                  <UButton type="submit" color="secondary" class="w-full h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold">
                    Register
                  </UButton>

                  <div>
                    <p class="text-center text-sm">
                      Have an account?
                      <NuxtLink to="/register" class="text-blue-500 hover:underline">Sign In</NuxtLink>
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

const schema = z.object({
  firstname: z.string().min(1, 'Firstname is required'),
    lastname: z.string().min(1, 'Lastname is required'),
    email: z.string().email('Invalid email'),
    password: z.string().min(8, 'Must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
})
.refine((data) => data.password === data.confirmPassword, {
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
async function onSubmit(event: FormSubmitEvent<Schema>) {
  toast.add({ title: 'Success', description: 'The form has been submitted.', color: 'success' })
  console.log(event.data)
}
</script>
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
                    <NuxtLink to="/forgot-password" class="ml-2 text-sm text-blue-500 hover:underline">Forgot Password?</NuxtLink>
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
  email: z.email('Invalid email'),
  password: z.string('Password is required').min(8, 'Must be at least 8 characters')
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  email: undefined,
  password: undefined
})

const toast = useToast()
async function onSubmit(event: FormSubmitEvent<Schema>) {
  toast.add({ title: 'Success', description: 'The form has been submitted.', color: 'success' })
  console.log(event.data)
}
</script>
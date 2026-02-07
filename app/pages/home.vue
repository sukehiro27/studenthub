<template>
  <div>
    <NuxtPage />
    <div>
      <header class="p-4 bg-blue-500">
        <div>
          <NuxtLink to="/home">
            <h1 class="text-2xl text-center font-bold">StudentHub</h1>
          </NuxtLink>
          <UButton class="absolute top-4 right-4 bg-transparent active:bg-white/20"><UIcon name="i-lucide-search" class="text-gray-700 w-6 h-6" /></UButton>
          <USlideover side="left" :open="open" @close="open = false">
            <UButton class="absolute top-4 left-4 bg-transparent active:bg-white/20" @click="open = true"><UIcon name="i-lucide-plus" class="text-gray-700 w-6 h-6" /></UButton>
              <template #header>
                <div>
                  <h2 class="mx-auto p-2 text-xl font-bold">Create New Post</h2>
                  <UButton class="absolute top-5 right-4 bg-transparent active:bg-gray-200" @click="open = false"><UIcon name="i-lucide-x" class="text-gray-700 w-6 h-6" /></UButton>
                </div>
              </template>
              <template #body>
                <placeholder class="w-full h-screen bg-gray-200 rounded-md animate-pulse mb-4"/>
                <p class="text-gray-700">This is where you can create a new post.</p>
              </template>
          </USlideover>
        </div>
      </header>

      <div>
        <UContainer>
          <div>
            <p class="text-lg font-semibold p-2">Friends</p>
            
          </div>
        </UContainer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const open = ref(false)
</script>

<template>
  <div>
    <NuxtPage />
    <div class="pb-14">
      <header>
        <h1 class="text-2xl p-3 font-bold dark:text-white">Messages</h1>

        <div class="absolute top-10 left-3 p-4" @click.stop>
          <UInput v-model="searchTerm" placeholder="Search Student" style="border-radius: 20px;" class="w-90" color="secondary" size="xl" @keyup.enter="doSearch" />
        </div>
      </header>

      <div v-if="searchTerm" class="p-4">
        <div v-if="loading" class="text-gray-500">Searching...</div>
        <div v-if="error" class="text-red-500">{{ error?.message || error }}</div>
        <div v-if="searchResults.length === 0 && !loading && !error" class="text-gray-500">No users found.</div>
        <div v-for="result in searchResults" :key="result.uid" class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" @click="selectUser(result)">
          <UAvatar :alt="result.displayName" :src="result.photoURL || ''" class="w-10 h-10" size="xl" />
          <div>
            <div class="font-medium text-gray-800 dark:text-white">{{ result.displayName }}</div>
            <div class="text-xs text-gray-500">Start chat</div>
          </div>
        </div>
      </div>

      <div class="fixed bottom-0 left-0 w-full">
        <UFooter class="bg-white dark:bg-gray-900 border-0 h-13">
          <div class="container mx-auto">
            <div class="flex justify-around items-center absolute bottom-2 left-0 w-full">
              <UButton to="/home" icon="i-lucide-home" :class="isActive('/home') ? 'text-blue-500 scale-120' : 'text-gray-700'" class="p-2 bg-transparent active:bg-gray-200" />
              <UButton to="/messages" icon="i-lucide-message-circle" :class="isActive('/messages') ? 'text-blue-500 scale-120' : 'text-gray-700'" class="p-2 bg-transparent active:bg-gray-200" />

              <div>
                <NotificationPanel />
              </div>
              <div>
                <USlideover side="right" :open="menu" @close="menu = false">
                  <UButton icon="i-lucide-user-round" class="p-2 text-gray-700 bg-transparent active:bg-gray-200" @click="menu = true" />
                  <template #header>
                    <div class="flex items-center justify-center py-2">
                      <h2 class="text-xl font-bold text-center">User Menu</h2>
                      <UButton class="absolute top-5.5 right-4 bg-transparent active:bg-gray-200" @click="menu = false">
                        <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                      </UButton>
                    </div>
                  </template>

                  <template #body>
                    <div class="flex flex-col items-center gap-2 p-4">
                      <UAvatar :alt="userName" :src="user?.photoURL || ''" class="w-16 h-16 mb-2" size="3xl" />
                      <p class=" text-center text-xl mb-4"><span class="font-bold">{{ userName }}</span></p>
                    </div>

                    <div class="p-4 flex flex-col items-start gap-3 w-full">
                      <UButton :to="`/profile/${user?.uid}`" class="w-full bg-transparent text-lg text-semibold">
                        <UIcon name="i-lucide-user" class="mr-2" />View Profile
                      </UButton>
                      <UButton to="/settings" class="w-full bg-transparent text-lg text-semibold">
                        <UIcon name="i-lucide-settings" class="mr-2" />Settings
                      </UButton>
                      <div class="w-full flex justify-between">
                        <span class="mx-2.5 text-lg text-semibold">
                          <UIcon name="i-lucide-moon" class="mr-2" />Dark Mode
                        </span>
                        <UColorModeSwitch color="secondary" size="lg" />
                      </div>
                      <UButton to="/help" class="w-full bg-transparent text-lg text-semibold">
                        <UIcon name="i-lucide-help-circle" class="mr-2" />Help & Support
                      </UButton>
                      <UButton class="w-full bg-transparent text-lg text-semibold text-red-600" @click="handleLogout">
                        <UIcon name="i-lucide-log-out" class="mr-2" />Logout
                      </UButton>
                    </div>
                  </template>
                </USlideover>
              </div>
            </div>
          </div>
        </UFooter>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
import { useUserSearch } from '@/composables/useUserSearch'
import type { UserSearchResult } from '@/composables/useUserSearch'
import { computed, ref, watch } from 'vue'

const { user, logout } = useFirebaseAuth()
const menu = ref(false)
const route = useRoute()

const userName = computed(() => user.value?.displayName || '')

const isActive = (path: string) => {
  return route.path.startsWith(path)
}

const searchTerm = ref('')
const { searchResults, loading, error, searchUsers } = useUserSearch()

const doSearch = async () => {
  if (!searchTerm.value.trim()) {
    searchResults.value = []
    return
  }
  await searchUsers(searchTerm.value.trim())
}

const selectUser = (result: UserSearchResult) => {
  console.log('Start chat with', result.displayName)

  searchTerm.value = ''
}

watch(searchTerm, async (val) => {
  if (!val.trim()) {
    searchResults.value = []
    return
  }
  await searchUsers(val.trim())
})

const handleLogout = async () => {
  await logout()
}
</script>

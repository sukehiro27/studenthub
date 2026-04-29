<template>
  <div>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
import { useNotifications } from '@/composables/useNotifications'
import { watchAppNotifications, requestPermission } from '@/composables/useBrowserNotifications'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
import { useRouter } from 'vue-router'
import { watch } from 'vue'

const router = useRouter()
const { user } = useFirebaseAuth()
const { notifications, startListener } = useNotifications()

// Watch para mag-start lang pag naka-login na
watch(user, async (u) => {
  if (u?.uid) {
    await requestPermission()   // hihilingin ng browser ang permission
    startListener()             // simulan ang Firestore listener
    watchAppNotifications(notifications, (path) => router.push(path))
  }
}, { immediate: true })
</script>
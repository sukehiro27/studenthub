<template>
  <div>
    <USlideover side="right" :open="isOpen" @close="isOpen = false">
      <UButton class="text-gray-700 bg-transparent active:bg-gray-200 relative" @click="isOpen = true">
        <UIcon name="i-lucide-bell" class="w-6 h-6" />
        <span v-if="unreadCount > 0" class="absolute top-1 right-1 flex-block h-3 w-3 rounded-full ring-2 ring-white bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
          {{ unreadCount }}
        </span>
      </UButton>
      <template #header>
        <div class="">
          <h2 class="text-xl font-bold">Notifications</h2>
          <UButton icon="i-lucide-x" class="absolute top-4 right-4 text-gray-700" variant="ghost" @click="isOpen = false" />
        </div>
      </template>

      <template #body>
        <div class="space-y-4">
          <div v-if="notifications.length === 0" class="text-center text-gray-500 py-8">
            No notifications yet.
          </div>
          
          <div v-for="notification in notifications" :key="notification.id" class="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" :class="{ 'bg-blue-50': !notification.read }" @click="markAsRead(notification.id)">
            <UAvatar :src="notification.fromUserAvatar || ''" :alt="notification.fromUserName || ''" size="md" />
            <div class="flex-1">
              <p class="text-sm text-gray-800">
                <span class="font-semibold">{{ notification.fromUserName }}</span>
                {{ getNotificationText(notification.type) }}
              </p>
              <p v-if="notification.content" class="text-sm text-gray-600 mt-1 line-clamp-2">"{{ notification.content }}"</p>
              <p class="text-xs text-gray-500 mt-1">{{ formatTime(notification.createdAt) }}</p>
            </div>
            <div v-if="!notification.read" class="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0" />
          </div>
        </div>
      </template>
    </USlideover>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useNotifications } from '@/composables/useNotifications'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

const isOpen = ref(false)

const { user } = useFirebaseAuth()
const { notifications, unreadCount, startListener, markAsRead } = useNotifications()

onMounted(() => {
  if (user.value?.uid) {
    startListener()
  }
})

watch(user, (u) => {
  if (u?.uid) {
    startListener()
  }
})

watch(notifications, (n) => {
  console.log('Notifications updated:', n)
})

const getNotificationText = (type: string) => {
  if (type === 'like') return 'liked your post.'
  if (type === 'comment') return 'commented on your post:'
  if (type === 'follow') return 'started following you.'
  return ''
}

const formatTime = (date: Date) => {

  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diff < 5) return 'Just now'
  if (diff < 60) return `${diff} seconds ago`
  if (diff < 120) return '1 minute ago'
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`
  if (diff < 7200) return '1 hour ago'
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
  if (diff < 172800) return '1 day ago'
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`

  return date.toLocaleDateString()
}
</script>
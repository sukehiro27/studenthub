<template>
  <div>
    <NuxtPage />
    <div v-if="!isInChat" class="pb-14">
      <header class="flex items-center justify-between px-4 py-3">
        <h1 class="text-2xl font-bold dark:text-white">Messages</h1>
        <div class="flex gap-2">
          <!-- New Group Chat Button -->
          <UButton
            icon="i-lucide-users"
            class="bg-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            title="Create Group Chat"
            @click="() => { showGroupModal = true }"
            
          />
          <!-- New DM Button -->
          <UButton
            icon="i-lucide-edit"
            class="bg-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            title="New Message"
            @click="() => { back = true }"
            
          />
        </div>
      </header>

      <!-- ── Search DM Slideover ──────────────────────────────────────── -->
      <USlideover side="right" :open="back" @close="back = false">
        <template #header>
          <UButton class="absolute top-4 left-0 bg-transparent active:bg-gray-200" @click="() => { back = false }">
            <UIcon name="i-lucide-arrow-left" class="text-gray-700 dark:text-white w-6 h-6" />
          </UButton>
          <div class="fixed top-0 p-4 w-full pr-16">
            <UInput
              v-model="searchTerm"
              placeholder="Search user..."
              style="border-radius: 20px;"
              class="w-full"
              color="secondary"
              size="lg"
            />
          </div>
        </template>

        <template #body>
          <div v-if="loading" class="text-gray-500 text-center py-4">Searching...</div>
          <div v-else-if="searchResults.length === 0 && searchTerm" class="text-gray-500 text-center py-4">No users found.</div>
          <div
            v-for="result in searchResults"
            :key="result.uid"
            class="flex items-center gap-3 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
            :class="{ 'opacity-50 pointer-events-none': selecting }"
            @click="selectUser(result)"
          >
            <UAvatar :alt="result.displayName" :src="result.photoURL || ''" size="xl" />
            <div class="flex-1">
              <div class="font-medium text-gray-800 dark:text-white">{{ result.displayName }}</div>
              <div class="text-xs text-gray-500">Tap to start chatting</div>
            </div>
            <UIcon v-if="selecting" name="i-lucide-loader-2" class="animate-spin text-gray-400 w-4 h-4" />
          </div>
        </template>
      </USlideover>

      <!-- ── Create Group Chat Modal ─────────────────────────────────── -->
      <UModal :open="showGroupModal" @close="showGroupModal = false">
        <template #header>
          <h2 class="text-lg font-bold dark:text-white">Create Group Chat</h2>
        </template>
        <template #body>
          <div class="flex flex-col gap-4 p-2">
            <div class="flex flex-col gap-1">
              <p class="text-sm dark:text-white">Input Group Name</p>
              <UInput v-model="groupName" style="border-radius: 20px;" color="secondary" placeholder="Group name..." size="lg" />
            </div>

            <div class="flex flex-col gap-1">
              <p class="text-sm dark:text-white">Add Members</p>
              <UInput
                v-model="groupSearchTerm"
                style="border-radius: 20px;"
                color="secondary"
                placeholder="Search users to add..."
                size="lg"
              />
            </div>

            <!-- Selected members -->
            <div v-if="selectedMembers.length" class="flex  gap-2">
              <div
                v-for="m in selectedMembers"
                :key="m.uid"
                class="flex items-center gap-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full px-3 py-1 text-sm"
              >
                <UAvatar :src="m.photoURL || ''" :alt="m.displayName" size="xs" />
                {{ m.displayName }}
                <button class="ml-1 text-blue-500 hover:text-red-500" @click="removeGroupMember(m.uid)">×</button>
              </div>
            </div>

            <!-- Search results for group -->
            <div v-if="groupSearchResults.length" class="flex flex-col gap-1 max-h-48 overflow-y-auto">
              <div
                v-for="r in groupSearchResults"
                :key="r.uid"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                @click="addGroupMember(r)"
              >
                <UAvatar :src="r.photoURL || ''" :alt="r.displayName" size="md" />
                <span class="text-sm font-medium dark:text-white">{{ r.displayName }}</span>
                <UIcon v-if="isSelected(r.uid)" name="i-lucide-check" class="ml-auto text-blue-500" />
              </div>
            </div>
          </div>
        </template>
        <template #footer>
          <div class="flex gap-2 justify-end">
            <UButton variant="ghost" class="text-red-500 hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { showGroupModal = false }">Cancel</UButton>
            <UButton
              :disabled="selectedMembers.length < 1 || !groupName.trim() || creatingGroup"
              :loading="creatingGroup"
              color="secondary"
              class="text-white hover:bg-gray-200 dark:hover:bg-blue-200"
              @click="handleCreateGroup"
            >
              Create Group
            </UButton>
          </div>
        </template>
      </UModal>

      <!-- ── Chat List ───────────────────────────────────────────────── -->
      <UContainer>
        <div v-if="chats.length === 0" class="text-center text-gray-500 mt-20 px-4">
          <UIcon name="i-lucide-message-circle" class="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No messages yet.</p>
          <p class="text-sm mt-1">Start a conversation by tapping the edit icon above.</p>
        </div>

        <div
          v-for="chat in chats"
          :key="chat.id"
          class="flex items-center gap-3 rounded-xl cursor-pointer p-3 transition-all duration-300"
          :class="getUnread(chat) > 0
            ? 'bg-blue-50 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-900/40'
            : 'hover:bg-gray-100 dark:hover:bg-gray-800 opacity-75'"
          @click="router.push(`/messages/${chat.id}`)"
        >
          <!-- Avatar -->
          <div class="relative flex-shrink-0">
            <UAvatar
              v-if="chat.isGroup"
              :alt="chat.groupName || 'Group'"
              :src="chat.groupAvatar || ''"
              icon="i-lucide-users"
              size="xl"
            />
            <UAvatar
              v-else
              :alt="getOtherUser(chat)?.displayName"
              :src="getOtherUser(chat)?.photoURL"
              size="xl"
            />
            <!-- Unread dot on avatar -->
            <span
              v-if="getUnread(chat) > 0"
              class="absolute -top-0.5 -right-0.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white dark:border-gray-900"
            />
          </div>

          <!-- Name + last message -->
          <div class="flex-1 min-w-0">
            <div
              class="truncate transition-all duration-300"
              :class="getUnread(chat) > 0
                ? 'font-bold text-gray-900 dark:text-white'
                : 'font-medium text-gray-500 dark:text-gray-400'"
            >
              {{ chat.isGroup ? chat.groupName : getOtherUser(chat)?.displayName }}
            </div>
            <div
              class="text-xs truncate transition-all duration-300"
              :class="getUnread(chat) > 0
                ? 'text-gray-700 dark:text-gray-300 font-medium'
                : 'text-gray-400 dark:text-gray-500'"
            >
              {{ getLastMessagePreview(chat) }}
            </div>
          </div>

          <!-- Right side: timestamp + unread count -->
          <div class="flex flex-col items-end gap-1 flex-shrink-0">
            <!-- Timestamp -->
            <span class="text-[10px] text-gray-400">
              {{ formatChatTime(chat.lastMessageAt) }}
            </span>
            <!-- Unread count badge -->
            <span
              v-if="getUnread(chat) > 0"
              class="bg-blue-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 transition-all duration-500"
            >
              {{ getUnread(chat) > 99 ? '99+' : getUnread(chat) }}
            </span>
            <!-- Group badge -->
            <UBadge v-else-if="chat.isGroup" color="secondary" variant="soft" size="xs">Group</UBadge>
          </div>
        </div>
      </UContainer>

      <!-- ── Bottom Nav ──────────────────────────────────────────────── -->
      <div class="fixed bottom-0 left-0 w-full">
        <UFooter class="bg-white dark:bg-gray-900 border-0 h-13">
          <div class="container mx-auto">
            <div class="flex justify-around items-center absolute bottom-2 left-0 w-full">
              <UButton to="/home" icon="i-lucide-home" :class="isActive('/home') ? 'text-blue-500 scale-120' : 'text-gray-700'" class="p-2 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" />
              <div class="relative">
                <UButton to="/messages" icon="i-lucide-message-circle" :class="isActive('/messages') ? 'text-blue-500 scale-120' : 'text-gray-700'" class="p-2 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" />
                <span v-if="unreadChatsCount > 0" class="absolute top-1 right-1 flex-block h-3 w-3 rounded-full ring-2 ring-white bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                  {{ unreadChatsCount > 9 ? '9+' : unreadChatsCount }}
                </span>
              </div>
              <div><NotificationPanel /></div>
              <div>
                <USlideover side="right" :open="menu" @close="menu = false">
                  <UButton icon="i-lucide-user-round" class="p-2 text-gray-700 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { menu = true }" />
                  <template #header>
                    <div class="flex items-center justify-center py-2">
                      <h2 class="text-xl font-bold text-center">User Menu</h2>
                      <UButton class="absolute top-5.5 right-4 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { menu = false }">
                        <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                      </UButton>
                    </div>
                  </template>
                  <template #body>
                    <div class="flex flex-col items-center gap-2 p-4">
                      <UAvatar :alt="userName" :src="user?.photoURL || ''" class="w-16 h-16 mb-2" size="3xl" />
                      <p class="text-center text-xl mb-4"><span class="font-bold">{{ userName }}</span></p>
                    </div>
                    <div class="p-4 flex flex-col items-start gap-3 w-full">
                      <UButton :to="`/profile/${user?.uid}`" class="w-full bg-transparent text-lg text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800">
                        <UIcon name="i-lucide-user" class="mr-2" />View Profile
                      </UButton>
                      <UButton to="/settings" class="w-full bg-transparent text-lg text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800">
                        <UIcon name="i-lucide-settings" class="mr-2" />Settings
                      </UButton>
                      <div class="w-full flex justify-between">
                        <span class="mx-2.5 text-lg"><UIcon name="i-lucide-moon" class="mr-4" />Dark Mode</span>
                        <UColorModeSwitch color="secondary" size="lg" />
                      </div>
                      <UButton to="/help" class="w-full bg-transparent text-lg text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800">
                        <UIcon name="i-lucide-help-circle" class="mr-2" />Help & Support
                      </UButton>
                      <UButton class="w-full bg-transparent text-lg text-red-600 hover:bg-gray-200 dark:hover:bg-gray-800" @click="handleLogout">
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
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
import { useUserSearch } from '@/composables/useUserSearch'
import type { UserSearchResult } from '@/composables/useUserSearch'
import { useChats } from '@/composables/useChats'
import type { Chat, ChatParticipant } from '@/composables/useChats'
import { notifyNewMessage } from '@/composables/useBrowserNotifications'

const { user, logout } = useFirebaseAuth()
const { chats, fetchChats, getOrCreateChat, createGroupChat, unreadChatsCount, fetchUnreadCount } = useChats()
const { searchResults, loading, searchUsers } = useUserSearch()
const route = useRoute()
const router = useRouter()

const menu = ref(false)
const back = ref(false)
const searchTerm = ref('')
const userName = computed(() => user.value?.displayName || '')

const isActive = (path: string) => route.path.startsWith(path)
const isInChat = computed(() => /^\/messages\/.+/.test(route.path))

// ── DM search ────────────────────────────────────────────────────────────────
watch(searchTerm, async (val) => {
  if (!val.trim()) { searchResults.value = []; return }
  await searchUsers(val.trim())
})

const selecting = ref(false)

const selectUser = async (result: UserSearchResult) => {
  if (!user.value || selecting.value) return
  selecting.value = true
  searchTerm.value = ''

  try {
    const chatId = await getOrCreateChat(
      user.value.uid,
      user.value.displayName || '',
      user.value.photoURL || '',
      result.uid,
      result.displayName,
      result.photoURL || ''
    )
    back.value = false
    await router.push(`/messages/${chatId}`)
  } catch (e) {
    console.error('Failed to open chat:', e)
  } finally {
    selecting.value = false
  }
}

// ── Group chat ────────────────────────────────────────────────────────────────
const showGroupModal = ref(false)
const groupName = ref('')
const groupSearchTerm = ref('')
const groupSearchResults = ref<UserSearchResult[]>([])
const selectedMembers = ref<UserSearchResult[]>([])
const creatingGroup = ref(false)

const groupSearch = useUserSearch()

watch(groupSearchTerm, async (val) => {
  if (!val.trim()) { groupSearchResults.value = []; return }
  await groupSearch.searchUsers(val.trim())
  groupSearchResults.value = groupSearch.searchResults.value.filter(
    (r: UserSearchResult) => r.uid !== user.value?.uid && !selectedMembers.value.find(m => m.uid === r.uid)
  )
})

const isSelected = (uid: string) => selectedMembers.value.some(m => m.uid === uid)

const addGroupMember = (r: UserSearchResult) => {
  if (!isSelected(r.uid)) selectedMembers.value.push(r)
}

const removeGroupMember = (uid: string) => {
  selectedMembers.value = selectedMembers.value.filter(m => m.uid !== uid)
}

const handleCreateGroup = async () => {
  if (!user.value || selectedMembers.value.length < 1 || !groupName.value.trim()) return
  creatingGroup.value = true

  try {
    const members = [
      { uid: user.value.uid, displayName: user.value.displayName || '', photoURL: user.value.photoURL || '' },
      ...selectedMembers.value.map((m: UserSearchResult) => ({ uid: m.uid, displayName: m.displayName, photoURL: m.photoURL || '' }))
    ]

    const chatId = await createGroupChat(members, groupName.value.trim(), user.value.uid)

    groupName.value = ''
    selectedMembers.value = []
    groupSearchTerm.value = ''
    groupSearchResults.value = []
    showGroupModal.value = false

    router.push(`/messages/${chatId}`)
  } finally {
    creatingGroup.value = false
  }
}

// ── Chat list ─────────────────────────────────────────────────────────────────
// ── Helpers ──────────────────────────────────────────────────────────────────
const getUnread = (chat: Chat) => {
  if (!user.value?.uid) return 0
  return chat.unreadCount?.[user.value.uid] ?? 0
}

const formatChatTime = (ts: Chat['lastMessageAt']) => {
  if (!ts) return ''
  const date = (ts as import('firebase/firestore').Timestamp).toDate
    ? (ts as import('firebase/firestore').Timestamp).toDate()
    : new Date(ts as unknown as Date)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  if (hours < 24) return `${hours}h`
  if (days < 7) return `${days}d`
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

const getOtherUser = (chat: Chat): ChatParticipant | null => {
  if (!user.value?.uid) return null
  const otherId = chat.participants.find(id => id !== user.value?.uid)
  if (!otherId) return null
  return chat.participantDetails[otherId] ?? null
}

const handleLogout = async () => await logout()

onMounted(() => {
  if (user.value?.uid) {
    fetchChats(user.value.uid)
    fetchUnreadCount(user.value.uid)
  }
})
watch(user, (u) => {
  if (u?.uid) {
    fetchChats(u.uid)
    fetchUnreadCount(u.uid)
  }
}, { immediate: true })

const lastSeenMessageAt = new Map<string, number>()

watch(chats, (updatedChats) => {
  if (!user.value?.uid) return

  for (const chat of updatedChats) {
    const lastMsgTime = chat.lastMessageAt
      ? (chat.lastMessageAt as import('firebase/firestore').Timestamp).toDate?.().getTime() ?? 0
      : 0

    const prevTime = lastSeenMessageAt.get(chat.id) ?? 0

    // May bagong message AND hindi ikaw ang nagsend
    if (
      lastMsgTime > prevTime &&
      chat.lastSenderId !== user.value.uid &&
      chat.lastSenderId !== 'system' &&
      chat.lastMessage
    ) {
      const otherUser = getOtherUser(chat)

      notifyNewMessage({
        senderName: chat.isGroup
          ? (chat.participantDetails[chat.lastSenderId]?.displayName ?? 'Someone')
          : (otherUser?.displayName ?? 'Someone'),
        senderAvatar: chat.isGroup
          ? (chat.participantDetails[chat.lastSenderId]?.photoURL ?? '')
          : (otherUser?.photoURL ?? ''),
        text: chat.lastMessage,
        chatId: chat.id,
        isGroup: chat.isGroup,
        groupName: chat.groupName,
      }, (path) => router.push(path))
    }

    // I-update ang last seen time
    lastSeenMessageAt.set(chat.id, lastMsgTime)
  }
}, { deep: true })

const getLastMessagePreview = (chat: Chat) => {
  if (!chat.lastMessage) return 'No messages yet'

  // If it's a reaction notification
  if (chat.lastMessage.includes('reacted') && chat.lastMessage.includes('to your message')) {
    // YOU are the one who reacted — change "your" to "their"
    if (chat.lastSenderId === user.value?.uid) {
      return chat.lastMessage.replace('to your message', 'to their message')
    }
    // You are the message owner — show as is with emoji prefix
    return `💬 ${chat.lastMessage}`
  }

  // Normal message — prefix with "You:" if ikaw ang nagsend
  if (chat.lastSenderId === user.value?.uid) {
    return `You: ${chat.lastMessage}`
  }

  return chat.lastMessage
}
</script>
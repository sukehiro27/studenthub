<template>
  <div class="flex flex-col h-screen bg-white dark:bg-gray-900">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <header class="flex items-center gap-3 px-3 py-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10">
      <UButton
        icon="i-lucide-arrow-left"
        class="bg-transparent text-gray-700 dark:text-white"
        @click="router.back()"
      />

      <!-- Avatar -->
      <UAvatar
        v-if="chat?.isGroup"
        :alt="chat?.groupName || 'Group'"
        icon="i-lucide-users"
        size="lg"
      />
      <UAvatar
        v-else
        :alt="otherUser?.displayName"
        :src="otherUser?.photoURL"
        size="lg"
      />

      <div class="flex-1 min-w-0">
        <div class="font-bold text-gray-900 dark:text-white truncate">
          {{ chat?.isGroup ? chat?.groupName : otherUser?.displayName }}
        </div>
        <div v-if="chat?.isGroup" class="text-xs text-gray-500">
          {{ chat?.participants?.length }} members
        </div>
        <div v-else class="text-xs text-gray-500">Tap to view profile</div>
      </div>

      <!-- GC: Group info/options button -->
      <UButton
        v-if="chat?.isGroup"
        icon="i-lucide-more-vertical"
        class="bg-transparent text-gray-500 dark:text-gray-300"
        @click="showGroupInfo = true"
      />

      <!-- DM: Options button -->
      <UButton
        v-else
        icon="i-lucide-more-vertical"
        class="bg-transparent text-gray-500 dark:text-gray-300"
        @click="showDmOptions = true"
      />
    </header>

    <!-- ── DM Options Modal ────────────────────────────────────────────── -->
    <UModal :open="showDmOptions" @close="showDmOptions = false">
      <template #header>
        <h2 class="text-lg font-bold dark:text-white">Conversation Options</h2>
      </template>
      <template #body>
        <div class="flex flex-col gap-2 p-2">
          <UButton
            icon="i-lucide-trash-2"
            class="w-full justify-start bg-transparent text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
            :loading="deletingConversation"
            @click="handleDeleteConversation"
          >
            Delete Conversation
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- ── Group Info Modal ────────────────────────────────────────────── -->
    <UModal :open="showGroupInfo" @close="showGroupInfo = false; showAddMember = false; addMemberSearch = ''; editingName = false; newGroupName = ''">
      <template #header>
        <div class="flex items-center justify-between w-full pr-4">
          <!-- Editable group name -->
          <div v-if="editingName" class="flex items-center gap-2 flex-1">
            <UInput v-model="newGroupName" size="sm" class="flex-1" autofocus @keyup.enter="handleRenameGroup" />
            <UButton size="xs" class="bg-blue-500 text-white" :loading="renamingGroup" @click="handleRenameGroup">Save</UButton>
            <UButton size="xs" class="bg-transparent text-gray-500 hover:bg-gray-200" @click="editingName = false; newGroupName = ''">Cancel</UButton>
          </div>
          <h2 v-else class="text-lg font-bold dark:text-white flex items-center gap-2">
            {{ chat?.groupName }}
            <!-- Rename button — admin only -->
            <UButton
              v-if="isAdmin"
              icon="i-lucide-pencil"
              size="xs"
              class="bg-transparent text-gray-400 hover:text-blue-500 hover:bg-transparent p-0"
              @click="editingName = true; newGroupName = chat?.groupName || ''"
            />
          </h2>
          <!-- Add member button — admin only -->
          <UButton
            v-if="isAdmin"
            icon="i-lucide-user-plus"
            size="sm"
            class="bg-blue-500 text-white hover:bg-blue-600 me-2"
            @click="showAddMember = !showAddMember"
          >
            Add
          </UButton>

          <UButton size="sm" class="absolute top-3.5 right-0 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="showGroupInfo = false">
            <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
          </UButton>
        </div>
      </template>

      <template #body>
        <div class="flex flex-col gap-2 p-2">

          <!-- Add member search (admin only) -->
          <div v-if="showAddMember && isAdmin" class="flex flex-col gap-2 mb-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Add Member</p>
            <UInput
              v-model="addMemberSearch"
              placeholder="Search user..."
              size="md"
              autofocus
            />
            <div v-if="addMemberResults.length" class="flex flex-col gap-1 max-h-36 overflow-y-auto">
              <div
                v-for="r in addMemberResults.filter(r => !chat?.participants?.includes(r.uid))"
                :key="r.uid"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                :class="{ 'opacity-50 pointer-events-none': addingMember }"
                @click="handleAddMember(r)"
              >
                <UAvatar :src="r.photoURL || ''" :alt="r.displayName" size="sm" />
                <span class="text-sm font-medium dark:text-white flex-1">{{ r.displayName }}</span>
                <UIcon v-if="addingMember" name="i-lucide-loader-2" class="animate-spin text-gray-400 w-4 h-4" />
                <UIcon v-else name="i-lucide-plus" class="text-blue-500 w-4 h-4" />
              </div>
              <p
                v-if="addMemberResults.filter(r => !chat?.participants?.includes(r.uid)).length === 0"
                class="text-xs text-gray-400 text-center py-2"
              >
                Already a member
              </p>
            </div>
          </div>

          <!-- Member list -->
          <p class="text-sm text-gray-500 mb-1">{{ chat?.participants?.length }} members</p>
          <div
            v-for="uid in chat?.participants"
            :key="uid"
            class="flex items-center gap-3 p-2 rounded-lg"
          >
            <UAvatar
              :alt="chat?.participantDetails?.[uid]?.displayName"
              :src="chat?.participantDetails?.[uid]?.photoURL"
              size="md"
            />
            <span class="font-medium dark:text-white text-sm flex-1">
              {{ chat?.participantDetails?.[uid]?.displayName }}
            </span>
            <!-- Admin badge -->
            <span v-if="uid === chat?.adminId" class="text-xs text-blue-500 font-semibold">Admin</span>
            <!-- You badge -->
            <span v-else-if="uid === currentUser?.uid" class="text-xs text-gray-400">(You)</span>
            <!-- Remove button — admin only, cannot remove self or other admin -->
            <UButton
              v-if="isAdmin && uid !== currentUser?.uid && uid !== chat?.adminId"
              icon="i-lucide-user-x"
              size="xs"
              class="bg-transparent text-red-400 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600"
              :loading="removingMember === uid"
              @click="handleRemoveMember(uid)"
            />
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex justify-end px-2 pb-2">
          <UButton
            icon="i-lucide-log-out"
            class="bg-transparent text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
            :loading="leavingGroup"
            @click="handleLeaveGroup"
          >
            Leave Group
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- ── Messages Area ───────────────────────────────────────────────── -->
    <div
      ref="messagesContainer"
      class="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-3"
    >
      <div v-if="loadingMessages" class="flex justify-center py-8">
        <UIcon name="i-lucide-loader-2" class="animate-spin text-gray-400 w-6 h-6" />
      </div>

      <div v-else-if="messages.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
        <UIcon name="i-lucide-message-circle" class="w-10 h-10" />
        <p class="text-sm">No messages yet. Say hello! 👋</p>
      </div>

      <template v-else>
        <div
          v-for="msg in messages"
          :key="msg.id"
        >
          <!-- ── System message (leave/join/remove notices) ── -->
          <div
            v-if="msg.isSystem"
            class="flex justify-center my-1"
          >
            <span class="text-[11px] italic text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
              {{ msg.text }}
            </span>
          </div>

          <!-- ── Regular message ── -->
          <div
            v-else
            class="flex items-end gap-2"
            :class="msg.senderId === currentUser?.uid ? 'flex-row-reverse' : 'flex-row'"
          >
            <!-- Avatar for others -->
            <UAvatar
              v-if="msg.senderId !== currentUser?.uid"
              :alt="msg.senderName"
              :src="msg.senderAvatar"
              size="sm"
              class="mb-1 flex-shrink-0"
            />

            <div
              class="flex flex-col gap-1 max-w-[72%]"
              :class="msg.senderId === currentUser?.uid ? 'items-end' : 'items-start'"
            >
              <!-- Sender name (group only, for others) -->
              <span
                v-if="chat?.isGroup && msg.senderId !== currentUser?.uid"
                class="text-xs text-gray-500 px-1"
              >
                {{ msg.senderName }}
              </span>

              <!-- Bubble -->
              <div
                class="px-4 py-2 rounded-2xl text-sm leading-relaxed break-words"
                :class="
                  msg.senderId === currentUser?.uid
                    ? 'bg-blue-500 text-white rounded-br-sm'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm'
                "
              >
                {{ msg.text }}
              </div>

              <!-- Timestamp -->
              <span class="text-[10px] text-gray-400 px-1">
                {{ formatTime(msg.createdAt) }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- ── Input Bar ───────────────────────────────────────────────────── -->
    <div class="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 pb-safe">
      <div class="flex items-end gap-2">
        <UTextarea
          v-model="newMessage"
          placeholder="Type a message..."
          :rows="1"
          autoresize
          color="secondary"
          class="flex-1 rounded-full resize-none dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-1"
          style="max-height: 120px; border-radius: 20px;"
          @keydown.enter.exact.prevent="handleSend"
        />
        <UButton
          icon="i-lucide-send"
          :disabled="!newMessage.trim() || sending"
          :loading="sending"
          class="rounded-full w-8.5 h-8.5 flex-shrink-0 bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-400 disabled:hover:bg-gray-400"
          @click="handleSend"
        />
      </div>
      <p class="text-[10px] text-gray-400 mt-1 pl-1">Enter to send</p>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Timestamp } from 'firebase/firestore'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
import { useUserSearch } from '@/composables/useUserSearch'
import { useChats } from '@/composables/useChats'
import type { Chat, Message, ChatParticipant } from '@/composables/useChats'

const route = useRoute()
const router = useRouter()
const { user: currentUser } = useFirebaseAuth()
const {
  getChatById,
  subscribeToMessages,
  sendMessage,
  markAsRead,
  addMemberToGroup,
  leaveGroup,
  renameGroup,
  deleteConversation,
  removeMemberFromGroup
} = useChats()

const chatId = computed(() => route.params.id as string)

const chat = ref<Chat | null>(null)
const messages = ref<Message[]>([])
const newMessage = ref('')
const sending = ref(false)
const loadingMessages = ref(true)
const showGroupInfo = ref(false)
const showDmOptions = ref(false)
const messagesContainer = ref<HTMLElement | null>(null)

// ── Is current user the admin ─────────────────────────────────────────────
const isAdmin = computed(() => chat.value?.adminId === currentUser.value?.uid)

// ── Add member ────────────────────────────────────────────────────────────
const showAddMember = ref(false)
const addMemberSearch = ref('')
const addingMember = ref(false)
const { searchResults: addMemberResults, searchUsers: searchAddMember } = useUserSearch()

watch(addMemberSearch, async (val) => {
  if (!val.trim()) { addMemberResults.value = []; return }
  await searchAddMember(val.trim())
})

const handleAddMember = async (result: { uid: string; displayName: string; photoURL?: string }) => {
  if (!chat.value || addingMember.value) return
  addingMember.value = true
  try {
    await addMemberToGroup(chatId.value, {
      uid: result.uid,
      displayName: result.displayName,
      photoURL: result.photoURL || ''
    })
    chat.value = await getChatById(chatId.value)
    addMemberSearch.value = ''
    addMemberResults.value = []
    showAddMember.value = false
  } finally {
    addingMember.value = false
  }
}

// ── Rename group ──────────────────────────────────────────────────────────
const editingName = ref(false)
const newGroupName = ref('')
const renamingGroup = ref(false)

const handleRenameGroup = async () => {
  if (!newGroupName.value.trim() || !chat.value) return
  renamingGroup.value = true
  try {
    await renameGroup(chatId.value, newGroupName.value.trim())
    chat.value = await getChatById(chatId.value)
    editingName.value = false
    newGroupName.value = ''
  } finally {
    renamingGroup.value = false
  }
}

// ── Remove member (admin only) ────────────────────────────────────────────
const removingMember = ref<string | null>(null)

const handleRemoveMember = async (targetUid: string) => {
  if (!currentUser.value || !chat.value) return
  removingMember.value = targetUid
  try {
    const result = await removeMemberFromGroup(chatId.value, currentUser.value.uid, targetUid)
    if (result.success) {
      chat.value = await getChatById(chatId.value)
    }
  } finally {
    removingMember.value = null
  }
}

// ── Leave group ───────────────────────────────────────────────────────────
const leavingGroup = ref(false)

const handleLeaveGroup = async () => {
  if (!currentUser.value || !chat.value) return
  leavingGroup.value = true
  try {
    await leaveGroup(chatId.value, currentUser.value.uid, currentUser.value.displayName || '')
    showGroupInfo.value = false
    router.replace('/messages')
  } finally {
    leavingGroup.value = false
  }
}

// ── Delete DM conversation ────────────────────────────────────────────────
const deletingConversation = ref(false)

const handleDeleteConversation = async () => {
  if (!currentUser.value || !chat.value) return
  deletingConversation.value = true
  try {
    await deleteConversation(chatId.value, currentUser.value.uid, false)
    showDmOptions.value = false
    router.replace('/messages')
  } finally {
    deletingConversation.value = false
  }
}

// ── Other user (DM) ───────────────────────────────────────────────────────
const otherUser = computed((): ChatParticipant | null => {
  if (!chat.value || !currentUser.value) return null
  const otherId = chat.value.participants.find(id => id !== currentUser.value?.uid)
  if (!otherId) return null
  return chat.value.participantDetails[otherId] ?? null
})

// ── Scroll to bottom ──────────────────────────────────────────────────────
const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// ── Format timestamp ──────────────────────────────────────────────────────
const formatTime = (ts: Message['createdAt']) => {
  if (!ts) return ''
  const date = (ts as Timestamp).toDate
    ? (ts as Timestamp).toDate()
    : new Date(ts as Date)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// ── Send message ──────────────────────────────────────────────────────────
const handleSend = async () => {
  if (!newMessage.value.trim() || !currentUser.value) return
  sending.value = true
  const text = newMessage.value
  newMessage.value = ''
  try {
    await sendMessage(
      chatId.value,
      currentUser.value.uid,
      currentUser.value.displayName || '',
      currentUser.value.photoURL || '',
      text,
      chat.value?.participants ?? []
    )
  } finally {
    sending.value = false
  }
}

// ── Init ──────────────────────────────────────────────────────────────────
onMounted(async () => {
  chat.value = await getChatById(chatId.value)

  if (currentUser.value?.uid) {
    await markAsRead(chatId.value, currentUser.value.uid)
  }

  unsubscribeMessages = subscribeToMessages(chatId.value, (msgs) => {
    messages.value = msgs
    loadingMessages.value = false
    scrollToBottom()
  })
})

let unsubscribeMessages: (() => void) | null = null

onUnmounted(() => {
  if (unsubscribeMessages) unsubscribeMessages()
})
</script>
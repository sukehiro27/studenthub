import { ref } from 'vue'
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDoc,
  getDocs,
  where,
  type Timestamp
} from 'firebase/firestore'
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db } from '@/composables/usefirebase'

export interface Chat {
  id: string
  participants: string[]
  participantDetails: Record<string, ChatParticipant>
  lastMessage: string
  lastSenderId: string
  lastMessageAt: Timestamp | null
  unreadCount: Record<string, number>   // { uid: count } per participant
  isGroup?: boolean
  groupName?: string
  groupAvatar?: string
  adminId?: string              // UID of the group creator / admin
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface ChatParticipant {
  displayName: string
  photoURL: string
}

export interface MessageReaction {
  emoji: string
  uids: string[]
}

export interface Message {
  id: string
  senderId: string
  senderName: string
  senderAvatar: string
  text: string
  createdAt: Timestamp | Date
  isSystem?: boolean
  replyTo?: {
    messageId: string
    senderName: string
    text: string
    mediaUrl?: string
  } | null
  reactions?: MessageReaction[]
  mediaUrl?: string
  mediaType?: 'image' | 'video'
}

const chats = ref<Chat[]>([])

export const useChats = () => {

  // ── Fetch all chats (real-time) ───────────────────────────────────────────
  const fetchChats = (uid: string) => {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', uid),
      orderBy('updatedAt', 'desc')
    )
    onSnapshot(q, (snapshot) => {
      chats.value = snapshot.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<Chat, 'id'>)
      }))
    })
  }

  // ── Total unread count (for nav badge) ────────────────────────────────────
  const unreadChatsCount = ref(0)

  const fetchUnreadCount = (uid: string) => {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', uid),
      orderBy('updatedAt', 'desc')
    )
    onSnapshot(q, (snapshot) => {
      let total = 0
      snapshot.docs.forEach(d => {
        const data = d.data() as Chat
        total += data.unreadCount?.[uid] ?? 0
      })
      unreadChatsCount.value = total
    })
  }

  // ── Get or create DM chat ─────────────────────────────────────────────────
  const getOrCreateChat = async (
    currentUid: string,
    currentDisplayName: string,
    currentPhotoURL: string,
    targetUid: string,
    targetDisplayName: string,
    targetPhotoURL: string
  ): Promise<string> => {
    if (!currentUid || !targetUid) throw new Error('Missing UID')
    if (currentUid === targetUid) throw new Error('Cannot chat with yourself')

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUid)
    )
    const snapshot = await getDocs(q)

    const existing = snapshot.docs.find(d => {
      const data = d.data() as Chat
      return (
        !data.isGroup &&
        data.participants.length === 2 &&
        data.participants.includes(targetUid)
      )
    })

    if (existing) return existing.id

    const participantDetails: Record<string, ChatParticipant> = {}
    participantDetails[currentUid] = {
      displayName: currentDisplayName || 'Unknown',
      photoURL: currentPhotoURL || ''
    }
    participantDetails[targetUid] = {
      displayName: targetDisplayName || 'Unknown',
      photoURL: targetPhotoURL || ''
    }

    const newChat = await addDoc(collection(db, 'chats'), {
      participants: [currentUid, targetUid],
      participantDetails,
      isGroup: false,
      lastMessage: '',
      lastSenderId: '',
      lastMessageAt: null,
      unreadCount: { [currentUid]: 0, [targetUid]: 0 },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    return newChat.id
  }

  // ── Create group chat ─────────────────────────────────────────────────────
  // members[0] is treated as the admin/creator
  const createGroupChat = async (
    members: { uid: string; displayName: string; photoURL: string }[],
    groupName: string,
    creatorUid: string
  ): Promise<string> => {
    const participants = members.map(m => m.uid)
    const participantDetails: Record<string, ChatParticipant> = {}
    const unreadCount: Record<string, number> = {}

    members.forEach(m => {
      participantDetails[m.uid] = { displayName: m.displayName, photoURL: m.photoURL }
      unreadCount[m.uid] = 0
    })

    const newChat = await addDoc(collection(db, 'chats'), {
      participants,
      participantDetails,
      isGroup: true,
      groupName,
      groupAvatar: '',
      adminId: creatorUid,      // first member / creator is the admin
      lastMessage: '',
      lastSenderId: '',
      lastMessageAt: null,
      unreadCount,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    return newChat.id
  }

  // ── Remove a member from group (admin only) ───────────────────────────────
  const removeMemberFromGroup = async (
    chatId: string,
    adminUid: string,
    targetUid: string
  ): Promise<{ success: boolean; error?: string }> => {
    const chatRef = doc(db, 'chats', chatId)
    const snap = await getDoc(chatRef)
    if (!snap.exists()) return { success: false, error: 'Chat not found.' }

    const data = snap.data()! as Chat

    // Only admin can remove members
    if (data.adminId !== adminUid) {
      return { success: false, error: 'Only the group admin can remove members.' }
    }

    // Cannot remove yourself via this function — use leaveGroup instead
    if (targetUid === adminUid) {
      return { success: false, error: 'Use leaveGroup to leave the chat.' }
    }

    if (!data.participants.includes(targetUid)) {
      return { success: false, error: 'User is not a member of this group.' }
    }

    const removedName = data.participantDetails?.[targetUid]?.displayName || 'Someone'
    const updatedParticipants = data.participants.filter(p => p !== targetUid)
    const { [targetUid]: _removedDetail, ...updatedDetails } = data.participantDetails
    const { [targetUid]: _removedUnread, ...updatedUnread } = data.unreadCount ?? {}

    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: 'system',
      senderName: 'system',
      senderAvatar: '',
      text: `${removedName} was removed from the group.`,
      isSystem: true,
      createdAt: serverTimestamp()
    })

    await updateDoc(chatRef, {
      participants: updatedParticipants,
      participantDetails: updatedDetails,
      unreadCount: updatedUnread,
      lastMessage: `${removedName} was removed from the group.`,
      lastSenderId: 'system',
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    return { success: true }
  }

  // ── Transfer admin to another member ─────────────────────────────────────
  const transferAdmin = async (
    chatId: string,
    currentAdminUid: string,
    newAdminUid: string
  ): Promise<{ success: boolean; error?: string }> => {
    const chatRef = doc(db, 'chats', chatId)
    const snap = await getDoc(chatRef)
    if (!snap.exists()) return { success: false, error: 'Chat not found.' }

    const data = snap.data()! as Chat

    if (data.adminId !== currentAdminUid) {
      return { success: false, error: 'Only the current admin can transfer admin.' }
    }

    if (!data.participants.includes(newAdminUid)) {
      return { success: false, error: 'New admin must be a member of this group.' }
    }

    await updateDoc(chatRef, {
      adminId: newAdminUid,
      updatedAt: serverTimestamp()
    })

    return { success: true }
  }

  // ── Subscribe to messages (real-time) ────────────────────────────────────
  const subscribeToMessages = (
    chatId: string,
    callback: (messages: Message[]) => void
  ) => {
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    )
    return onSnapshot(q, (snapshot) => {
      callback(
        snapshot.docs.map(d => ({
          id: d.id,
          ...(d.data() as Omit<Message, 'id'>)
        }))
      )
    })
  }

  // ── Send a message ────────────────────────────────────────────────────────
  const sendMessage = async (
    chatId: string,
    senderId: string,
    senderName: string,
    senderAvatar: string,
    text: string,
    participants: string[],
    options?: {
      replyTo?: Message['replyTo']
      mediaUrl?: string
      mediaType?: 'image' | 'video'
    }
  ) => {
    if (!text.trim() && !options?.mediaUrl) return

    const msgData: Record<string, unknown> = {
      senderId,
      senderName,
      senderAvatar,
      text: text.trim(),
      createdAt: serverTimestamp(),
      reactions: [],
    }

    if (options?.replyTo) msgData.replyTo = options.replyTo
    if (options?.mediaUrl) {
      msgData.mediaUrl = options.mediaUrl
      msgData.mediaType = options.mediaType ?? 'image'
    }

    await addDoc(collection(db, 'chats', chatId, 'messages'), msgData)

    const unreadUpdate: Record<string, number> = {}
    const chatSnap = await getDoc(doc(db, 'chats', chatId))
    const chatData = chatSnap.data()! as Chat
    participants.forEach(uid => {
      if (uid !== senderId) {
        unreadUpdate[`unreadCount.${uid}`] = (chatData.unreadCount?.[uid] ?? 0) + 1
      }
    })

    const lastMessage = options?.mediaUrl
      ? (options.mediaType === 'video' ? '📹 Video' : '📷 Photo')
      : text.trim()

    await updateDoc(doc(db, 'chats', chatId), {
      lastMessage,
      lastSenderId: senderId,
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ...unreadUpdate
    })
  }

  // ── Mark chat as read (clears unread count for this user) ────────────────
  const markAsRead = async (chatId: string, uid: string) => {
    await updateDoc(doc(db, 'chats', chatId), {
      [`unreadCount.${uid}`]: 0
    })
  }

  // ── Add member to group chat ─────────────────────────────────────────────
  const addMemberToGroup = async (
    chatId: string,
    newMember: { uid: string; displayName: string; photoURL: string }
  ) => {
    const chatRef = doc(db, 'chats', chatId)
    const snap = await getDoc(chatRef)
    if (!snap.exists()) return

    const data = snap.data()! as Chat
    if (data.participants.includes(newMember.uid)) return // already a member

    const updatedParticipants = [...data.participants, newMember.uid]
    const updatedDetails = {
      ...data.participantDetails,
      [newMember.uid]: {
        displayName: newMember.displayName,
        photoURL: newMember.photoURL
      }
    }
    const updatedUnread = { ...(data.unreadCount ?? {}), [newMember.uid]: 0 }

    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: 'system',
      senderName: 'system',
      senderAvatar: '',
      text: `${newMember.displayName} was added to the group.`,
      isSystem: true,
      createdAt: serverTimestamp()
    })

    await updateDoc(chatRef, {
      participants: updatedParticipants,
      participantDetails: updatedDetails,
      unreadCount: updatedUnread,
      lastMessage: `${newMember.displayName} was added to the group.`,
      lastSenderId: 'system',
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
  }

  // ── Get single chat ───────────────────────────────────────────────────────
  const getChatById = async (chatId: string): Promise<Chat | null> => {
    const snap = await getDoc(doc(db, 'chats', chatId))
    if (!snap.exists()) return null
    return { id: snap.id, ...(snap.data() as Omit<Chat, 'id'>) }
  }

  // ── Leave group chat (removes user from participants) ─────────────────────
  // If the leaving user is the admin, the next member automatically becomes admin
  const leaveGroup = async (chatId: string, uid: string, displayName?: string) => {
    const chatRef = doc(db, 'chats', chatId)
    const snap = await getDoc(chatRef)
    if (!snap.exists()) return

    const data = snap.data()! as Chat
    const name = displayName || data.participantDetails?.[uid]?.displayName || 'Someone'
    const updatedParticipants = data.participants.filter(p => p !== uid)
    const { [uid]: _removedDetail, ...updatedDetails } = data.participantDetails
    const { [uid]: _removedUnread, ...updatedUnread } = data.unreadCount ?? {}

    // If no one left, delete the whole chat
    if (updatedParticipants.length === 0) {
      await deleteDoc(chatRef)
      return
    }

    // Auto-transfer admin if the one leaving is the current admin
    let newAdminId: string | undefined = data.adminId
    if (data.adminId === uid && updatedParticipants.length > 0) {
      newAdminId = updatedParticipants[0]

      if(newAdminId) {
        const newAdminName = updatedDetails[newAdminId]?.displayName || 'Someone'
  
        await addDoc(collection(db, 'chats', chatId, 'messages'), {
          senderId: 'system',
          senderName: 'system',
          senderAvatar: '',
          text: `${newAdminName} is now the group admin.`,
          isSystem: true,
          createdAt: serverTimestamp()
        })
      }
    }

    // Send leave system message
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: 'system',
      senderName: 'system',
      senderAvatar: '',
      text: `${name} left the group.`,
      isSystem: true,
      createdAt: serverTimestamp()
    })

    await updateDoc(chatRef, {
      participants: updatedParticipants,
      participantDetails: updatedDetails,
      unreadCount: updatedUnread,
      adminId: newAdminId,
      lastMessage: `${name} left the group.`,
      lastSenderId: 'system',
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
  }

  // ── Rename group chat ─────────────────────────────────────────────────────
  const renameGroup = async (chatId: string, newName: string) => {
    if (!newName.trim()) return
    await updateDoc(doc(db, 'chats', chatId), {
      groupName: newName.trim(),
      updatedAt: serverTimestamp()
    })
  }

  // ── Delete conversation ───────────────────────────────────────────────────
  // DM: deletes messages + chat doc for both users
  // GC: just calls leaveGroup (removes the user only)
  const deleteConversation = async (chatId: string, uid: string, isGroup: boolean) => {
    if (isGroup) {
      await leaveGroup(chatId, uid)
      return
    }
    // DM: delete all messages then the chat document
    const messagesRef = collection(db, 'chats', chatId, 'messages')
    const messagesSnap = await getDocs(messagesRef)
    await Promise.all(messagesSnap.docs.map(d => deleteDoc(d.ref)))
    await deleteDoc(doc(db, 'chats', chatId))
  }

  // ── Toggle reaction on a message ─────────────────────────────────────────
const toggleReaction = async (chatId: string, messageId: string, emoji: string, uid: string) => {
  const msgRef = doc(db, 'chats', chatId, 'messages', messageId)
  const snap = await getDoc(msgRef)
  if (!snap.exists()) return

  const data = snap.data()! as Message

  // Deep clone
  let reactions: MessageReaction[] = (data.reactions || []).map(r => ({
    emoji: r.emoji,
    uids: [...r.uids]
  }))

  // Remove user from ALL existing reactions first
  reactions = reactions
    .map(r => ({ ...r, uids: r.uids.filter(u => u !== uid) }))
    .filter(r => r.uids.length > 0)

  const wasOnThisEmoji = (data.reactions || []).find(r => r.emoji === emoji)?.uids.includes(uid)

  let isAdding = false
  if (!wasOnThisEmoji) {
    isAdding = true
    const existing = reactions.find(r => r.emoji === emoji)
    if (existing) {
      existing.uids.push(uid)
    } else {
      reactions.push({ emoji, uids: [uid] })
    }
  }

  await updateDoc(msgRef, { reactions })

  // ── Notify message owner only ─────────────────────────────────────────────
  const msgOwnerId = data.senderId

  // Skip if: removing reaction, reacting to own message, or system message
  if (!isAdding || !msgOwnerId || msgOwnerId === uid || msgOwnerId === 'system') return

  const chatRef = doc(db, 'chats', chatId)
  const chatSnap = await getDoc(chatRef)
  if (!chatSnap.exists()) return

  const chatData = chatSnap.data()! as Chat
  const reactorName = chatData.participantDetails?.[uid]?.displayName || 'Someone'

  // For the message owner: "Someone reacted ❤️ to your message"
  // For the reactor (you): won't see unread since we only increment msgOwnerId
  await updateDoc(chatRef, {
    lastMessage: `${reactorName} reacted ${emoji} to your message`,
    lastSenderId: uid,
    lastMessageAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    [`unreadCount.${msgOwnerId}`]: (chatData.unreadCount?.[msgOwnerId] ?? 0) + 1
    // NOTE: only msgOwnerId gets +1, reactor (uid) and other members are untouched
  })
}

  // ── Upload media to Firebase Storage and return download URL ─────────────
  const uploadMedia = async (file: File, chatId: string): Promise<{ url: string; type: 'image' | 'video' }> => {
    const storage = getStorage()
    const ext = file.name.split('.').pop()
    const path = `chats/${chatId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
    const fileRef = storageRef(storage, path)
    await uploadBytes(fileRef, file)
    const url = await getDownloadURL(fileRef)
    const type: 'image' | 'video' = file.type.startsWith('video') ? 'video' : 'image'
    return { url, type }
  }

  return {
    chats,
    unreadChatsCount,
    fetchChats,
    fetchUnreadCount,
    getOrCreateChat,
    createGroupChat,
    subscribeToMessages,
    sendMessage,
    markAsRead,
    getChatById,
    addMemberToGroup,
    leaveGroup,
    renameGroup,
    deleteConversation,
    removeMemberFromGroup,
    transferAdmin,
    toggleReaction,
    uploadMedia
  }
}
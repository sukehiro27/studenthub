import { ref, computed, onUnmounted } from 'vue';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useFirebaseAuth } from '@/composables/useFirebaseAuth';
import { db } from './usefirebase';

export interface AppNotification {
  id: string
  toUserId: string
  fromUserId: string
  fromUserName: string
  fromUserAvatar?: string
  type: 'like' | 'comment' | 'follow' | 'commentId' | 'share'
  postId?: string
  content?: string
  commentId?: string
  read: boolean
  createdAt: Date
  followedBack?: boolean
}

export function useNotifications() {
  const { user } = useFirebaseAuth()

  const notifications = ref<AppNotification[]>([])
  let unsubscribe: (() => void) | null = null

  const startListener = () => {
  if (!user.value?.uid) return

  if (unsubscribe) {
    unsubscribe()
    unsubscribe = null
  }

  const q = query(
    collection(db, 'notifications'),
    where('toUserId', '==', user.value.uid),
    orderBy('createdAt', 'desc')
  )

  unsubscribe = onSnapshot(q, (snapshot) => {
    notifications.value = snapshot.docs.map(docSnap => {
      const data = docSnap.data()
      return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
      } as AppNotification
    })
  })
  }

  const stopListener = () => {
    if (unsubscribe) unsubscribe()
  }

  const unreadCount = computed(() =>
    notifications.value.filter(n => !n.read).length
  )

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), {
      read: true
    })
  }

  const createNotification = async (
    toUserId: string,
    type: 'like' | 'comment' | 'follow' | 'share',
    data: {
      fromUserId: string
      fromUserName: string
      fromUserAvatar?: string
      postId?: string
      content?: string
      commentId?: string
    }
  ) => {
    if (toUserId === data.fromUserId) return

    await addDoc(collection(db, 'notifications'), {
      toUserId,
      fromUserId: data.fromUserId,
      fromUserName: data.fromUserName,
      fromUserAvatar: data.fromUserAvatar || '',
      type,
      commentId: data.commentId || null,
      postId: data.postId || null,
      content: data.content || null,
      read: false,
      createdAt: serverTimestamp()
    })
  }

  onUnmounted(() => {
    stopListener()
  })

  return {
    notifications,
    unreadCount,
    startListener,
    markAsRead,
    createNotification
  }
}
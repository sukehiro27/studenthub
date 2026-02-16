import { ref } from 'vue'
import { db } from './usefirebase'
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

export interface FriendUser {
  uid: string
  name: string
  avatar?: string
  followers?: string[]
}

export function useFriends(mutualOnly = true) {
  const friends = ref<FriendUser[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const { user } = useFirebaseAuth()

  const fetchFriends = async () => {
    if (!user.value?.uid) return
    loading.value = true
    error.value = null
    try {
      const myUid = user.value.uid
      const myDoc = await getDoc(doc(db, 'users', myUid))
      const myData = myDoc.exists() ? myDoc.data() : {}
      const myFollowers: string[] = myData.followers || []

      const q1 = query(collection(db, 'users'), where('followers', 'array-contains', myUid))
      const snap1 = await getDocs(q1)
      const snap2: { docs: Array<import('firebase/firestore').QueryDocumentSnapshot> } = { docs: [] }
      if (myFollowers.length) {

        const chunks = []
        for (let i = 0; i < myFollowers.length; i += 10) {
          chunks.push(myFollowers.slice(i, i + 10))
        }
        let docs: Array<import('firebase/firestore').QueryDocumentSnapshot> = []
        for (const chunk of chunks) {
          const q2 = query(collection(db, 'users'), where('__name__', 'in', chunk))
          const s = await getDocs(q2)
          docs = docs.concat(s.docs)
        }
        snap2.docs = docs
      }
      // Merge and dedupe
      const usersMap: Record<string, FriendUser> = {}
      for (const snap of [snap1, snap2]) {
        for (const docSnap of snap.docs) {
          if (docSnap.id === myUid) continue
          const d = docSnap.data()
          usersMap[docSnap.id] = {
            uid: docSnap.id,
            name: d.displayName || d.name || '',
            avatar: d.photoURL || d.avatar || '',
            followers: d.followers || []
          }
        }
      }
      let users = Object.values(usersMap)
      if (mutualOnly) {
        users = users.filter(u => myFollowers.includes(u.uid) && u.followers?.includes(myUid))
      }
      friends.value = users
    } catch (e) {
      if (e instanceof Error) {
        error.value = e.message
      } else {
        error.value = 'Failed to fetch friends'
      }
    } finally {
      loading.value = false
    }
  }

  return { friends, loading, error, fetchFriends }
}

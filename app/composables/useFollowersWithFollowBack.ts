import { ref } from 'vue'
import { db } from './usefirebase'
import { collection, query, where, getDocs, getDoc, doc, updateDoc, arrayUnion, arrayRemove, onSnapshot } from 'firebase/firestore'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

export interface FollowerUser {
  uid: string
  name: string
  avatar?: string
  isFollowedBack: boolean
}

interface FirestoreUser {
  displayName?: string
  name?: string
  photoURL?: string
  avatar?: string
  followers?: string[]
  following?: string[]
}

export function useFollowersWithFollowBack() {
  const followers = ref<FollowerUser[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const { user } = useFirebaseAuth()

  const fetchFollowers = async (): Promise<void> => {
    if (!user.value?.uid) return

    loading.value = true
    error.value = null

    try {
      const myUid = user.value.uid

      const mySnap = await getDoc(doc(db, 'users', myUid))
      const myData = mySnap.data() as FirestoreUser | undefined

      const followingList: string[] = myData?.following ?? []

      const followersQuery = query(
        collection(db, 'users'),
        where('followers', 'array-contains', myUid)
      )

      const followersSnap = await getDocs(followersQuery)

      followers.value = followersSnap.docs.map((docSnap) => {
        const data = docSnap.data() as FirestoreUser

        return {
          uid: docSnap.id,
          name: data.displayName || data.name || '',
          avatar: data.photoURL || data.avatar || '',
          isFollowedBack: followingList.includes(docSnap.id)
        }
      })
    } catch (e: unknown) {
      if (e instanceof Error) {
        error.value = e.message
      } else {
        error.value = 'Failed to fetch followers'
      }
    } finally {
      loading.value = false
    }
  }

   const followUser = async (targetUserId: string, currentUserId: string) => {
    const userDoc = doc(db, 'users', targetUserId);
    await updateDoc(userDoc, {
      followers: arrayUnion(currentUserId)
    });
  };

  const unfollowUser = async (targetUserId: string, currentUserId: string) => {
    const userDoc = doc(db, 'users', targetUserId);
    await updateDoc(userDoc, {
      followers: arrayRemove(currentUserId)
    });
  };

  const followBack = async (targetUid: string) => {
    if (!user.value?.uid) return
    
    const currentUid = user.value.uid

    const currentUserDoc = doc(db, "users", currentUid)
    const targetUserDoc = doc(db, "users", targetUid)

    await updateDoc (targetUserDoc, {
      followers: arrayUnion(currentUid)
    })

    await updateDoc (currentUserDoc, {
      following: arrayUnion(targetUid)
    })
  }

  const followingList = ref<string[]>([])

  const fetchFollowing = async () => {
  if (!user.value?.uid) return

  onSnapshot(doc(db, 'users', user.value.uid), (docSnap) => {
    const data = docSnap.data() as FirestoreUser | undefined
    followingList.value = data?.following ?? []
  })
}

  return {
    followers,
    loading,
    error,
    fetchFollowers,
    followBack,
    followUser,
    unfollowUser,
    fetchFollowing,
    followingList
  }
}

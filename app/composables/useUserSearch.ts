import { ref } from 'vue'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from './usefirebase'

export interface UserSearchResult {
  uid: string;
  displayName: string;
  displayName_lowercase: string;
  photoURL?: string;
}

export function useUserSearch() {
  const searchResults = ref<UserSearchResult[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  const searchUsers = async (searchTerm: string) => {
    loading.value = true
    error.value = null
    searchResults.value = []
    try {
      const usersRef = collection(db, 'users')
      const lowerTerm = searchTerm.toLowerCase()
      const q = query(
        usersRef,
        where('displayName_lowercase', '>=', lowerTerm),
        where('displayName_lowercase', '<=', lowerTerm + '\uf8ff')
      )
      const snapshot = await getDocs(q)

      searchResults.value = snapshot.docs
        .map(doc => {
          const data = doc.data() as Partial<UserSearchResult> & { displayName_lowercase?: string }
          return {
            uid: doc.id,
            displayName: data.displayName || '',
            photoURL: data.photoURL || '',
            displayName_lowercase: data.displayName_lowercase || ''
          }
        })
        .filter(user => user.displayName_lowercase?.includes(lowerTerm))
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
    } finally {
      loading.value = false
    }
  }

  return {
    searchResults,
    loading,
    error,
    searchUsers
  }
}
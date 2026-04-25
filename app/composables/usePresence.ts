import { ref } from 'vue'
import { getDatabase, ref as dbRef, set, onValue, onDisconnect, serverTimestamp, off } from 'firebase/database'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

const db = getDatabase()

// Global map of uid -> online status (shared across all usages in same session)
const onlineUsers = ref<Record<string, boolean>>({})

/**
 * Call this once when the user logs in (e.g. in app.vue or layout).
 * It writes online: true to RTDB and sets onDisconnect to remove it.
 */
export function usePresence() {
  const { user } = useFirebaseAuth()

  const startPresence = () => {
    if (!user.value?.uid) return

    const uid = user.value.uid
    const userStatusRef = dbRef(db, `status/${uid}`)

    // Write online status
    set(userStatusRef, {
      online: true,
      lastSeen: serverTimestamp()
    })

    // On disconnect, mark offline
    onDisconnect(userStatusRef).set({
      online: false,
      lastSeen: serverTimestamp()
    })
  }

  const stopPresence = async () => {
    if (!user.value?.uid) return
    const uid = user.value.uid
    const userStatusRef = dbRef(db, `status/${uid}`)
    await set(userStatusRef, {
      online: false,
      lastSeen: serverTimestamp()
    })
  }

  /**
   * Watch online status for a list of UIDs.
   * Populates onlineUsers[uid] = true/false reactively.
   */
  const watchUsers = (uids: string[]) => {
    const listeners: Array<() => void> = []

    for (const uid of uids) {
      const statusRef = dbRef(db, `status/${uid}`)
      const handler = onValue(statusRef, (snapshot) => {
        const data = snapshot.val()
        onlineUsers.value = {
          ...onlineUsers.value,
          [uid]: data?.online === true
        }
      })
      // store cleanup: off() with the ref and handler
      listeners.push(() => off(statusRef, 'value', handler))
    }

    return () => listeners.forEach(fn => fn())
  }

  const isOnline = (uid: string): boolean => {
    return onlineUsers.value[uid] === true
  }

  return {
    startPresence,
    stopPresence,
    watchUsers,
    isOnline,
    onlineUsers
  }
}
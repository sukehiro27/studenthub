import { getAuth, onAuthStateChanged, type Auth, type User, signOut, updatePassword, updateEmail, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { ref } from 'vue'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './usefirebase'
import { initializeApp, type FirebaseApp } from 'firebase/app'

const firebaseConfig = {
  apiKey: "AIzaSyBBJcSOPFu1z7Swwak33EPl_2euYTrXvG4",
  authDomain: "studenthub-560fb.firebaseapp.com",
  projectId: "studenthub-560fb",
  storageBucket: "studenthub-560fb.firebasestorage.app",
  messagingSenderId: "983376248886",
  appId: "1:983376248886:web:4b075d283b12851850d897",
  measurementId: "G-P0X6WGEZ9G"
}

let app: FirebaseApp | null = null
let auth: Auth | null = null

const user: Ref<User | null> = ref(null)

export function useFirebaseAuth() {

  if (!app) app = initializeApp(firebaseConfig)
  if (!auth) auth = getAuth(app)

  // ✅ Tinanggal na ang setDoc dito — ginagawa na sa register.vue
  // Pero kailangan pa rin ang onAuthStateChanged para ma-track ang user state
  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser
  })

  const logout = async () => {
    if (!auth) return
    await signOut(auth!)
    user.value = null
  }

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!auth) return false
    const user = auth.currentUser
    if (!user) return false

    try {
      const credential = EmailAuthProvider.credential(user.email!, currentPassword)
      await reauthenticateWithCredential(user, credential)
      await updatePassword(user, newPassword)
      return true
    } catch (error) {
      console.log(error)
      return false
    }
  }

  const changeEmail = async (currentPassword: string, newEmail: string) => {
    if (!auth) return false
    const user = auth.currentUser
    if (!user || !user.email) return false

    try {
      const credential = EmailAuthProvider.credential(user.email!, currentPassword)
      await reauthenticateWithCredential(user, credential)
      await updateEmail(user, newEmail)
      return true
    } catch (error) {
      console.log(error)
      return false
    }
  }

  const savePrivacy = async (privacy: {
    profileVisibility: string
    postVisibility: string
    commentPermission: string
    messagePermission: string
  }) => {
    if (!auth) return false
    const currentUser = auth.currentUser
    if (!currentUser) return false

    try {
      const userRef = doc(db, 'users', currentUser.uid)
      await setDoc(userRef, { privacy }, { merge: true })
      return true
    } catch (error) {
      console.log(error)
      return false
    }
  }

  const loadPrivacy = async () => {
    if (!auth) return
    const currentUser = auth.currentUser
    if (!currentUser) return null

    const snap = await getDoc(doc(db, 'users', currentUser.uid))
    if (!snap.exists()) return null

    return snap.data().privacy
  }

  return {
    auth: auth!,
    user,
    logout,
    changePassword,
    changeEmail,
    savePrivacy,
    loadPrivacy
  }
}
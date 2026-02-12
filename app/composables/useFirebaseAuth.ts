import { getAuth, onAuthStateChanged, type Auth, type User, signOut } from 'firebase/auth'
import { ref } from 'vue'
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

  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser
  })

  const logout = async () => {
    if (!auth) return
    await signOut(auth!)
    user.value = null
  }


  return {
    auth: auth!,
    user,
    logout
  }
}

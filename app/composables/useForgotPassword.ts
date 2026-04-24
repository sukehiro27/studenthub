// composables/useForgotPassword.ts
import { getAuth, sendPasswordResetEmail } from 'firebase/auth'

export function useForgotPassword() {
  const sendResetEmail = async (email: string) => {
    if (!email.trim()) return { success: false, error: 'Please enter your email.' }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      return { success: false, error: 'Invalid email address.' }
    }

    try {
      const auth = getAuth()
      await sendPasswordResetEmail(auth, email.trim())
      return { success: true }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'code' in err) {
        const code = (err as { code: string }).code
        if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
          return { success: false, error: 'No account found with that email.' }
        }
        if (code === 'auth/invalid-email') {
          return { success: false, error: 'Invalid email address.' }
        }
        if (code === 'auth/too-many-requests') {
          return { success: false, error: 'Too many attempts. Try again later.' }
        }
      }
      return { success: false, error: 'Something went wrong. Try again.' }
    }
  }

  return { sendResetEmail }
}
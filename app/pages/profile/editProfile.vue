<template>
  <div>
    <header>
      <h1 class="text-center font-bold text-2xl p-4">Edit Profile</h1>
    </header>

    <div class="flex flex-col items-center gap-3 w-full p-6">

      <!-- Profile Picture -->
      <div class="flex flex-col items-center gap-2">
        <div class="relative w-24 h-24 cursor-pointer" @click="triggerAvatarUpload">
          <UAvatar :src="avatarPreview || user?.photoURL || ''" :alt="firstname" class="w-24 h-24" size="3xl" />
          <div class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 hover:opacity-100 transition-opacity">
            <UIcon name="i-lucide-camera" class="text-white w-7 h-7" />
          </div>
        </div>
        <p class="text-sm text-gray-400">Tap to change photo</p>
        <input ref="avatarInput" type="file" accept="image/*" class="hidden" @change="onAvatarSelected">
      </div>

      <div class="flex-1">
        <h1 class="text-md font-semibold">Firstname</h1>
        <UInput v-model="firstname" class="w-91.5" color="secondary" style="border-radius: 10px;" />
      </div>

      <div class="flex-1">
        <h1 class="text-md font-semibold">Lastname</h1>
        <UInput v-model="lastname" class="w-91.5" color="secondary" style="border-radius: 10px;" />
      </div>

      <div class="flex-1">
        <h1 class="text-md font-semibold">Bio</h1>
        <UTextarea v-model="bio" class="w-91.5" color="secondary" placeholder="Write something about yourself" />
      </div>

      <UButton class="w-91.5 rounded-full flex justify-center bg-blue-500 hover:bg-blue-600" :loading="saving" :disabled="saving" @click="saveProfile">Save</UButton>
      <UButton class="w-91.5 rounded-full flex justify-center bg-red-500 hover:bg-red-600" @click="goBack">Cancel</UButton>
    </div>

    <!-- Auto-post caption modal -->
    <USlideover side="bottom" :open="showPostModal" @close="showPostModal = false">
      <template #header>
        <div class="flex items-center justify-center py-2 relative">
          <h2 class="text-lg font-bold text-center">Share your new profile photo</h2>
          <UButton class="absolute top-0 right-0 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="skipPost">
            <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-5 h-5" />
          </UButton>
        </div>
      </template>
      <template #body>
        <div class="flex items-center gap-3 mb-4">
          <img :src="avatarPreview || ''" class="w-16 h-16 rounded-full object-cover border-2 border-blue-400">
          <div>
            <p class="font-semibold text-gray-800 dark:text-white">{{ firstname }} {{ lastname }}</p>
            <p class="text-sm text-gray-400">updated their profile picture</p>
          </div>
        </div>
        <UTextarea v-model="postCaption" placeholder="Say something about your new photo... (optional)" :rows="4" class="w-full mb-4" color="secondary" />
        <div class="flex gap-4 mb-5 px-1">
          <label v-for="opt in ['public','friends','private']" :key="opt" class="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300 capitalize cursor-pointer">
            <input v-model="postPrivacy" type="radio" :value="opt" class="accent-blue-500">
            {{ opt }}
          </label>
        </div>
        <div class="flex gap-3">
          <UButton class="flex-1 h-10 rounded-full bg-blue-500 text-white font-semibold hover:bg-blue-600" :loading="posting" @click="submitPost">Post</UButton>
          <UButton class="flex-1 h-10 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-white font-semibold hover:bg-gray-300" @click="skipPost">Skip</UButton>
        </div>
      </template>
    </USlideover>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFirebaseAuth } from '~/composables/useFirebaseAuth'
import { updateProfile } from 'firebase/auth'
import { db } from '~/composables/usefirebase'
import { doc, getDoc, getDocs, updateDoc, collection, query, where, writeBatch, addDoc, serverTimestamp } from 'firebase/firestore'
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'

const { user } = useFirebaseAuth()
const router = useRouter()
const saving = ref(false)
const goBack = () => router.back()

const firstname = ref('')
const lastname = ref('')
const bio = ref('')

const avatarInput = ref<HTMLInputElement | null>(null)
const avatarPreview = ref<string | null>(null)
const avatarFile = ref<File | null>(null)

const showPostModal = ref(false)
const postCaption = ref('')
const postPrivacy = ref<'public' | 'friends' | 'private'>('public')
const posting = ref(false)
const uploadedPhotoURL = ref('')

const triggerAvatarUpload = () => avatarInput.value?.click()

const onAvatarSelected = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
}

onMounted(async () => {
  if (!user.value) return
  const docSnap = await getDoc(doc(db, 'users', user.value.uid))
  if (docSnap.exists()) {
    const data = docSnap.data()
    const parts = (data.displayName || '').split(' ')
    firstname.value = parts[0] || ''
    lastname.value = parts.slice(1).join(' ')
    bio.value = data.bio || ''
  }
})

const saveProfile = async () => {
  if (!user.value) return
  saving.value = true
  try {
    const newDisplayName = `${firstname.value} ${lastname.value}`.trim()
    let newPhotoURL = user.value.photoURL || ''

    if (avatarFile.value) {
      const storage = getStorage()
      const aRef = storageRef(storage, `avatars/${user.value.uid}`)
      await uploadBytes(aRef, avatarFile.value)
      newPhotoURL = await getDownloadURL(aRef)
      uploadedPhotoURL.value = newPhotoURL
    }

    await updateDoc(doc(db, 'users', user.value.uid), {
      displayName: newDisplayName,
      displayName_lowercase: firstname.value.toLowerCase(),
      bio: bio.value,
      photoURL: newPhotoURL,
    })
    await updateProfile(user.value, { displayName: newDisplayName, photoURL: newPhotoURL })

    const postsSnap = await getDocs(query(collection(db, 'posts'), where('userId', '==', user.value.uid)))
    const batch = writeBatch(db)
    postsSnap.docs.forEach(d => batch.update(doc(db, 'posts', d.id), { name: newDisplayName, avatar: newPhotoURL }))
    await batch.commit()

    const commentsSnap = await getDocs(query(collection(db, 'comments'), where('userId', '==', user.value.uid)))
    if (commentsSnap.docs.length > 0) {
      const cb = writeBatch(db)
      commentsSnap.docs.forEach(d => cb.update(doc(db, 'comments', d.id), { name: newDisplayName, avatar: newPhotoURL }))
      await cb.commit()
    }

    if (avatarFile.value) {
      showPostModal.value = true
    } else {
      router.back()
    }
  } finally {
    saving.value = false
  }
}

const submitPost = async () => {
  if (!user.value) return
  posting.value = true
  try {
    const newDisplayName = `${firstname.value} ${lastname.value}`.trim()
    await addDoc(collection(db, 'posts'), {
      userId: user.value.uid,
      name: newDisplayName || user.value.displayName || '',
      avatar: uploadedPhotoURL.value,
      content: postCaption.value || '',
      likes: 0,
      likedBy: [],
      shares: 0,
      privacy: postPrivacy.value,
      mediaUrl: uploadedPhotoURL.value,
      mediaType: 'image',
      postType: 'profile_picture',
      createdAt: serverTimestamp(),
    })
    showPostModal.value = false
    router.back()
  } finally {
    posting.value = false
  }
}

const skipPost = () => {
  showPostModal.value = false
  router.back()
}
</script>
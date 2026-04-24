<template>
  <div>
    <header>
      <h1 class="text-center font-bold text-2xl p-4">Edit Profile</h1>
    </header>

    <div class="flex flex-col items-center gap-3 w-full p-6">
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

      <UButton class="w-91.5 rounded-full flex justify-center bg-blue-500 hover:bg-gray-200 dark:hover:bg-gray-800" @click="saveProfile">Save</UButton>
      <UButton class="w-91.5 rounded-full flex justify-center bg-red-500 hover:bg-gray-300 dark:hover:bg-gray-600" @click="goBack">Cancel</UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFirebaseAuth } from '~/composables/useFirebaseAuth'
import { updateProfile } from 'firebase/auth'
import { db } from '~/composables/usefirebase'
import { doc, getDoc, getDocs, updateDoc, collection, query, where, writeBatch, } from 'firebase/firestore'

const { user } = useFirebaseAuth()

const router = useRouter()


const goBack = () => {
  router.back()
}

const firstname = ref('')
const lastname = ref('')
const bio = ref('')

onMounted(async () => {
  if (!user.value) return

  const docRef = doc(db, 'users', user.value.uid)
  const docSnap = await getDoc(docRef)

  if (docSnap.exists()) {

    const data = docSnap.data()

    const displayName = data.displayName || ''
    const parts = displayName.split(' ')

    firstname.value = parts[0] || ''
    lastname.value = parts.sliced(1).join(' ')
    bio.value = data.bio || ''
  }
})

const saveProfile = async () => {
  if (!user.value) return

  const newDisplayName = `${firstname.value} ${lastname.value}`

  await updateDoc(doc(db, 'users', user.value.uid), {
    displayName: `${firstname.value} ${lastname.value}`,
    displayName_lowercase: `${firstname.value.toLowerCase()}`,
    bio: bio.value
  })

  await updateProfile(user.value, {
    displayName: newDisplayName
  })
  
  const postsQuery = query(collection(db, 'posts'), where('userId', '==', user.value.uid))
  const postsSnap = await getDocs(postsQuery)
  const batch = writeBatch(db)

  postsSnap.docs.forEach(postDoc => {
    batch.update(doc(db, "posts", postDoc.id), {
      name: newDisplayName
    })
  })

  await batch.commit()

  router.back()
}

</script>
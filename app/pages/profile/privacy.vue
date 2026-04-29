<template>
  <div>
    <header>
      <h1 class="text-center font-bold text-xl p-4">Privacy</h1>
      <UButton icon="i-lucide-arrow-left" class="bg-transparent absolute top-1.5 left-0 text-gray-900 active:bg-white/50 p-4" @click="goBack" />
    </header>

    <UContainer>
      <div>
        <UAccordion :items="items">
          <template #profile>
            <div>
              <p class="mb-2">Profile Visibility</p>
  
              <select v-model="privacy.profileVisibility">
                <option value="public">Public</option>
                <option value="private">Private</option>
                <option value="friends">Friends Only</option>
              </select>
            </div>
          </template>
  
          <template #post>
            <div>
              <p class="mb-2">Post Visibility</p>
  
              <select v-model="privacy.postVisibility">
                <option value="public">Public</option>
                <option value="private">Private</option>
                <option value="friends">Friends Only</option>
              </select>
            </div>
          </template>
  
          <template #comment>
            <div>
              <p class="mb-2">Who can comment?</p>
  
              <select v-model="privacy.commentPermission">
                <option value="everyone">Everyone</option>
                <option value="friends">Friends Only</option>
                <option value="noone">No one</option>
              </select>
            </div>
          </template>
  
          <template #message>
            <div>
              <p class="mb-2">Who can message?</p>
  
              <select v-model="privacy.messagePermission">
                <option value="everyone">Everyone</option>
                <option value="friends">Friends Only</option>
                <option value="noone">No one</option>
              </select>
            </div>
          </template>
        </UAccordion>
  
        <UButton class="mt-5 w-full bg-blue-500 flex justify-center" @click="save">Save</UButton>
      </div>
    </UContainer>
  </div>
</template>

<script setup lang="ts">
import {  useRouter } from 'vue-router'
import type { AccordionItem } from '@nuxt/ui'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'

const router = useRouter()


const goBack = () => {
  router.back()
}

const { savePrivacy, loadPrivacy } = useFirebaseAuth()

const privacy = ref ({
  profileVisibility: "public",
  postVisibility: "public",
  commentPermission: "everyone",
  messagePermission: "everyone"
})

const items = ref<AccordionItem[]>([
  {
    label: "Profile privacy",
    icon: "i-lucide-user",
    slot: "profile"
  },
  {
    label: 'Post privacy',
    icon: 'i-lucide-image',
    slot: 'post'
  },
  {
    label: 'Comment privacy',
    icon: 'i-lucide-message-square',
    slot: 'comment'
  },
  {
    label: 'Message privacy',
    icon: 'i-lucide-mail',
    slot: 'message'
  }
])

const save = async () => {
  await savePrivacy(privacy.value)
  alert("Privacy save")
  router.back()
}

onMounted(async () => {
    const data = await loadPrivacy()
    
    if (data) {
      privacy.value = data
    }
  })
</script>
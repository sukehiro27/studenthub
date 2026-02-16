<template>
  <div class="flex gap-2 overflow-x-auto">
    <div v-if="followersLoading" class="text-gray-400 p-2">Loading followers...</div>
    <div v-else-if="followersError" class="text-red-500 p-2">{{ followersError }}</div>
    <div v-else>
      <div v-for="f in followers" :key="f.uid" class="flex flex-col items-center mx-2">
        <UAvatar :alt="f.name" :src="f.avatar" class="w-10 h-10 cursor-pointer" @click="goToProfile(f.uid)" />
        <span class="text-xs truncate w-16 text-center">{{ f.name }}</span>
        <UButton v-if="!f.isFollowedBack" size="xs" color="primary" class="mt-1" @click="followBack(f.uid)">Follow Back</UButton>
        <span v-else class="text-green-500 text-xs mt-1">Following</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFollowersWithFollowBack } from '@/composables/useFollowersWithFollowBack'
import { useRouter } from 'vue-router'

const { followers, loading: followersLoading, error: followersError, fetchFollowers, followBack } = useFollowersWithFollowBack()
const router = useRouter()

const goToProfile = (uid: string) => {
  router.push(`/profile/${uid}`)
}

onMounted(() => {
  fetchFollowers()
})
</script>

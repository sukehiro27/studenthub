<template>
  <!-- Fullscreen overlay -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="modelValue"
        :class="['fixed z-50 bg-black flex flex-col', isFullscreen ? 'inset-0' : 'inset-10 rounded-lg']"
        @click.self="close"
      >
        <!-- Header -->
        <div class="flex items-center gap-3 px-4 py-3 bg-gradient-to-b from-black/70 to-transparent absolute top-0 left-0 w-full z-10">
          <img
            v-if="avatar"
            :src="avatar"
            class="w-9 h-9 rounded-full object-cover border border-white/30 cursor-pointer"
            @click="onAvatarClick"
          >
          <div class="flex-1">
            <p v-if="userName" class="text-white text-sm font-semibold leading-tight">{{ userName }}</p>
            <p v-if="caption" class="text-white/70 text-xs leading-tight line-clamp-1">{{ caption }}</p>
          </div>
          <button class="text-white p-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors" @click="close">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Media content -->
        <div class="flex-1 flex items-center justify-center" @click.self="close">
          <img
            v-if="type === 'image'"
            :src="src"
            class="sm:max-w-150 max-w-full max-h-full object-contain select-none cursor-pointer"
            draggable="false"
            @click="isFullscreen = !isFullscreen"
          >
          <video
            v-else-if="type === 'video'"
            :src="src"
            controls
            autoplay
            class="sm:max-w-150 max-w-full max-h-full cursor-pointer"
            @click="isFullscreen = !isFullscreen; $event.stopPropagation()"
          />
        </div>

        <!-- Caption footer -->
        <div v-if="caption" class="absolute bottom-10 left-0 w-full px-4 py-4 bg-gradient-to-t to-transparent">
          <p class="text-white text-sm">{{ caption }}</p>
        </div>

        <!-- Action buttons footer -->
        <div class="absolute bottom-0 left-0 w-full px-4 py-2 bg-black/70 flex items-center justify-around">
          <button class="text-white p-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors flex items-center gap-2" @click="onLike">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span>Like</span>
          </button>
          <button class="text-white p-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors flex items-center gap-2" @click="onComment">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span>Comment</span>
          </button>
          <button class="text-white p-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors flex items-center gap-2" @click="onShare">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
            </svg>
            <span>Share</span>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { watch, onMounted, onUnmounted, ref } from 'vue'

const { modelValue, src, type, avatar, userName, caption } = defineProps<{
  modelValue: boolean
  src: string
  type: 'image' | 'video'
  avatar: string
  userName: string
  caption: string
}>()

const isFullscreen = ref(false)

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  'avatar-click': []
  'like': []
  'comment': []
  'share': []
}>()

const close = () => {
  isFullscreen.value = false
  emit('update:modelValue', false)
}
const onAvatarClick = () => {
  close()
  emit('avatar-click')
}

const onLike = () => {
  emit('like')
  close()
}

const onComment = () => {
  emit('comment')
  close()
}

const onShare = () => {
  emit('share')
  close()
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') close()
}

// Only lock scroll when viewer is actually open
watch(() => modelValue, (val) => {
  document.body.style.overflow = val ? 'hidden' : ''
}, { immediate: true })

onMounted(() => {
  document.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
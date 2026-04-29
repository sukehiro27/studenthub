<template>
  <div class="garden-section mx-4 my-4 rounded-2xl overflow-hidden relative">
    <!-- Background -->
    <div class="garden-bg absolute inset-0" />

    <!-- Header -->
    <div class="relative z-10 px-5 pt-5 pb-2 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-lg">🌿</span>
        <span class="garden-title text-sm font-bold tracking-widest uppercase text-emerald-800 dark:text-emerald-300">
          Digital Greenhouse
        </span>
      </div>
      <div v-if="garden" class="flex items-center gap-1 bg-white/60 dark:bg-black/30 backdrop-blur-sm rounded-full px-3 py-1">
        <span class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{{ garden.growthPoints }} pts</span>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="relative z-10 flex justify-center items-center h-40">
      <div class="animate-spin text-3xl">🌱</div>
    </div>

    <div v-else-if="garden" class="relative z-10 px-5 pb-5">
      <!-- Plant Display -->
      <div class="flex flex-col items-center py-4">
        <!-- Ground/Pot -->
        <div class="plant-container relative flex flex-col items-center">
          <!-- Animated Plant -->
          <div class="plant-emoji text-7xl select-none transition-all duration-700" :class="[plantAnimClass, isWatering ? 'watering-anim' : '']">
            {{ currentStage.emoji }}
          </div>

          <!-- Water drops animation -->
          <div v-if="isWatering" class="water-drops absolute -top-4 left-1/2 -translate-x-1/2">
            <span v-for="i in 5" :key="i" class="drop" :style="`--i: ${i}`">💧</span>
          </div>

          <!-- Stage label -->
          <div class="mt-2 text-center">
            <span class="text-sm font-bold text-emerald-800 dark:text-emerald-200">{{ currentStage.name }}</span>
            <p class="text-xs text-emerald-600 dark:text-emerald-400 italic">{{ currentStage.description }}</p>
          </div>
        </div>

        <!-- Progress bar to next stage -->
        <div v-if="nextStagePoints !== null" class="w-full mt-4">
          <div class="flex justify-between text-xs text-emerald-700 dark:text-emerald-400 mb-1">
            <span>Growth</span>
            <span>{{ garden.growthPoints }} / {{ nextStagePoints }}</span>
          </div>
          <div class="h-2 bg-white/40 dark:bg-black/20 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full transition-all duration-700"
              :style="`width: ${progressPercent}%`"
            />
          </div>
          <p class="text-xs text-center mt-1 text-emerald-600 dark:text-emerald-400">
            {{ nextStagePoints - garden.growthPoints }} pts to {{ nextStageName }}
          </p>
        </div>
        <div v-else class="mt-3 text-xs text-center text-emerald-700 dark:text-emerald-300 font-semibold">
          🌸 Maximum bloom achieved!
        </div>
      </div>

      <!-- Stats row -->
      <div class="grid grid-cols-3 gap-2 mt-1">
        <div class="stat-card bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-xl p-2 text-center">
          <span class="text-base">💧</span>
          <p class="text-xs font-bold text-emerald-800 dark:text-emerald-200 mt-0.5">{{ garden.totalWaters }}</p>
          <p class="text-[10px] text-emerald-600 dark:text-emerald-400">Waters</p>
        </div>
        <div class="stat-card bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-xl p-2 text-center">
          <span class="text-base">⏱️</span>
          <p class="text-xs font-bold text-emerald-800 dark:text-emerald-200 mt-0.5">{{ garden.sessionMinutes }}</p>
          <p class="text-[10px] text-emerald-600 dark:text-emerald-400">Minutes</p>
        </div>
        <div class="stat-card bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-xl p-2 text-center">
          <span class="text-base">📊</span>
          <p class="text-xs font-bold text-emerald-800 dark:text-emerald-200 mt-0.5">{{ stageLabel }}</p>
          <p class="text-[10px] text-emerald-600 dark:text-emerald-400">Stage {{ garden.plantStage + 1 }}/6</p>
        </div>
      </div>

      <!-- Water Button (only for visitors, not own profile) -->
      <div v-if="!isOwnProfile && currentUserId" class="mt-4">
        <button
          :disabled="alreadyWatered || waterCooldown"
          class="water-btn w-full py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2"
          :class="[
            alreadyWatered
              ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-white shadow-md hover:shadow-lg active:scale-95'
          ]"
          @click="handleWater"
        >
          <span>{{ alreadyWatered ? '✅' : '💧' }}</span>
          <span>{{ alreadyWatered ? 'Nadilig mo na ngayon' : 'Diligan ang halaman' }}</span>
        </button>
        <p v-if="waterMessage" class="text-xs text-center mt-1 text-emerald-600 dark:text-emerald-400 animate-fade-in">
          {{ waterMessage }}
        </p>
      </div>

      <!-- Own profile hint -->
      <div v-else-if="isOwnProfile" class="mt-3 text-center">
        <p class="text-xs text-emerald-600 dark:text-emerald-400 italic">
          Ang iyong halaman ay lumalaki habang nag-a-active ka 🌱
        </p>
      </div>

      <!-- Last active -->
      <div v-if="garden.lastActive" class="mt-3 text-center">
        <p class="text-[10px] text-emerald-500 dark:text-emerald-500">
          Huling aktibo: {{ formatTime(garden.lastActive) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGarden, PLANT_STAGES } from '@/composables/useGarden'

const props = defineProps<{
  profileUserId: string
  currentUserId: string | null
  isOwnProfile: boolean
}>()

const emit = defineEmits<{
  watered: [ownerId: string]
}>()

const { garden, loading, subscribeToGarden, waterGarden, hasWateredToday, getNextStagePoints, initGarden } = useGarden()

const isWatering = ref(false)
const waterCooldown = ref(false)
const waterMessage = ref('')
let unsubscribe: (() => void) | null = null

onMounted(async () => {
  await initGarden(props.profileUserId)
  unsubscribe = subscribeToGarden(props.profileUserId, () => {})
})

onUnmounted(() => {
  unsubscribe?.()
})

const currentStage = computed(() => {
  if (!garden.value) return PLANT_STAGES[0]!
  return PLANT_STAGES[garden.value.plantStage] ?? PLANT_STAGES[0]!
})

const nextStagePoints = computed(() => {
  if (!garden.value) return null
  return getNextStagePoints(garden.value.growthPoints)
})

const nextStageName = computed(() => {
  if (!garden.value) return ''
  const nextIdx = garden.value.plantStage + 1
  return PLANT_STAGES[nextIdx]?.name || ''
})

const progressPercent = computed(() => {
  if (!garden.value || nextStagePoints.value === null) return 100
  const currentStageData = PLANT_STAGES[garden.value.plantStage]
  const prevPoints = currentStageData?.minPoints ?? 0
  const range = nextStagePoints.value - prevPoints
  const current = garden.value.growthPoints - prevPoints
  return Math.min(100, Math.max(0, (current / range) * 100))
})

const stageLabel = computed(() => currentStage.value?.name ?? '')

const plantAnimClass = computed(() => {
  const stage = garden.value?.plantStage || 0
  return stage >= 5 ? 'sway-anim' : stage >= 3 ? 'gentle-sway' : ''
})

const alreadyWatered = computed(() => {
  if (!props.currentUserId) return false
  return hasWateredToday(garden.value, props.currentUserId)
})

const handleWater = async () => {
  if (!props.currentUserId || alreadyWatered.value || waterCooldown.value) return

  isWatering.value = true
  waterCooldown.value = true

  const success = await waterGarden(props.profileUserId, props.currentUserId, '')

  if (success) {
    waterMessage.value = '+20 growth points! Salamat sa pagdilig! 💚'
    emit('watered', props.profileUserId)
  } else {
    waterMessage.value = 'Nadilig mo na ito ngayon!'
  }

  setTimeout(() => {
    isWatering.value = false
  }, 2000)

  setTimeout(() => {
    waterMessage.value = ''
    waterCooldown.value = false
  }, 3000)
}

const formatTime = (date: Date): string => {
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (diff < 60) return 'Kaaalis lang'
  if (diff < 3600) return `${Math.floor(diff / 60)} minuto ang nakalipas`
  if (diff < 86400) return `${Math.floor(diff / 3600)} oras ang nakalipas`
  return `${Math.floor(diff / 86400)} araw ang nakalipas`
}
</script>

<style scoped>
.garden-section {
  border: 1px solid rgba(134, 239, 172, 0.3);
  box-shadow: 0 4px 24px rgba(52, 211, 153, 0.1);
}

.garden-bg {
  background: linear-gradient(
    135deg,
    rgba(209, 250, 229, 0.9) 0%,
    rgba(167, 243, 208, 0.85) 40%,
    rgba(196, 241, 211, 0.9) 100%
  );
}

@media (prefers-color-scheme: dark) {
  .garden-bg {
    background: linear-gradient(
      135deg,
      rgba(6, 78, 59, 0.7) 0%,
      rgba(4, 120, 87, 0.6) 40%,
      rgba(5, 46, 22, 0.8) 100%
    );
  }
}

.dark .garden-bg {
  background: linear-gradient(
    135deg,
    rgba(6, 78, 59, 0.7) 0%,
    rgba(4, 120, 87, 0.6) 40%,
    rgba(5, 46, 22, 0.8) 100%
  );
}

.plant-emoji {
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15));
  transition: transform 0.3s ease;
}

.plant-emoji:hover {
  transform: scale(1.05);
}

@keyframes gentleSway {
  0%, 100% { transform: rotate(-2deg) scale(1); }
  50% { transform: rotate(2deg) scale(1.02); }
}

@keyframes sway {
  0%, 100% { transform: rotate(-4deg) scale(1); }
  25% { transform: rotate(2deg) scale(1.03); }
  75% { transform: rotate(-2deg) scale(1.01); }
}

.gentle-sway { animation: gentleSway 3s ease-in-out infinite; }
.sway-anim   { animation: sway 2.5s ease-in-out infinite; }

@keyframes waterDrop {
  0%   { transform: translateY(0) translateX(var(--tx, 0px)) scale(1); opacity: 1; }
  100% { transform: translateY(60px) translateX(var(--tx, 0px)) scale(0.4); opacity: 0; }
}

.water-drops {
  pointer-events: none;
}

.drop {
  position: absolute;
  font-size: 14px;
  animation: waterDrop 0.8s ease-in forwards infinite;
  animation-delay: calc(var(--i) * 0.15s);
  left: calc(var(--i) * 12px - 30px);
}

@keyframes wateringBounce {
  0%, 100% { transform: translateY(0); }
  30% { transform: translateY(-8px) scale(1.1); }
  60% { transform: translateY(3px); }
}

.watering-anim {
  animation: wateringBounce 0.6s ease-in-out !important;
}

.stat-card {
  transition: transform 0.2s ease;
}
.stat-card:hover {
  transform: translateY(-1px);
}

.water-btn {
  letter-spacing: 0.02em;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.4s ease forwards;
}
</style>
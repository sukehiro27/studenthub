import { ref } from 'vue'
import { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp, onSnapshot } from 'firebase/firestore'
import { db } from '@/composables/usefirebase'

export interface GardenData {
  growthPoints: number
  lastWatered: Date | null
  lastActive: Date | null
  wateredBy: string[]  // array of userIds who watered today
  totalWaters: number
  plantStage: number   // 0-5: seed, sprout, sapling, young, mature, blooming
  sessionMinutes: number
}

export const PLANT_STAGES = [
  { name: 'Seed',     minPoints: 0,    emoji: '🌱', description: 'Just planted' },
  { name: 'Sprout',   minPoints: 50,   emoji: '🌿', description: 'Starting to grow' },
  { name: 'Sapling',  minPoints: 150,  emoji: '🌾', description: 'Getting stronger' },
  { name: 'Young',    minPoints: 350,  emoji: '🌳', description: 'Growing nicely' },
  { name: 'Mature',   minPoints: 700,  emoji: '🌲', description: 'Fully grown' },
  { name: 'Blooming', minPoints: 1200, emoji: '🌸', description: 'In full bloom!' },
]

const getPlantStage = (points: number): number => {
  for (let i = PLANT_STAGES.length - 1; i >= 0; i--) {
    if (points >= (PLANT_STAGES[i]?.minPoints ?? 0)) return i
  }
  return 0
}

export const useGarden = () => {
  const garden = ref<GardenData | null>(null)
  const loading = ref(false)
  let sessionInterval: ReturnType<typeof setInterval> | null = null

  const initGarden = async (userId: string): Promise<GardenData> => {
    const ref = doc(db, 'gardens', userId)
    const snap = await getDoc(ref)

    if (!snap.exists()) {
      const initial: GardenData = {
        growthPoints: 0,
        lastWatered: null,
        lastActive: new Date(),
        wateredBy: [],
        totalWaters: 0,
        plantStage: 0,
        sessionMinutes: 0,
      }
      await setDoc(ref, {
        ...initial,
        lastActive: serverTimestamp(),
        lastWatered: null,
      })
      return initial
    }

    const data = snap.data()
    return {
      growthPoints: data.growthPoints || 0,
      lastWatered: data.lastWatered?.toDate() || null,
      lastActive: data.lastActive?.toDate() || null,
      wateredBy: data.wateredBy || [],
      totalWaters: data.totalWaters || 0,
      plantStage: getPlantStage(data.growthPoints || 0),
      sessionMinutes: data.sessionMinutes || 0,
    }
  }

  const fetchGarden = async (userId: string) => {
    loading.value = true
    try {
      garden.value = await initGarden(userId)
    } finally {
      loading.value = false
    }
  }

  const subscribeToGarden = (userId: string, callback: (g: GardenData) => void) => {
    const gardenRef = doc(db, 'gardens', userId)
    return onSnapshot(gardenRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        const g: GardenData = {
          growthPoints: data.growthPoints || 0,
          lastWatered: data.lastWatered?.toDate() || null,
          lastActive: data.lastActive?.toDate() || null,
          wateredBy: data.wateredBy || [],
          totalWaters: data.totalWaters || 0,
          plantStage: getPlantStage(data.growthPoints || 0),
          sessionMinutes: data.sessionMinutes || 0,
        }
        garden.value = g
        callback(g)
      }
    })
  }

  // Called when user opens the site — adds activity points
  const startSession = async (userId: string) => {
    const gardenRef = doc(db, 'gardens', userId)

    // +10 points just for opening the site
    await updateDoc(gardenRef, {
      growthPoints: increment(10),
      lastActive: serverTimestamp(),
    }).catch(() => initGarden(userId).then(() => startSession(userId)))

    // Every 5 minutes online = +5 points
    sessionInterval = setInterval(async () => {
      await updateDoc(gardenRef, {
        growthPoints: increment(5),
        sessionMinutes: increment(5),
        lastActive: serverTimestamp(),
      })
    }, 5 * 60 * 1000)
  }

  const endSession = () => {
    if (sessionInterval) {
      clearInterval(sessionInterval)
      sessionInterval = null
    }
  }

  // Called when user does something (post, like, comment)
  const addInteractionPoints = async (userId: string, points: number = 15) => {
    const gardenRef = doc(db, 'gardens', userId)
    await updateDoc(gardenRef, {
      growthPoints: increment(points),
      lastActive: serverTimestamp(),
    })
  }

  // Visitor waters the garden owner's plant
  const waterGarden = async (ownerId: string, visitorId: string, _visitorName: string): Promise<boolean> => {
    const gardenRef = doc(db, 'gardens', ownerId)
    const snap = await getDoc(gardenRef)
    if (!snap.exists()) return false

    const data = snap.data()
    const wateredBy: string[] = data.wateredBy || []

    // Check if visitor already watered today
    const today = new Date().toDateString()
    const lastWateredDate = data.lastWatered?.toDate()?.toDateString()

    // Reset wateredBy list if it's a new day
    const freshWateredBy = lastWateredDate !== today ? [] : wateredBy

    if (freshWateredBy.includes(visitorId)) return false // already watered today

    await updateDoc(gardenRef, {
      growthPoints: increment(20),  // watering gives +20 points to owner
      lastWatered: serverTimestamp(),
      wateredBy: [...freshWateredBy, visitorId],
      totalWaters: increment(1),
    })

    return true
  }

  const hasWateredToday = (g: GardenData | null, visitorId: string): boolean => {
    if (!g) return false
    const today = new Date().toDateString()
    const lastWateredDate = g.lastWatered?.toDateString()
    if (lastWateredDate !== today) return false
    return g.wateredBy.includes(visitorId)
  }

  const getNextStagePoints = (currentPoints: number): number | null => {
    const currentStage = getPlantStage(currentPoints)
    if (currentStage >= PLANT_STAGES.length - 1) return null
    return PLANT_STAGES[currentStage + 1]?.minPoints ?? null
  }

  return {
    garden,
    loading,
    initGarden,
    fetchGarden,
    subscribeToGarden,
    startSession,
    endSession,
    addInteractionPoints,
    waterGarden,
    hasWateredToday,
    getNextStagePoints,
    getPlantStage,
    PLANT_STAGES,
  }
}
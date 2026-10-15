<template>
  <div class="min-h-screen bg-white dark:bg-gray-900 pb-14">
    <!-- Header -->
    <header class="relative flex items-center justify-center p-4 border-b border-gray-100 dark:border-gray-800">
      <UButton
        icon="i-lucide-arrow-left"
        class="bg-transparent absolute top-1.5 left-0 text-gray-900 dark:text-white active:bg-gray-100 dark:active:bg-gray-800 p-4"
        @click="router.back()"
      />
      <h1 class="text-xl font-bold dark:text-white">Help & Support</h1>
    </header>

    <div class="px-5 pt-6 flex flex-col gap-4">

      <!-- Search (decorative / future use) -->
      <UInput
        v-model="searchTerm"
        placeholder="Search for help..."
        style="border-radius: 20px;"
        color="secondary"
        size="lg"
        icon="i-lucide-search"
      />

      <!-- Quick Links -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-5 pt-4 pb-2">Quick Help</h3>
        <div
          v-for="(link, i) in quickLinks"
          :key="link.label"
          class="flex items-center gap-3 px-5 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          :class="i < quickLinks.length - 1 ? 'border-b border-gray-100 dark:border-gray-700' : ''"
          @click="link.action"
        >
          <div class="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0">
            <UIcon :name="link.icon" class="w-4 h-4 text-blue-500" />
          </div>
          <div class="flex-1">
            <p class="text-sm font-semibold text-gray-800 dark:text-white">{{ link.label }}</p>
            <p class="text-xs text-gray-400 dark:text-gray-500">{{ link.desc }}</p>
          </div>
          <UIcon name="i-lucide-chevron-right" class="w-4 h-4 text-gray-300 dark:text-gray-600" />
        </div>
      </div>

      <!-- FAQ -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Frequently Asked Questions
        </h3>
        <div class="flex flex-col gap-2">
          <div
            v-for="faq in filteredFaqs"
            :key="faq.question"
            class="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden"
          >
            <button
              class="w-full flex items-center justify-between px-4 py-3 text-left bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              @click="toggleFaq(faq.question)"
            >
              <span class="text-sm font-medium text-gray-800 dark:text-white pr-2">{{ faq.question }}</span>
              <UIcon
                :name="openFaq === faq.question ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                class="w-4 h-4 text-gray-400 flex-shrink-0 transition-transform"
              />
            </button>
            <div v-if="openFaq === faq.question" class="px-4 pb-4 pt-1 bg-white dark:bg-gray-900">
              <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{{ faq.answer }}</p>
            </div>
          </div>

          <p v-if="filteredFaqs.length === 0" class="text-sm text-gray-400 text-center py-4">
            No results for "{{ searchTerm }}"
          </p>
        </div>
      </div>

      <!-- Contact -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Still need help?</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Can't find what you're looking for? Send us a message and we'll get back to you.
        </p>
        <UButton
          class="w-full rounded-full bg-blue-500 hover:bg-blue-600 text-white font-semibold justify-center"
          icon="i-lucide-mail"
          @click="() => { showContactModal = true }"
        >
          Contact Support
        </UButton>
      </div>

    </div>

    <!-- Contact Modal -->
    <UModal :open="showContactModal" @close="showContactModal = false">
      <template #header>
        <h2 class="text-lg font-bold dark:text-white">Contact Support</h2>
      </template>
      <template #body>
        <div class="flex flex-col gap-4 p-2">
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Subject</p>
            <UInput v-model="contactSubject" style="border-radius: 12px;" color="secondary" placeholder="What's your concern?" size="lg" />
          </div>
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Message</p>
            <UTextarea v-model="contactMessage" color="secondary" placeholder="Describe your issue in detail..." :rows="5" />
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex gap-2 justify-end">
          <UButton variant="ghost" class="text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800" @click="() => { showContactModal = false }">Cancel</UButton>
          <UButton
            :disabled="!contactSubject.trim() || !contactMessage.trim() || sending"
            :loading="sending"
            class="bg-blue-500 hover:bg-blue-600 text-white rounded-full"
            @click="sendMessage"
          >
            Send
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- Toast feedback -->
    <div
      v-if="toastVisible"
      class="fixed bottom-20 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-medium px-5 py-3 rounded-full shadow-lg z-50 transition-all"
    >
      ✅ Message sent! We'll get back to you soon.
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchTerm = ref('')
const openFaq = ref<string | null>(null)
const showContactModal = ref(false)
const contactSubject = ref('')
const contactMessage = ref('')
const sending = ref(false)
const toastVisible = ref(false)

const toggleFaq = (question: string) => {
  openFaq.value = openFaq.value === question ? null : question
}

const quickLinks = [
  {
    icon: 'i-lucide-user',
    label: 'Account & Profile',
    desc: 'Edit your info, avatar, and password',
    action: () => router.push('/profile/editProfile'),
  },
  {
    icon: 'i-lucide-key',
    label: 'Privacy Settings',
    desc: 'Control who sees your posts',
    action: () => router.push('/profile/privacy'),
  },
  {
    icon: 'i-lucide-bell',
    label: 'Notifications',
    desc: 'Manage alerts and browser notifications',
    action: () => {},
  },
  {
    icon: 'i-lucide-shield',
    label: 'Report a Problem',
    desc: 'Let us know about bugs or abuse',
    action: () => { showContactModal.value = true },
  },
]

const faqs = [
  {
    question: 'How do I change my profile picture?',
    answer: 'Go to Settings → Edit Profile, then tap on your avatar to upload a new photo.',
  },
  {
    question: 'Who can see my posts?',
    answer: 'You can set each post to Public, Friends, or Private. You can also change your default in Settings → Privacy.',
  },
  {
    question: 'How do I delete a post?',
    answer: 'Tap the three-dot (⋯) menu on any of your posts and select Delete.',
  },
  {
    question: 'How do I start a group chat?',
    answer: 'Go to Messages, tap the group icon at the top right, add members, set a group name, and tap Create Group.',
  },
  {
    question: 'Why am I not receiving notifications?',
    answer: 'Make sure you\'ve allowed browser notifications when prompted. You can also re-enable them in your browser\'s site settings.',
  },
  {
    question: 'How do I block or unfriend someone?',
    answer: 'Visit their profile and tap the options menu to unfriend or block them.',
  },
  {
    question: 'Can I edit a post after publishing?',
    answer: 'Yes! Tap the three-dot menu on your post and select Edit to update the content or privacy setting.',
  },
]

const filteredFaqs = computed(() => {
  if (!searchTerm.value.trim()) return faqs
  const q = searchTerm.value.toLowerCase()
  return faqs.filter(f =>
    f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
  )
})

const sendMessage = async () => {
  sending.value = true
  // Replace with actual support email / Firestore write if needed
  await new Promise(resolve => setTimeout(resolve, 1200))
  sending.value = false
  showContactModal.value = false
  contactSubject.value = ''
  contactMessage.value = ''
  toastVisible.value = true
  setTimeout(() => { toastVisible.value = false }, 3000)
}
</script>
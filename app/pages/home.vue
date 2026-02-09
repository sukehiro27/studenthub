<template>
  <div>
    <NuxtPage />
    <div>
      <header class="p-4">
        <div>
          <NuxtLink to="/home">
            <h1 class="text-2xl text-center font-bold">StudentHub</h1>
          </NuxtLink>
          <UButton class="absolute top-4 right-4 bg-transparent active:bg-white/20" @click="openSearch = true">
            <UIcon name="i-lucide-search" class="text-gray-700 w-6 h-6" />
          </UButton>
          <div v-if="openSearch" class="backdrop-blur-sm pointer-events-auto transition-opacity duration-300 fixed inset-0 bg-white bg-opacity-50 z-40">
            <div class="relative w-full h-16 bg-white shadow-sm">
              <UButton class="absolute top-4.5 left-0 bg-transparent active:bg-gray-200" @click="openSearch = false">
                <UIcon name="i-lucide-arrow-left" class="text-gray-700 w-6 h-6" />
              </UButton>
              <div class="absolute top-0 left-6 p-4" @click.stop>
                <UInput placeholder="Search Student" style="border-radius: 20px;" class="w-90" color="secondary" size="xl" />
              </div>
            </div>
            <div class="relative">
              <p class="p-4 text-gray-400">Recent</p>
              <div class="flex items-center gap-2 p-3">
                <UAvatar :alt="user.name" :src="user.avatar" class="w-9 h-9" size="xl" />
                <UButton class="w-full text-left bg-transparent active:bg-gray-200 flex items-center" @click="selectUser(user)"><span class="text-gray-700">{{ user.name }}</span></UButton>
              </div>
            </div>
          </div>
          <USlideover side="left" :open="open" @close="open = false">
            <UButton class="absolute top-4 left-4 bg-transparent active:bg-white/20" @click="open = true">
              <UIcon name="i-lucide-send" class="text-gray-700 w-6 h-6" />
            </UButton>
            <template #header>
              <div>
                <h2 class="p-2 text-xl font-bold">Create New Post</h2>
                <UButton class="absolute top-5 right-4 bg-transparent active:bg-gray-200" @click="open = false">
                  <UIcon name="i-lucide-x" class="text-gray-700 w-6 h-6" />
                </UButton>
              </div>
            </template>
            <template #body>
              <placeholder class="w-full h-screen bg-gray-200 rounded-md animate-pulse mb-4" />
              <div class="flex items-center gap-3 p-0 pb-2">
                <UAvatar :alt="user.name" :src="user.avatar" class="w-9 h-9" size="xl" />
                <p class="text-gray-700">{{ user.name }}</p>
              </div>
              <UTextarea placeholder="Share your thoughts with the community!" :rows="12" class="w-full" color="secondary" />
              <UButton class="w-full mt-4 h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold bg-blue-500 text-white active:bg-blue-600"> Post</UButton>
              <p class="text-center text-sm text-gray-400 mt-2">Your post will be visible to all students on StudentHub.
              </p>
            </template>
          </USlideover>
        </div>
      </header>

      <div>
        <UContainer>
          <div>
            <p class="text-lg font-semibold p-2">Friends</p>
            <div class="flex pb-5 gap-5 overflow-x-auto flex-nowrap scrollbar-hide">
              <UAvatar v-for="(friend, index) in friends" :key="index" :alt="friend.name" :src="friend.avatar" :chip="{ inset: true }" class="w-20 h-20 shrink-0" size="3xl" />
            </div>
          </div>
        </UContainer>
        <USeparator type="solid" />

        <div class="bg-white rounded-lg shadow-md mb-4">
          <div class="flex items-center gap-3 p-4">
            <UAvatar class="w-12 h-12" size="2xl" :alt="'Your Avatar'" :src="'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434'" />
            <UButton class="w-full text-left text-gray-400 active:bg-white bg-white" @click="open = true">Share your knowledge...</UButton>
          </div>
        </div>

        <div v-for="post in posts" :key="post.id" class="bg-white rounded-lg shadow-md mb-4">
          <div class="flex items-center gap-3 p-4">
            <UAvatar class="w-12 h-12" size="2xl" :alt="post.name" :src="post.avatar" />
            <p class="text-md font-semibold text-gray-600">{{ post.name }}</p>
          </div>
          <div class="p-2">
            <p class="text-gray-700 mb-2">{{ post.content }}</p>
            <div class="flex items-center gap-0">
              <UButton class="bg-transparent active:bg-gray-200 flex items-center gap-1" @click="toggleLike(post)">
                <UIcon name="i-lucide-heart" class="w-5 h-5" :class="post.liked ? 'text-red-500 fill-red-500' : 'text-gray-700'" /><span class="text-gray-700">{{ post.likes }}</span>
              </UButton>
              <div>
                <USlideover side="bottom" :open="activePost === post.id" @close="activePost = null">
                  <UButton class="bg-transparent active:bg-gray-200" @click="activePost = post.id">
                    <UIcon name="i-lucide-message-square" class="text-gray-700 w-5 h-5" />
                    <span class="text-gray-700">{{ post.comments?.length || 0 }}</span>
                  </UButton>

                  <template #header>
                    <div class="flex items-center justify-center py-2">
                      <h2 class="text-xl font-bold text-center">Comments</h2>
                      <UButton class="absolute top-5.5 right-4 bg-transparent active:bg-gray-200" @click="activePost = null">
                        <UIcon name="i-lucide-x" class="text-gray-700 w-6 h-6" />
                      </UButton>
                    </div>
                  </template>

                  <template #body>
                    <div v-if="!post.comments || post.comments.length === 0" class="p-4">
                      <p class="text-center py-4">no comments yet</p>
                    </div>

                    <div>
                      <div v-for="(comment, index) in post.comments" :key="index" class="flex items-start gap-3 p-4 border-0">
                        <UAvatar class="w-8 h-8" size="xl" :alt="comment.name" :src="comment.avatar" />
                        <div>
                          <p class="text-sm font-semibold text-gray-600">{{ comment.name }}</p>
                          <p class="text-gray-700">{{ comment.text }}</p>
                        </div>
                      </div>

                      <div class="flex items-center gap-3 p-4 border-t-0 fixed bottom-0 left-0 w-full bg-white">
                          <UInput v-model="post.newComment" placeholder="Add a comment..." color="secondary" size="xl" style="border-radius: 20px;" class="w-full" @keyup.enter="addComment(post)" />
                        <UButton class="bg-transparent active:bg-gray-200" @click="addComment(post)">
                          <UIcon name="i-lucide-send" class="text-gray-700 w-6 h-6" />
                        </UButton>
                      </div>
                    </div>
                  </template>
                </USlideover>
              </div>
              <UButton class="bg-transparent active:bg-gray-200">
                <UIcon name="i-lucide-share" class="text-gray-700 w-5 h-5" />
              </UButton>
            </div>
          </div>
        </div>

        <div class="fixed bottom-0 left-0 w-full">
          <UFooter class="bg-white border-0 h-13">
            <div class="container mx-auto">
              <div class="flex justify-around items-center absolute bottom-2 left-0 w-full">
                <UButton to="/home" icon="i-lucide-home" :active="true" class="p-2 text-gray-700 bg-transparent active:bg-gray-200 focus:bg-gray-200" />
                <UButton icon="i-lucide-message-square" class="p-2 text-gray-700 bg-transparent active:bg-gray-200 focus:bg-gray-200" />
                <UButton icon="i-lucide-bell" class="p-2 text-gray-700 bg-transparent active:bg-gray-200 focus:bg-gray-200" />
                <UButton icon="i-lucide-user" class="p-2 text-gray-700 bg-transparent active:bg-gray-200 focus:bg-gray-200" />
              </div>
            </div>
          </UFooter>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
const openSearch = ref(false)

interface Friend {
  name: string
  avatar?: string
}

interface Comment {
  name: string
  avatar: string
  text: string
}

interface Post {
  id: number
  name: string
  avatar: string
  content: string
  liked: boolean
  likes: number
  comments?: Comment[]
  newComment?: string
}

const friends = ref<Friend[]>([
  { name: 'Kiraly Llanda' },
  { name: 'Maryanne Pablo' },
  { name: 'Alyhiah Llanda' },
  { name: 'Yami Sukehiro' },
  { name: 'Nathan Mandigma' },
  { name: 'Jerry Oaquiera' },
  { name: 'Jason Arandia' },
  { name: 'Terence Casimiro' }
])

const posts = ref<Post[]>([
  {
    id: 1,
    name: 'Maryanne Pablo',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'This is my first post on StudentHub! :)',
    liked: false,
    likes: 2,
    comments: [],
    newComment: ''
  },
  {
    id: 2,
    name: 'Alyhiah Llanda',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'Hello everyone! Excited to be here on StudentHub!',
    liked: false,
    likes: 5,
    comments: [],
    newComment: ''
  },
  {
    id: 3,
    name: 'Kiraly Llanda',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'I\'m loving the new features on StudentHub! Great job team!',
    liked: false,
    likes: 10,
    comments: [],
    newComment: ''
  },
  {
    id: 4,
    name: 'Yami Sukehiro',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'Does anyone have tips for acing the upcoming exams?',
    liked: false,
    likes: 3,
    comments: [],
    newComment: ''
  },
  {
    id: 5,
    name: 'Nathan Mandigma',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'Just finished a group project, feeling accomplished!',
    liked: false,
    likes: 8,
    comments: [],
    newComment: ''
  },
  {
    id: 6,
    name: 'Jerry Oaquiera',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'Can anyone recommend good study resources for our courses?',
    liked: false,
    likes: 4,
    comments: [],
    newComment: ''
  },
  {
    id: 7,
    name: 'Jason Arandia',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'Had a great day at the campus event! Met so many new people.',
    liked: false,
    likes: 6,
    comments: [],
    newComment: ''
  },
  {
    id: 8,
    name: 'Terence Casimiro',
    avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434',
    content: 'Looking for study buddies for the upcoming finals, anyone interested?',
    liked: false,
    likes: 7,
    comments: [],
    newComment: ''  
  }
])

const toggleLike = (post: { liked: boolean; likes: number }) => {
  post.liked = !post.liked
  post.likes += post.liked ? 1 : -1
}

console.log(friends)

watch(openSearch, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

const user = {
  name: 'Kiraly Llanda',
  avatar: 'https://scontent.fmnl32-1.fna.fbcdn.net/v/t39.30808-6/611759342_4284668155155391_9130551072756217147_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeEqVOhUqXx7D-uc0-qrTTiaFejcc2_veRwV6Nxzb-95HOgLZlvlvuDB10Lkh2SFz-CjfvpUHlZwyBTSQgIVA0Tz&_nc_ohc=VEXfdNam0vYQ7kNvwHaYuZu&_nc_oc=AdnkpOFTqYgn73Pv-TJBX6koPVRvmMR5c0q2caUw_82hqmT80gyxY5XEqX38BlA34EM&_nc_zt=23&_nc_ht=scontent.fmnl32-1.fna&_nc_gid=g7-fJELrrlsyGpsvAhOQ0g&oh=00_Aft1Yj62XbEL2XFOBpBTkrA9QHQxyIbxDWJtZCo0l-bkFw&oe=698E0434'
}

const selectUser = (user: Friend) => {
  console.log('Selected user:', user)
}

const addComment = (post: Post) => {
  if (post.newComment && post.newComment.trim() !== '') {
    post.comments = post.comments || []
    post.comments.push({
      name: user.name,
      avatar: user.avatar,
      text: post.newComment
    })
    post.newComment = ''
  }
}

const activePost = ref<number | null>(null)
</script>

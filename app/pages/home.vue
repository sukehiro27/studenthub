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
                  <UAvatar :alt="user?.displayName || ''" :src="user?.photoURL || ''" class="w-9 h-9" size="xl" />
                  <UButton class="w-full text-left bg-transparent active:bg-gray-200 flex items-center" @click="selectUser({name: user?.displayName || '', avatar: user?.photoURL || ''})"><span class="text-gray-700">{{ user?.displayName }}</span></UButton>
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
                  <UAvatar :alt="user?.displayName || ''" :src="user?.photoURL || ''" class="w-9 h-9" size="xl" />
                  <p class="text-gray-700">{{ user?.displayName }}</p>
                </div>
                <div>
                  <UTextarea v-model="newPost" placeholder="Share your thoughts with the community!" :rows="12" class="w-full" color="secondary" />
                  <UButton class="w-full mt-4 h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold bg-blue-500 text-white active:bg-blue-600 disabled:bg-gray-300 disabled:text-gray-500" :disabled="!newPost.trim()" @click="handleCreatePost">Post</UButton>
                  <p class="text-center text-sm text-gray-400 mt-2">Your post will be visible to all students on StudentHub.
                  </p>
                </div>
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
              <UAvatar class="w-12 h-12" size="2xl" :alt="user?.displayName || ''" :src="user?.photoURL || ''" />
              <UButton class="w-full text-left text-gray-400 active:bg-white bg-white" @click="open = true">Share your knowledge...</UButton>
            </div>
          </div>

          <div v-for="post in posts" :key="post.id" class="bg-white rounded-lg shadow-md mb-4">
            <div class="flex items-center gap-3 p-4">
              <UAvatar class="w-12 h-12" size="2xl" :alt="post.name" :src="post.avatar" />
              <div class="flex-1">
                <p class="text-md font-semibold text-gray-600">{{ post.name }}</p>
                <p class="text-sm text-gray-400">{{ formatPostTime(post.createdAt) }}</p>
              </div>

              <div>
                <UPopover>
                  <UButton icon="i-lucide-more-vertical" class="bg-transparent text-gray-700" />

                  <template #content>
                    <div v-if="post.userId === user?.uid" class="flex flex-col gap-2 p-2">
                      <UButton class="bg-transparent text-blue-600 hover:bg-blue-50 justify-start" icon="i-lucide-edit" @click="handleEdit(post)">Edit</UButton>
                      <UButton class="bg-transparent text-red-600 hover:bg-red-50 justify-start" icon="i-lucide-trash" @click="handleDelete(post)">Delete</UButton>
                    </div>
                  </template>
                </UPopover>
              </div>

            </div>
            <div class="p-2">
              <p v-if="editingPost?.id !== post.id" class="text-gray-700 mb-2 mx-3">{{ post.content }}</p>

              <div v-else class="flex flex-col gap 2">
                <UTextarea v-model="editedContent" :rows="3" color="secondary" />
                
                <div class="flex gap-2">
                  <UButton color="secondary" size="sm" @click="saveEdit">Save</UButton>
                  <UButton color="secondary" size="sm" @click="cancelEdit">Cancel</UButton>
                </div>
              </div>

              <div class="flex items-center gap-0">
                <UButton class="bg-transparent active:bg-gray-200 flex items-center gap-1" @click="toggleLike(post)">
                  <UIcon name="i-lucide-heart" class="w-5 h-5" :class="post.liked ? 'text-red-500 fill-red-500' : 'text-gray-700'" /><span class="text-gray-700">{{ post.likes }}</span>
                </UButton>
                <div>
                  <USlideover side="bottom" :open="activePost === post.id" @close="activePost = null">
                    <UButton class="bg-transparent active:bg-gray-200" @click="openComments(post)">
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
                      <div v-if="!post.comments || post.comments.length === 0" class="p-4 text-gray-400">
                        <p class="text-center py-4">no comments yet</p>
                      </div>

                      <div class="h-64">
                        <div v-for="comment in post.comments" :key="comment.id" class="flex items-start gap-3 p-4 border-0">
                          <UAvatar class="w-8 h-8" size="xl" :alt="comment.name" :src="comment.avatar" />
                          <div class="flex-1">
                            <p class="text-sm font-semibold text-gray-600">{{ comment.name }} <span class="text-xs text-gray-400">. {{ formatPostTime(comment.createdAt) }}</span></p>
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
                  <UButton to="/home" icon="i-lucide-home" :active="true" class="p-2 text-gray-700 bg-transparent active:bg-gray-200" />
                  <UButton icon="i-lucide-message-square" class="p-2 text-gray-700 bg-transparent active:bg-gray-200" />
                  <div>
                    <UChip :text="3" size="3xl" color="error">
                      <UButton icon="i-lucide-bell" class="p-2 text-gray-700 bg-transparent active:bg-gray-200" />
                    </UChip>
                  </div>
                  <div>
                    <USlideover side="right" :open="menu" @close="menu = false">
                      <UButton icon="i-lucide-user" class="p-2 text-gray-700 bg-transparent active:bg-gray-200" @click="menu = true" />
                      <template #header>
                        <div class="flex items-center justify-center py-2">
                          <h2 class="text-xl font-bold text-center">User Menu</h2>
                          <UButton class="absolute top-5.5 right-4 bg-transparent active:bg-gray-200" @click="menu = false">
                            <UIcon name="i-lucide-x" class="text-gray-700 w-6 h-6" />
                          </UButton>
                        </div>
                      </template>

                      <template #body>
                        <div class="flex flex-col items-center gap-2 p-4">
                          <UAvatar :alt="user?.displayName || ''" :src="user?.photoURL || ''" class="w-16 h-16 mb-2" size="3xl" />
                          <p class="text-gray-700 text-center text-xl mb-4"><span class="font-bold">{{ user?.displayName }}</span></p>
                        </div>
                        
                        <div class="p-4 flex flex-col items-start gap-3 w-full">
                          <UButton to="/profile" class="w-full bg-transparent text-lg text-semibold text-gray-700"><UIcon name="i-lucide-user" class="mr-2" />View Profile</UButton>
                          <UButton to="/settings" class="w-full bg-transparent text-lg text-semibold text-gray-700"><UIcon name="i-lucide-settings" class="mr-2" />Settings</UButton>
                          <div class="w-full flex justify-between">
                            <span class="mx-2.5 text-gray-700 text-lg text-semibold"><UIcon name="i-lucide-moon" class="mr-2" />Dark Mode</span>
                            <UColorModeSwitch color="secondary" size="lg"/>
                          </div>
                          <UButton to="/help" class="w-full bg-transparent text-lg text-semibold text-gray-700"><UIcon name="i-lucide-help-circle" class="mr-2" />Help & Support</UButton>
                          <UButton class="w-full bg-transparent text-lg text-semibold text-red-600" @click="handleLogout"><UIcon name="i-lucide-log-out" class="mr-2" />Logout</UButton>
                        </div>
                      </template>
                    </USlideover>
                  </div>
                </div>
              </div>
            </UFooter>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
  import { usePosts } from '@/composables/usePosts'

  const open = ref(false)
  const openSearch = ref(false)
  const newPost = ref('')
  const menu = ref(false)

  interface Friend {
    name: string
    avatar?: string
  }

  interface Comment {
    name: string
    avatar: string
    createdAt: Date
    text: string
  }

  interface Post {
    id: string
    userId: string
    name: string
    avatar: string
    content: string
    liked: boolean
    likes: number
    comments?: Comment[]
    newComment?: string
    createdAt: Date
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

  const handleCreatePost = async () => {
    if (!newPost.value.trim()) return;

    await createPost(user.value?.uid || '', user.value?.displayName || '', user.value?.photoURL || '', newPost.value);

    newPost.value = '';
    open.value = false;
  }

  const toggleLike = async (post: Post) => {
    if (!user.value?.uid) return;
    
    const incrementValue = post.liked ? -1 : 1

    post.liked = !post.liked
    post.likes += incrementValue

    await incrementLikes(post.id, incrementValue, user.value.uid);
  }

  console.log(friends)

  watch(openSearch, (newVal) => {
    if (newVal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  })

  const { user, logout } = useFirebaseAuth()

  watch(user, async (newUser) => {
    if (newUser?.uid) {
      await fetchPosts(newUser.uid)
    }
  }, { immediate: true })

  const router = useRouter()
  watch(user, (u) => {
    if (!u) {
      router.replace('/')
    }
 }, { immediate: true })

 const handleLogout = async () => {
    await logout()
  }

  const selectUser = (user: Friend) => {
    console.log('Selected user:', user)
  }

  const addComment = async (post: Post) => {
    if (!post.newComment?.trim()) return;

    await addCommentToPost(
      post.id,
      user.value?.displayName || '',
      user.value?.photoURL || '',
      post.newComment
    );

    post.newComment = '';
    post.comments = await fetchComments(post.id);
  }

  const activePost = ref<string | null>(null)

  const formatPostTime = (date: Date) => {
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diff < 5) return 'Just now'
    if (diff < 60) return `${diff} seconds ago`
    if (diff < 120) return '1 minute ago'
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`
    if (diff < 7200) return '1 hour ago'
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
    if (diff < 172800) return '1 day ago'
    if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`
    return date.toLocaleDateString()
  }

  const { posts, fetchPosts, createPost, incrementLikes, addCommentToPost, fetchComments, deletePost, updatePost } = usePosts()

  onMounted(async () => {
    if (user.value?.uid) {
      await fetchPosts(user.value.uid);
    } else {
    await fetchPosts("");
    }
  });

  const openComments = async (post: Post) => {
    activePost.value = post.id
    if (!post.comments) {
      post.comments = await fetchComments(post.id);
    }
  }

  const editingPost = ref<Post | null>(null)
  const editedContent = ref('')

  const handleEdit = (post: Post) => {
    editingPost.value = post
    editedContent.value = post.content
}

  const handleDelete = async (post: Post) => {
  if (!user.value) return;

  if (post.userId !== user.value.uid) return;

  await deletePost(post.id);
  await fetchPosts(user.value.uid);
};

const saveEdit = async () => {
  if (!editingPost.value) return
  if (!editedContent.value.trim()) return
  if (!user.value) return

  await updatePost(editingPost.value.id, editedContent.value)
  editingPost.value = null
  editedContent.value = ''
  await fetchPosts(user.value?.uid || "")

  cancelEdit()
}

const cancelEdit = () => {
  editingPost.value = null
  editedContent.value = ''
}
</script>

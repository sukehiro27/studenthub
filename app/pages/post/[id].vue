<template>
  <div>
    <UButton icon="i-lucide-arrow-left" class="bg-transparent text-gray-900 dark:text-white active:bg-white/50 hover:bg-gray-200 dark:hover:bg-gray-800 p-4" @click="goBack" />

    <div v-if="post" :key="post.id">
      <div class="flex items-center gap-3 p-4">
        <UAvatar class="w-12 h-12" :alt="post.name" :src="post.avatar" size="2xl" />
        <div class="flex-1">
          <p class="text-md font-semibold text-gray-600 dark:text-white">{{ post.name }}</p>
          <p class="text-sm text-gray-400">{{ formatPostTime(post.createdAt) }}</p>
        </div>

        <div>
          <UPopover>
            <UButton icon="i-lucide-more-horizontal" class="bg-transparent text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-800" />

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
        <div v-if="editingPost?.id !== post.id">
          <p v-if="post.content" class="text-gray-700 dark:text-white mb-2 mx-3">{{ post.content }}</p>
          <!-- Media display -->
          <div v-if="post.mediaUrl" class="mb-2 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 bg-transparent">
            <img
              v-if="post.mediaType === 'image'"
              :src="post.mediaUrl"
              class="w-full max-h-[500px] object-contain cursor-pointer"
              @click="openViewer(post.mediaUrl, 'image', post)"
            >
            <video
              v-else
              :src="post.mediaUrl"
              controls
              class="w-full max-h-[500px]"
            />
          </div>
        </div>
        <div v-else class="flex flex-col gap 2">
          <UTextarea v-model="editedContent" :rows="3" color="secondary" />

          <div class="flex gap-1 p-2">
            <UButton size="sm" class="bg-transparent text-blue-600 hover:bg-blue-50" @click="saveEdit">Save</UButton>
            <UButton size="sm" class="bg-transparent text-red-600 hover:bg-red-50" @click="cancelEdit">Cancel</UButton>
          </div>
        </div>

        <div class="flex items-center gap-0">
          <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center gap-1" @click="toggleLike(post)">
            <UIcon name="i-lucide-heart" class="w-5 h-5" :class="post.liked ? 'text-red-500 fill-red-500' : 'text-gray-700 dark:text-white'" /><span class="text-gray-700 dark:text-white">{{ post.likes }}</span>
          </UButton>

          <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" @click="openComments(post)">
            <UIcon name="i-lucide-message-square" class="text-gray-700 dark:text-white w-5 h-5" />
            <span class="text-gray-700 dark:text-white">{{ post.comments?.length || 0 }}</span>
          </UButton>

          <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" @click="openShare">
            <UIcon name="i-lucide-share" class="text-gray-700 dark:text-white w-5 h-5" />
          </UButton>
        </div>
      </div>

      <!-- Shared Post Snapshot Card -->
      <div v-if="post.sharedPost" class="mx-4 mb-3 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden cursor-pointer" @click="router.push(`/post/${post.sharedPost.id}`)">
        <div class="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800">
          <UAvatar class="w-7 h-7" size="lg" :alt="post.sharedPost.name" :src="post.sharedPost.avatar" />
          <div>
            <p class="text-sm font-semibold text-gray-700 dark:text-white">{{ post.sharedPost.name }}</p>
            <p class="text-xs text-gray-400">{{ formatPostTime(post.sharedPost.createdAt) }}</p>
          </div>
        </div>
        <div class="p-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
          <p class="text-sm text-gray-700 dark:text-gray-200 line-clamp-3">{{ post.sharedPost.content }}</p>
        </div>
      </div>
      <div v-else-if="post.sharedPostId && !post.sharedPost" class="mx-4 mb-3 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-3 text-sm text-gray-400 italic">
        Original post is no longer available.
      </div>

      <!-- Share Modal -->
      <USlideover side="bottom" :open="showShareModal" @close="showShareModal = false">
        <template #header>
          <div class="flex items-center justify-center py-2">
            <h2 class="text-xl font-bold text-center">Share Post</h2>
            <UButton class="absolute top-5.5 right-4 bg-transparent active:bg-gray-200" @click="() => { showShareModal = false }">
              <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
            </UButton>
          </div>
        </template>
        <template #body>
          <div class="mx-1 mb-4 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
            <div class="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800">
              <UAvatar class="w-7 h-7" size="lg" :alt="post.name" :src="post.avatar" />
              <div>
                <p class="text-sm font-semibold text-gray-700 dark:text-white">{{ post.name }}</p>
                <p class="text-xs text-gray-400">{{ formatPostTime(post.createdAt) }}</p>
              </div>
            </div>
            <div class="p-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
              <p class="text-sm text-gray-700 dark:text-gray-200 line-clamp-3">{{ post.content }}</p>
            </div>
          </div>

          <UTextarea v-model="shareCaption" placeholder="Say something about this..." :rows="3" class="w-full mb-4" color="secondary" />

          <div class="p-3 mb-4">
            <h3 class="text-sm font-semibold mb-2 text-gray-600 dark:text-white">Privacy</h3>
            <div class="flex flex-col gap-2">
              <label class="flex items-center gap-2 text-gray-700 dark:text-white"><input v-model="sharePrivacy" type="radio" value="public"> Public</label>
              <label class="flex items-center gap-2 text-gray-700 dark:text-white"><input v-model="sharePrivacy" type="radio" value="friends"> Friends</label>
              <label class="flex items-center gap-2 text-gray-700 dark:text-white"><input v-model="sharePrivacy" type="radio" value="private"> Only Me</label>
            </div>
          </div>

          <UButton class="w-full h-10 rounded-full bg-blue-500 text-white font-semibold hover:bg-blue-600" :loading="sharing" @click="handleShare">Share Now</UButton>
        </template>
      </USlideover>

      <div>
        <div v-if="!post.comments || post.comments.length === 0" class="p-4 text-gray-400">
          <p class="text-center py-4">no comments yet</p>
        </div>

        <div class="overflow-y-auto">
          <div v-for="comment in post.comments" :id="'comment-'+comment.id" :key="comment.id" class="flex items-start gap-3 p-4 border-0">
            <UAvatar class="w-8 h-8" size="xl" :alt="comment.name" :src="comment.avatar" />

            <div class="flex-1">
              <div v-if="editingCommentId !== comment.id">
                <p class="text-sm font-semibold text-gray-600 dark:text-white">{{ comment.name }} <span class="text-xs text-gray-400">.
                    {{ formatPostTime(comment.createdAt) }}</span></p>
                <p class="text-gray-700 dark:text-white">{{ comment.text }}</p>
              </div>

              <div v-else class="flex flex-col gap-2">
                <UInput v-model="editedCommentText" />
                <div class="flex gap-2">
                  <UButton size="xs" color="secondary" class="hover:bg-gray-200 dark:hover:bg-gray-800" @click="saveCommentEdit(post.id, comment.id)">Save</UButton>
                  <UButton size="xs" color="error" class="hover:bg-gray-200 dark:hover:bg-gray-800" variant="soft" @click="cancelCommentEdit">Cancel</UButton>
                </div>
              </div>
            </div>

            <div v-if="comment.userId === user?.uid">
              <UPopover>
                <UButton class="text-gray-500 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-800" icon="i-lucide-more-vertical" size="xs" variant="ghost" />

                <template #content>
                  <div class="flex flex-col gap-2 p-2">
                    <UButton size="sm" class="bg-transparent text-blue-500 hover:bg-gray-200 dark:hover:bg-gray-800" icon="i-lucide-edit" @click="startEditComment(comment)">Edit</UButton>
                    <UButton size="sm" class="bg-transparent text-red-500 hover:bg-gray-200 dark:hover:bg-gray-800" icon="i-lucide-trash" @click="handleDeleteComment(post.id, comment.id)">Delete</UButton>
                  </div>
                </template>
              </UPopover>
            </div>
          </div>


          <div class="flex items-center gap-3 p-4 border-t-0 fixed bottom-0 left-0 w-full bg-white dark:bg-gray-900">
            <UInput v-model="post.newComment" placeholder="Add a comment..." color="secondary" size="xl" style="border-radius: 20px;" autofocus class="w-full" @keyup.enter="addComment(post)" />

            <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" @click="addComment(post)">
              <UIcon name="i-lucide-send" class="text-gray-700 dark:text-white w-6 h-6" />
            </UButton>
          </div>
        </div>
      </div>
    </div>
  <!-- Fullscreen Media Viewer -->
  <MediaViewer
    v-if="viewerPost"
    v-model="viewerOpen"
    :src="viewerSrc"
    :type="viewerType"
    :avatar="viewerPost.avatar"
    :user-name="viewerPost.name"
    :caption="viewerPost.content"
    @like="handleLike(viewerPost)"
    @comment="handleComment(viewerPost)"
    @share="onShareFromViewer(viewerPost)"
  />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePosts } from '@/composables/usePosts'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
import { useNotifications } from '@/composables/useNotifications'
import MediaViewer from '@/components/MediaViewer.vue'

const { createNotification } = useNotifications()
const { getPost,
   fetchPosts,
   deletePost,
   updatePost,
   incrementLikes,
   addCommentToPost,
   updateComment,
   subscribeToComments,
   deleteComment,
   sharePost} = usePosts()
const { user } = useFirebaseAuth()
const route = useRoute()
const router = useRouter()
const post = ref<Post | null>(null)
const editedPrivacy = ref<'public' | 'friends' | 'private'>('public')

// Fullscreen viewer
const viewerOpen = ref(false)
const viewerSrc = ref('')
const viewerType = ref<'image' | 'video'>('image')
const viewerPost = ref<Post | null>(null)

const openViewer = (src: string, type: 'image' | 'video', postData: Post) => {
  viewerSrc.value = src
  viewerType.value = type
  viewerPost.value = postData
  viewerOpen.value = true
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
  privacy: 'public' | 'friends' | 'private'
  sharedPostId?: string | null
  sharedPost?: { id: string; userId: string; name: string; avatar: string; content: string; createdAt: Date } | null
  mediaUrl?: string | null
  mediaType?: 'image' | 'video' | null
  postType?: string | null
}

interface Comment {
  userId: string
  id: string
  name: string
  avatar: string
  createdAt: Date
  text: string
}

onMounted (async () => {
  const data = await getPost(route.params.id as string)

  if (!data) return

  if (data.privacy === 'private' && data.userId !== user.value?.uid) {
    router.replace('/home')
    return
  }

  if (data.privacy === 'friends') {
    const isFriend = false

    if(!isFriend) {
      router.replace('/home')
      return
    }
  }

  // Fetch shared post snapshot if present
  if (data.sharedPostId) {
    const { getPost: _getPost } = usePosts()
    const original = await _getPost(data.sharedPostId)
    if (original) {
      data.sharedPost = {
        id: original.id,
        userId: original.userId,
        name: original.name,
        avatar: original.avatar,
        content: original.content,
        createdAt: original.createdAt,
      }
    }
  }

  post.value = data as Post
  
  subscribeToComments(route.params.id as string, (comment) => {
    if (!post.value) return
    post.value.comments = comment
  })
})

const goBack = () => {
  router.back()
}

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

const editingPost = ref<Post | null>(null)
const editedContent = ref('')

const handleEdit = (post: Post) => {
  editingPost.value = post
  editedContent.value = post.content
}

const handleDelete = async (post: Post) => {
  if (!user.value) return

  if (post.userId !== user.value.uid) return

  await deletePost(post.id)
  await fetchPosts(user.value.uid)
}

const saveEdit = async () => {
  if (!editingPost.value) return
  if (!editedContent.value.trim()) return
  if (!user.value) return

  await updatePost(editingPost.value.id, editedContent.value, editedPrivacy.value)
  editingPost.value = null
  editedContent.value = ''
  await fetchPosts(user.value?.uid || '')

  cancelEdit()
}

const cancelEdit = () => {
  editingPost.value = null
  editedContent.value = ''
}

const toggleLike = async (post: Post) => {
  if (!user.value?.uid) return

  const incrementValue = post.liked ? -1 : 1

  post.liked = !post.liked
  post.likes += incrementValue

  await incrementLikes(post.id, incrementValue, user.value.uid)

  if (incrementValue > 0) {
    await createNotification(post.userId, 'like', {
      fromUserId: user.value.uid,
      fromUserName: user.value.displayName || '',
      fromUserAvatar: user.value.photoURL || '',
      postId: post.id
    })
  }
}

const handleLike = async (post: Post) => {
  await toggleLike(post)
}

const handleComment = (post: Post) => {
  openComments(post)
}

const onShareFromViewer = (post: Post) => {
  // Implement share
  console.log('Share post', post.id)
}

const activePost = ref<string | null>(null)

const openComments = async (post: Post) => {
  activePost.value = post.id
    subscribeToComments(post.id, (comments) => {
    post.comments = comments
  })
}


const addComment = async (post: Post) => {
  if (!post.newComment?.trim()) return
  
  const text = post.newComment || ''
  const commentId = await addCommentToPost(
    post.id,
    user.value?.uid || '',
    user.value?.displayName || '',
    user.value?.photoURL || '',
    text
  )

  post.newComment = ''

  await createNotification(post.userId, 'comment', {
    fromUserId: user.value?.uid || '',
    fromUserName: user.value?.displayName || '',
    fromUserAvatar: user.value?.photoURL || '',
    commentId: commentId,
    postId: post.id,
    content: post.newComment
  }
  )
}

const editingCommentId = ref<string | null>(null)
const editedCommentText = ref('')

const startEditComment = (comment: Comment) => {
  editingCommentId.value = comment.id
  editedCommentText.value = comment.text
}

const saveCommentEdit = async (postId: string, commentId: string) => {
   if (!editedCommentText.value.trim()) return

  await updateComment(postId, commentId, editedCommentText.value)

  editingCommentId.value = null
  editedCommentText.value = ''
}

const handleDeleteComment = async (postId: string, commentId: string) => {
  if (!user.value) return

  if (post.value?.userId !== user.value.uid) return

  await deleteComment(postId, commentId)
  await fetchPosts(user.value.uid)
}


const cancelCommentEdit = () => {
  editingCommentId.value = null
  editedCommentText.value = ''
}

// Share post
const showShareModal = ref(false)
const shareCaption = ref('')
const sharePrivacy = ref<'public' | 'friends' | 'private'>('public')
const sharing = ref(false)

const openShare = () => {
  shareCaption.value = ''
  sharePrivacy.value = 'public'
  showShareModal.value = true
}

const handleShare = async () => {
  if (!post.value || !user.value?.uid) return
  sharing.value = true
  try {
    const originalPostId = post.value.sharedPostId || post.value.id
    const originalOwnerId = post.value.sharedPost?.userId || post.value.userId
    await sharePost(
      originalPostId,
      originalOwnerId,
      user.value.uid,
      user.value.displayName || '',
      user.value.photoURL || '',
      shareCaption.value,
      sharePrivacy.value
    )
    showShareModal.value = false
  } finally {
    sharing.value = false
  }
}
</script>
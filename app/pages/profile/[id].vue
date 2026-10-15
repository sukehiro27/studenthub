<template>
  <div>
    <NuxtPage />
    
    <div v-if="canViewProfile">
      <div class="shadow-sm bg-white dark:bg-gray-900">
        <UButton icon="i-lucide-x" class="p-4 bg-transparent active:bg-gray-200 text-gray-600 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-800" size="xl" @click="goBack"/>
  
        <div class="flex gap-2 p-4">
          <UAvatar :alt="profileUser.displayName || ''" :src="profileUser.photoURL || ''" class="w-20 h-20 mb-2" size="3xl"/>
          <div class="flex flex-col">
            <span class=" text-center text-xl pt-4 font-bold">{{ profileUser.displayName || '' }}</span>
            <p class="font-semibold text-gray-400 text-sm">Follower: <span>{{ followersCount }}</span></p>
          </div>
        </div>
          <span class="flex justify-center pb-2">{{ profileUser.bio || "No bio yet" }}</span>
  
        <div class="flex gap-3 p-4">
          <UButton v-if="isOwnProfile" class="w-full bg-blue-500 text-lg text-white flex justify-center font-semibold rounded-full hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { editProfile() }">Edit Profile</UButton>
  
          <template v-else>
            <UButton class="cursor-pointer w-full bg-blue-500 text-lg flex justify-center font-semibold rounded-full hover:bg-blue-400 dark:hover:bg-blue-400" :disable="isFollowing" @click="toggleFollow">{{ isFollowing ? 'Unfollow' : isFollowedByUser ? 'Follow Back' : 'Follow' }}</UButton>
            <UButton v-if="canMessage" class="cursor-pointer w-full bg-blue-500 text-lg flex justify-center font-semibold rounded-full hover:bg-blue  -400 dark:hover:bg-blue-400" @click="sendMessage()">Message</UButton>
          </template>
        </div>
      </div>
      
      <!-- Digital Greenhouse -->
      <GardenSection
        v-if="profileUser.uid"
        :profile-user-id="profileUser.uid"
        :current-user-id="user?.uid || null"
        :is-own-profile="isOwnProfile"
        @watered="(ownerId) => console.log('Garden watered:', ownerId)"
      />

        <div v-if="canViewPosts">
          <h2 class="p-4 font-semibold">Timeline ─┐</h2>
    
          <div class="bg-white dark:bg-gray-900">
              <div v-if="posts.length === 0">
                <span class="text-center flex justify-center text-gray-400 py-4">No posts yet.</span>
              </div>
    
              <div v-for="post in posts" :key="post.id" class="bg-white dark:bg-gray-900 rounded-lg shadow-md mb-4">
                <div class="flex items-center gap-3 p-4">
                  <UAvatar class="w-12 h-12" size="2xl" :alt="post.name" :src="post.avatar" />
                  <div class="flex-1">
                    <p class="text-md font-semibold text-gray-600 dark:text-white">{{ post.name }}</p>
                    <p class="text-sm text-gray-400">{{ formatPostTime(post.createdAt) }} • {{ post.privacy }}</p>
                  </div>
    
                  <div>
                    <UPopover>
                      <UButton icon="i-lucide-more-horizontal" class="bg-transparent text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800" />
    
                      <template #content>
                        <div v-if="post.userId === user?.uid" class="flex flex-col gap-2 p-2">
                          <UButton class="bg-transparent text-blue-600 hover:bg-gray-200 dark:hover:bg-gray-800 justify-start" icon="i-lucide-edit" @click="handleEdit(post)">Edit</UButton>
                          <UButton class="bg-transparent text-red-600 hover:bg-gray-200 dark:hover:bg-gray-800 justify-start" icon="i-lucide-trash" @click="handleDelete(post)">Delete</UButton>
                        </div>
                      </template>
                    </UPopover>
                  </div>
    
                </div>
                <div class="p-2">
                  <div v-if="editingPost?.id !== post.id">
                    <p v-if="post.content" class="text-gray-700 dark:text-white mb-2 mx-3">{{ post.content }}</p>
        
                    <!-- Media display -->
                    <div v-if="post.mediaUrl" class="mx-3 mb-2 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 bg-transparent">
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

                    <div class="p-4">
                      <h2 class="text-lg font-bold mb-4">Select Privacy</h2>

                      <div class="flex flex-col gap-3">
                        <label class="flex items-center gap-2">
                          <input v-model="editedPrivacy" type="radio" value="public">
                           Public
                        </label>

                        <label class="flex items-center gap-2">
                          <input v-model="editedPrivacy" type="radio" value="friends">
                           Friends
                        </label>

                        <label class="flex items-center gap-2">
                          <input v-model="editedPrivacy" type="radio" value="private">
                           Private
                        </label>
                      </div>
                    </div>

                    <UTextarea v-model="editedContent" :rows="3" color="secondary" />
                    
                    <div class="flex gap-2">
                      <UButton class="text-blue-500 bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" size="lg" @click="saveEdit">Save</UButton>
                      <UButton class="text-red-500 bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" size="lg" @click="cancelEdit">Cancel</UButton>
                    </div>
                  </div>
    
                  <div class="flex items-center gap-0">
                    <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center gap-1" @click="toggleLike(post)">
                      <UIcon name="i-lucide-heart" class="w-5 h-5" :class="post.liked ? 'text-red-500 fill-red-500' : 'text-gray-700 dark:text-white'" /><span class="text-gray-700 dark:text-white">{{ post.likes }}</span>
                    </UButton>
                    <div>
                      <USlideover side="bottom" :open="activePost === post.id" @close="activePost = null">
                        <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" @click="openComments(post)">
                          <UIcon name="i-lucide-message-square" class="text-gray-700 dark:text-white w-5 h-5" />
                          <span class="text-gray-700 dark:text-white">{{ post.comments?.length || 0 }}</span>
                        </UButton>
    
                        <template #header>
                          <div class="flex items-center justify-center py-2">
                            <h2 class="text-xl font-bold text-center">Comments</h2>
                            <UButton class="absolute top-5.5 right-4 bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { activePost = null }">
                              <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                            </UButton>
                          </div>
                        </template>
    
                        <template #body>
                          <div v-if="!post.comments || post.comments.length === 0" class="p-4 text-gray-400">
                            <p class="text-center py-4">no comments yet</p>
                          </div>
    
                          <div class="h-80">
                            <div v-for="comment in post.comments" :key="comment.id" class="flex items-start gap-3 p-4 border-0">
                              <UAvatar class="w-8 h-8" size="xl" :alt="comment.name" :src="comment.avatar" />
                              <div class="flex-1">
                                <div v-if="editingCommentId !== comment.id">
                                  <p class="text-sm font-semibold text-gray-600">{{ comment.name }} <span class="text-xs text-gray-400">. {{ formatPostTime(comment.createdAt) }}</span></p>
                                  <p class="text-gray-700">{{ comment.text }}</p>
                                </div>
    
                                <div v-else class="flex flex-col gap-2">
                                  <UInput v-model="editedCommentText"/>
                                  <div class="flex gap-2">
                                    <UButton size="xs" color="secondary" @click="saveCommentEdit(post.id, comment.id)">Save</UButton>
                                    <UButton size="xs" color="error" variant="soft" @click="cancelCommentEdit">Cancel</UButton>
                                  </div>
                                </div>
                              </div>
    
                              <div v-if="comment.userId === user?.uid">
                                <UPopover>
                                  <UButton class="text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800" icon="i-lucide-more-vertical" size="xs" variant="ghost" />
    
                                  <template #content>
                                    <div class="flex flex-col gap-2 p-2">
                                      <UButton size="sm" class="bg-transparent text-blue-500 hover:bg-gray-200 dark:hover:bg-gray-800" icon="i-lucide-edit" @click="startEditComment(comment)">Edit</UButton>
                                      <UButton size="sm" class="bg-transparent text-red-500 hover:bg-gray-200 dark:hover:bg-gray-800" icon="i-lucide-trash" @click="handleDeleteComment(post.id, comment.id)">Delete</UButton>
                                    </div>
                                  </template>
                                </UPopover>
                              </div>
                            </div>
    
                            <div v-if="canComment" class="flex items-center gap-3 p-4 border-t-0 fixed bottom-0 left-0 w-full bg-white dark:bg-gray-900">
                                <UInput v-model="post.newComment" placeholder="Add a comment..." color="secondary" size="xl" style="border-radius: 20px;" class="w-full" @keyup.enter="addComment(post)" />
                              <UButton class="bg-transparent active:bg-gray-200" @click="addComment(post)">
                                <UIcon name="i-lucide-send" class="text-gray-700 w-6 h-6" />
                              </UButton>
                            </div>
                            <div v-else class="text-gray-400 text-center p-4 border-t-0 fixed bottom-0 left-0 w-full">
                              <p>No one can comment on this post.</p>
                            </div>
                          </div>
                        </template>
                      </USlideover>
                    </div>
                    <UButton class="bg-transparent active:bg-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center gap-1">
                      <UIcon name="i-lucide-share" class="text-gray-600 dark:text-white w-5 h-5" />
                      <span v-if="post.shares > 0" class="text-gray-700 dark:text-white text-sm">{{ post.shares }}</span>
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
              </div>
            </div>
          </div>
          <div v-else class="text-center p-10 text-gray-400">
            <p>Post are private.</p>
          </div>
        </div>

    <div v-else class="text-center p-10 text-gray-400">
      <p>This profile is private.</p>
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
      @share="handleShare(viewerPost)"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/composables/usefirebase'
import { useNotifications } from '@/composables/useNotifications'
import { useFollowersWithFollowBack } from '@/composables/useFollowersWithFollowBack'
import { usePosts } from '@/composables/usePosts'
import { useChats } from '@/composables/useChats'
import MediaViewer from '@/components/MediaViewer.vue'
import GardenSection from '@/components/GardenSection.vue'

const { user } = useFirebaseAuth()
const router = useRouter()
const route = useRoute()
const { posts, fetchUserPosts, incrementLikes, addCommentToPost, subscribeToComments, deletePost, updatePost, deleteComment, updateComment } = usePosts()
const { createNotification } = useNotifications()
const { followUser, unfollowUser } = useFollowersWithFollowBack()
const { getOrCreateChat } = useChats()
const editedPrivacy = ref<'public' | 'friends' | 'private'>('public')

// Fullscreen viewer
const viewerOpen = ref(false)
const viewerSrc = ref('')
const viewerType = ref<'image' | 'video'>('image')
const viewerPost = ref<Post | null>(null)

const userId = route.params.id as string

const profileUser = ref ({
  uid: '',
  displayName: '',
  photoURL: '',
  bio: '',
  followers: [] as string[],
  privacy: {
    profileVisibility: "public",
    postVisibility: "public",
    commentPermission: "everyone",
    messagePermission: "everyone"
  }
})

const currentUserFollowers = ref<string[]>([])

interface Comment {
    userId: string
    id: string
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
  shares: number
  comments: Comment[]
  newComment?: string
  createdAt: Date
  privacy: 'public' | 'friends' | 'private'
  sharedPostId?: string | null
  sharedPost?: { id: string; userId: string; name: string; avatar: string; content: string; createdAt: Date } | null
}

const isOwnProfile = computed(() => user.value?.uid === profileUser.value.uid )

const isFollowing = computed(() => profileUser.value.followers.includes(user.value?.uid || ''))

const isFollowedByUser = computed(() => currentUserFollowers.value.includes(profileUser.value.uid))

const followersCount = computed(() => profileUser.value.followers.length)

const fectchProfile = async () => {
  const docRef = doc(db, 'users', userId)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data()
    profileUser.value = {
      uid: docSnap.id,
      displayName: data.displayName || '',
      photoURL: data.photoURL || '',
      bio: data.bio || '',
      followers: data.followers || [],
      privacy: {
        profileVisibility: data.privacy?.profileVisibility || "public",
        postVisibility: data.privacy?.postVisibility || "public",
        commentPermission: data.privacy?.commentPermission || "everyone",
        messagePermission: data.privacy?.messagePermission || "everyone"
      }
    }
  } else {
    console.log('profile not found')
  }
}

const editProfile = () => router.push(`/profile/editProfile`)

const sendMessage = async () => {
  if (!user.value?.uid) return
  const targetSnap = await getDoc(doc(db, 'users', userId))
  const targetData = targetSnap.exists() ? targetSnap.data() : {}
  const chatId = await getOrCreateChat(
    user.value.uid,
    user.value.displayName || '',
    user.value.photoURL || '',
    userId,
    targetData.displayName || '',
    targetData.photoURL || ''
  )
  router.push(`/messages/${chatId}`)
}

const toggleFollow = async () => {
  const currentUserId = user.value?.uid;
  if (!currentUserId) return;
  if (isFollowing.value) {
    await unfollowUser(userId, currentUserId);
    profileUser.value.followers = profileUser.value.followers.filter(uid => uid !== currentUserId);
  } else {
    await followUser(
      userId,
      currentUserId,
    );
    profileUser.value.followers.push(currentUserId);
    
    await createNotification(userId, 'follow', {
      fromUserId: currentUserId,
      fromUserName: user.value?.displayName || '',
      fromUserAvatar: user.value?.photoURL || ''
    });
  }
}

const fetchCurrentUser = async () => {
  if (!user.value?.uid) return

  const snap = await  getDoc(doc(db, 'users', user.value?.uid))

  if (snap.exists()) {
    currentUserFollowers.value = snap.data().followers || []
  }
}

const goBack = () => router.back()

const openViewer = (src: string, type: 'image' | 'video', post: Post) => {
  viewerSrc.value = src
  viewerType.value = type
  viewerPost.value = post
  viewerOpen.value = true
}

onMounted(async () => {
  await fectchProfile();
  await fetchCurrentUser();

  if (user.value?.uid && isOwnProfile.value) {
    const userRef = doc(db, 'users', user.value.uid)
    const snap = await getDoc(userRef)
    if (snap.exists()) {
      const data = snap.data()
      const needsPatch = !data.userId || !data.displayName || !data.photoURL

      if (needsPatch) {
        await setDoc(userRef, {
          userId: user.value.uid,
          displayName: user.value.displayName || data.displayName || '',
          displayName_lowercase: (user.value.displayName || data.displayName || '').toLowerCase(),
          photoURL: user.value.photoURL || data.photoURL || '',
        }, { merge: true })  // merge: true para hindi mabura ang ibang fields

        await fectchProfile() // i-reload para makita agad
        console.log('User patched')
      }
    }
  }

  if (route.params.id && user.value?.uid) {
    fetchUserPosts(route.params.id as string, user.value?.uid);
  }
});

watch( () => [route.params.id, user.value?.uid],
 ([profileId, currentUserId], [oldProfileId, oldCurrentUserId]) => {
    if (profileId && currentUserId && (profileId !== oldProfileId || currentUserId !== oldCurrentUserId)) {
      fetchUserPosts(profileId as string, currentUserId as string);
    }
  },
  { immediate: false }
)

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

const toggleLike = async (post: Post) => {
  if (!user.value?.uid) return;
  const incrementValue = post.liked ? -1 : 1;
  post.liked = !post.liked;
  post.likes += incrementValue;
  await incrementLikes(
    post.id,
    incrementValue,
    user.value.uid,
    post.userId,
    user.value.displayName || '',
    user.value.photoURL || ''
  );
}

const activePost = ref<string | null>(null)

const addComment = async (post: Post) => {
  if (!post.newComment?.trim()) return;
  await addCommentToPost(
    post.id,
    user.value?.uid || '',
    user.value?.displayName || '',
    user.value?.photoURL || '',
    post.newComment,
    post.userId
  );
  post.newComment = '';
}

const openComments = async (post: Post) => {
    activePost.value = post.id
    subscribeToComments(post.id, (comments) => {
    post.comments = comments
  })
  }

  const editingPost = ref<Post | null>(null)
  const editedContent = ref('')

  const handleEdit = (post: Post) => {
    editingPost.value = post
    editedContent.value = post.content
    editedPrivacy.value = post.privacy
}

  const handleDelete = async (post: Post) => {
  if (!profileUser.value) return;

  if (post.userId !== profileUser.value?.uid) return;

  await deletePost(post.id);
};

const saveEdit = async () => {
  if (!editingPost.value) return
  if (!editedContent.value.trim()) return
  if (!user.value) return

  await updatePost(editingPost.value.id, editedContent.value, editedPrivacy.value)
  editingPost.value = null
  editedContent.value = ''
  cancelEdit()
};

const cancelEdit = () => {
  editingPost.value = null
  editedContent.value = ''
}

const editingCommentId = ref<string | null>(null)
const editedCommentText = ref('')

const startEditComment = (comment: Comment) => {
  editingCommentId.value = comment.id
  editedCommentText.value = comment.text
}

const cancelCommentEdit = () => {
  editingCommentId.value = null
  editedCommentText.value = ''
}

const handleLike = async (post: Post) => {
  if (!user.value?.uid) return
  const incrementValue = post.liked ? -1 : 1
  post.liked = !post.liked
  post.likes += incrementValue
  await incrementLikes(
    post.id,
    incrementValue,
    user.value.uid,
    post.userId,
    user.value.displayName || '',
    user.value.photoURL || ''
  )
}

const handleComment = (post: Post) => {
  openComments(post)
}

const handleShare = (post: Post) => {
  // For now, just log or implement share
  console.log('Share post', post.id)
}

const saveCommentEdit = async (postId: string, commentId: string) => {
  if (!editedCommentText.value.trim()) return

  await updateComment(postId, commentId, editedCommentText.value)

  editingCommentId.value = null
  editedCommentText.value = ''
}

const handleDeleteComment = async (postId: string, commentId: string) => {
  if (!confirm("Are you sure you want to delete this comment?")) return

  await deleteComment(postId, commentId)
}

const canViewProfile = computed(() => {
  if (!profileUser.value) return false;

  const visibility = profileUser.value.privacy?.profileVisibility;

  if(visibility === 'public') return true;

  if(visibility === 'friends'){
    return profileUser.value.followers.includes(user.value?.uid || '')
  }

  return false;
})

const canViewPosts = computed(() => {
  if (!profileUser.value) return false;

  if (profileUser.value.uid === user.value?.uid) return true;

  const visibility = profileUser.value.privacy?.postVisibility;

  if(visibility === 'public') return true;

  if(visibility === 'friends'){
    return profileUser.value.followers.includes(user.value?.uid || '')
  }

  return false; 
})

const canComment = computed(() =>{
  if (profileUser.value.uid === user.value?.uid) return false;

  const permission = profileUser.value.privacy?.commentPermission;

  if(permission === 'everyone') return true;

  if(permission === 'friends'){
    return profileUser.value.followers.includes(user.value?.uid || '')
  }

  return false;
})

const canMessage = computed (() => {
  if (profileUser.value.uid === user.value?.uid) return false;

  const permission = profileUser.value.privacy?.messagePermission;

  if(permission === 'everyone') return true;

  if(permission === 'friends'){
    return profileUser.value.followers.includes(user.value?.uid || '')
  }

  return false;
})
</script>
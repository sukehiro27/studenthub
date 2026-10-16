<template>
    <div>
      <NuxtPage />
      <div class="pb-14">
        <header class="p-4">
          <div>
            <NuxtLink to="/home">
              <h1 class="text-2xl text-center font-bold dark:text-white">Kizuna</h1>
            </NuxtLink>

            <UButton class="absolute top-4 right-4 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { openSearch = true }">
              <UIcon name="i-lucide-search" class="text-gray-700 dark:text-white w-6 h-6 cursor-pointer" />
            </UButton>

            <div v-if="openSearch" class="backdrop-blur-sm pointer-events-auto transition-opacity duration-300 fixed inset-0 bg-white dark:bg-gray-900 bg-opacity-50 z-40">
              <div class="relative w-full h-16 bg-white dark:bg-gray-900 shadow-sm">
                <UButton class="absolute top-4.5 left-0 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { openSearch = false }">
                  <UIcon name="i-lucide-arrow-left" class="text-gray-700 dark:text-white w-6 h-6" />
                </UButton>

                <div class="absolute top-0 left-6 p-4" @click.stop>
                  <UInput v-model="searchTerm" placeholder="Search Student" style="border-radius: 20px;" class="w-90" color="secondary" size="xl" @keyup.enter="doSearch" />
                </div>
                
              </div>
              <div class="relative">
                <p class="p-4 text-gray-400 dark:text-white">Search Results</p>
                <div v-if="loading" class="p-4 text-gray-400">Loading...</div>
                <div v-if="error" class="p-4 text-red-500">{{ error?.message || error }}</div>
                <div v-if="searchResults.length === 0 && !loading && !error" class="p-4 text-gray-400">No users found.</div>
                <div v-for="result in searchResults" :key="result.uid" class="flex items-center gap-2 p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800" @click="goToProfile(result.uid)">
                  <UAvatar :alt="result.displayName" :src="result.photoURL || ''" class="w-9 h-9" size="xl" />
                  <span class="text-gray-700 dark:text-white">{{ result.displayName }}</span>
                </div>
              </div>
            </div>

            <USlideover side="left" :open="open" @close="open = false">
              <UButton class="absolute top-4 left-4 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800 cursor-pointer" @click="() => { open = true }">
                <UIcon name="i-lucide-send" class="text-gray-700 dark:text-white w-6 h-6" />
              </UButton>

              <template #header>
                <div>
                  <h2 class="p-2 text-xl font-bold dark:text-white">Create New Post</h2>
                  <UButton class="absolute top-5 right-4 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { open = false }">
                    <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                  </UButton>
                </div>
              </template>

              <template #body>
                <div class="flex items-center gap-3 p-0 pb-2">
                  <UAvatar :alt="userName" :src="user?.photoURL || ''" class="w-9 h-9" size="xl" />
                  <p class="text-gray-700 dark:text-white">{{ userName }}</p>
                </div>

                <div>
                  <UTextarea v-model="newPost" placeholder="Share your thoughts with the community!" :rows="6" class="w-full" color="secondary" />

                  <!-- Media preview -->
                  <div v-if="postMediaPreview" class="relative mt-3 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                    <img v-if="postMediaType === 'image'" :src="postMediaPreview" class="w-full max-h-72 object-cover">
                    <video v-else :src="postMediaPreview" controls class="w-full max-h-72" />
                    <UButton
                      class="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full w-7 h-7 flex items-center justify-center p-0"
                      @click="clearMedia"
                    >
                      <UIcon name="i-lucide-x" class="w-4 h-4" />
                    </UButton>
                  </div>

                  <!-- Media upload button -->
                  <div class="flex items-center gap-2 mt-3  ">
                    <UButton
                      class="bg-transparent text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-1 px-3"
                      @click="triggerPostMediaUpload"
                    >
                      <UIcon name="i-lucide-image" class="w-5 h-5 text-blue-500" />
                      <span class="text-sm">Photo/Video</span>
                    </UButton>
                    <input ref="postMediaInput" type="file" accept="image/*,video/*" class="hidden" @change="onPostMediaSelected">
                  </div>

                  <!-- Privacy selector -->
                  <div class="flex gap-4 mt-3 px-1">
                    <label v-for="opt in ['public','friends','private']" :key="opt" class="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300 capitalize cursor-pointer">
                      <input v-model="newPostPrivacy" type="radio" :value="opt" class="accent-blue-500">
                      {{ opt }}
                    </label>
                  </div>

                  <UButton
                    class="w-full mt-4 h-10 rounded-full shadow-lg flex justify-center text-lg font-semibold bg-blue-500 text-white active:bg-blue-600 hover:bg-blue-600 disabled:bg-gray-300 disabled:text-gray-500"
                    :disabled="(!newPost.trim() && !postMediaPreview) || postUploading"
                    :loading="postUploading"
                    @click="handleCreatePost"
                  >Post</UButton>
                  <p class="text-center text-sm text-gray-400 dark:text-white mt-2">Your post will be visible to all users on Kizuna.</p>
                </div>
              </template>
            </USlideover>

          </div>
        </header>

        <div>
            <div class="p-4">
              <p class="text-lg font-semibold p-2">Friends ─┐</p>
              <div v-if="friendsLoading" class="p-4 text-gray-400">Loading...</div>
                <div v-else-if="friendsError" class="p-4 text-red-500">{{ friendsError }}</div>
                <div v-else-if="friends.length === 0" class="p-4 text-gray-400">No friends yet.</div>
                <div v-else class="flex pb-5 gap-5 overflow-x-auto flex-nowrap scrollbar-hide">
                <div v-for="friend in friends" :key="friend.uid" class="cursor-pointer flex flex-col" @click="goToProfile(friend.uid)">
                    <div class="relative w-18 h-18 shrink-0">
                      <UAvatar :alt="friend.name" :src="friend.avatar" class="w-18 h-18" size="3xl" />
                      <span
                        v-if="isOnline(friend.uid)"
                        class="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white dark:border-gray-900"
                      />
                    </div>
                  <span class="text-center text-sm font-semibold mt-1 text-gray-700 dark:text-white truncate w-20">{{ friend.name }}</span>
                </div>
              </div>
            </div>
          
          <USeparator type="solid" />

          <div class="bg-white dark:bg-gray-900 rounded-lg shadow-md mb-4">
            <div class="flex items-center gap-3 p-4">
              <UAvatar class="w-12 h-12 cursor-pointer" size="2xl" :alt="userName" :src="user?.photoURL || ''" @click="router.push(`/profile/${user?.uid}`)" />
              <UButton class="w-full text-left text-gray-400 active:bg-white bg-white dark:bg-gray-900 hover:bg-gray-200 dark:hover:bg-gray-800 cursor-pointer" @click="() => { open = true }">Share your knowledge...</UButton>
            </div>
          </div>

          <div v-for="post in sortedPosts" :key="post.id" class="bg-white dark:bg-gray-900 rounded-lg shadow-md mb-4">
            <div class="flex items-center gap-3 p-4">
              <UAvatar
                class="w-12 h-12 cursor-pointer"
                size="2xl"
                :alt="post.name"
                :src="post.avatar"
                @click="(post as any).postType === 'profile_picture' ? openViewer(post.avatar, 'image', post) : goToProfile(post.userId)"
              />
              <div class="flex-1">
                <p class="text-md font-semibold text-gray-600 dark:text-white cursor-pointer" @click="goToProfile(post.userId)">{{ post.name }}</p>
                <p class="text-sm text-gray-400 cursor-pointer">{{ formatPostTime(post.createdAt) }} • {{ post.privacy }}</p>
              </div>

              <div>
                <UPopover>
                  <UButton icon="i-lucide-more-horizontal" class="bg-transparent text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-800" />

                  <template #content>
                    <div v-if="post.userId === user?.uid" class="flex flex-col gap-2 p-2">
                      <UButton class="bg-transparent text-blue-600 hover:bg-blue-50 hover:bg-gray-200 dark:hover:bg-gray-800 justify-start" icon="i-lucide-edit" @click="handleEdit(post)">Edit</UButton>
                      <UButton class="bg-transparent text-red-600 hover:bg-red-50 hover:bg-gray-200 dark:hover:bg-gray-800 justify-start" icon="i-lucide-trash" @click="handleDelete(post)">Delete</UButton>
                    </div>
                  </template>
                </UPopover>
              </div>
            </div>

            <div class="p-2">
              <div v-if="editingPost?.id !== post.id">
                <p class="text-gray-700 dark:text-white mb-2 mx-3" @click="router.push(`/post/${post.id}`)">{{ post.content }}</p>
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
                    @click.stop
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
                    <UButton class='text-blue-500 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800' size="lg" @click="saveEdit">Save</UButton>
                    <UButton class='text-red-500 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800' size="lg" @click="cancelEdit">Cancel</UButton>
                  </div>
                </div>
                
              <div class="flex items-center gap-0">
                <UButton class="bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center gap-1" @click="toggleLike(post)">
                  <UIcon name="i-lucide-heart" class="w-5 h-5" :class="post.liked ? 'text-red-500 fill-red-500' : 'text-gray-700 dark:text-white'" /><span class="text-gray-700 dark:text-white">{{ post.likes }}</span>
                </UButton>

                <div>
                  <USlideover side="bottom" :open="activePost === post.id" @close="activePost = null">
                    <UButton class="bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="openComments(post)">
                      <UIcon name="i-lucide-message-square" class="text-gray-700 dark:text-white w-5 h-5" />
                      <span class="text-gray-700 dark:text-white">{{ post.comments?.length || 0 }}</span>
                    </UButton>

                    <template #header>
                      <div class="flex items-center justify-center py-2">
                        <h2 class="text-xl font-bold text-center">Comments</h2>
                        <UButton class="absolute top-5.5 right-4 bg-transparent active:bg-gray-200" @click="() => { activePost = null }">
                          <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                        </UButton>
                      </div>
                    </template>

                    <template #body>
                      <div v-if="!post.comments || post.comments.length === 0" class="p-4 text-gray-400">
                        <p class="text-center py-4">no comments yet</p>
                      </div>

                      <div class="h-80 pb-10 overflow-y-auto">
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


                        <div class="flex items-center gap-3 p-4 border-t-0 fixed bottom-0 left-0 w-full bg-white dark:bg-gray-900">
                            <UInput v-model="post.newComment" placeholder="Add a comment..." color="secondary" size="xl" style="border-radius: 20px;" class="w-full" @keyup.enter="addComment(post)" />

                          <UButton class="bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="addComment(post)">
                            <UIcon name="i-lucide-send" class="text-gray-700 w-6 h-6" />
                          </UButton>
                        </div>
                      </div>
                    </template>
                  </USlideover>
                </div>
                
                <UButton class="bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800 dark:text-white text-gray-600 flex items-center gap-1" @click="openShare(post)">
                  <UIcon name="i-lucide-share" class="w-5 h-5" />
                  <span v-if="post.shares > 0" class="text-gray-700 dark:text-white">{{ post.shares }}</span>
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
            <!-- Deleted original post fallback -->
            <div v-else-if="post.sharedPostId && !post.sharedPost" class="mx-4 mb-3 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-3 text-sm text-gray-400 italic">
              Original post is no longer available.
            </div>
          </div>
          <!-- End v-for post -->

          <!-- Share Modal (USlideover) -->
          <USlideover v-for="post in sortedPosts" :key="'share-'+post.id" side="bottom" :open="shareModalPost?.id === post.id" @close="shareModalPost = null">
            <template #header>
              <div class="flex items-center justify-center py-2">
                <h2 class="text-xl font-bold text-center">Share Post</h2>
                <UButton class="absolute top-5.5 right-4 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { shareModalPost = null }">
                  <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                </UButton>
              </div>
            </template>
            <template #body>
              <!-- Preview of original post -->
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

              <UButton class="flex justify-center w-full h-10 rounded-full bg-blue-500 text-white font-semibold hover:bg-blue-600" :loading="sharing" @click="handleShare(post)">Share Now</UButton>
            </template>
          </USlideover>

          <div class="fixed bottom-0 left-0 w-full">
            <UFooter class="bg-white dark:bg-gray-900 border-0 h-13">
              <div class="container mx-auto">
                <div class="flex justify-around items-center absolute bottom-2 left-0 w-full">
                  <UButton to="/home" icon="i-lucide-home" :class="isActive('/home') ? 'text-blue-500 scale-120' : 'text-gray-700'" class="p-2 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" />
                  <div class="relative">
                    <UButton to="/messages" icon="i-lucide-message-circle" :class="isActive('/messages') ? 'text-blue-500 scale-120' : 'text-gray-700'" class="p-2 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" />
                      <span v-if="unreadChatsCount > 0" class="absolute top-1 right-1 flex-block h-3 w-3 rounded-full ring-2 ring-white bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                        {{ unreadChatsCount > 9 ? '9+' : unreadChatsCount }}
                      </span>
                  </div>
                    <div class="relative">
                        <NotificationPanel/>
                    </div>
                  <div>
                    <USlideover side="right" :open="menu" @close="menu = false">
                      <UButton icon="i-lucide-user-round" class="p-2 text-gray-700 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { menu = true }" />
                      <template #header>
                        <div class="flex items-center justify-center py-2">
                          <h2 class="text-xl font-bold text-center">User Menu</h2>
                          <UButton class="absolute top-5.5 right-4 bg-transparent hover:bg-gray-200 dark:hover:bg-gray-800" @click="() => { menu = false }">
                            <UIcon name="i-lucide-x" class="text-gray-700 dark:text-white w-6 h-6" />
                          </UButton>
                        </div>
                      </template>

                      <template #body>
                        <div class="flex flex-col items-center gap-2 p-4">
                          <UAvatar :alt="userName" :src="user?.photoURL || ''" class="w-16 h-16 mb-2" size="3xl" />
                          <p class=" text-center text-xl mb-4"><span class="font-bold">{{ userName }}</span></p>
                        </div>
                        
                        <div class="p-4 flex flex-col items-start gap-3 w-full">
                          <UButton :to="`/profile/${user?.uid}`" class="w-full bg-transparent text-lg hover:bg-gray-200 dark:hover:bg-gray-800 text-semibold"><UIcon name="i-lucide-user" class="mr-2" />View Profile</UButton>
                          <UButton to="/settings" class="w-full bg-transparent text-lg text-semibold hover:bg-gray-200 dark:hover:bg-gray-800"><UIcon name="i-lucide-settings" class="mr-2" />Settings</UButton>
                          <div class="w-full flex justify-between">
                            <span class="mx-2.5 text-lg text-semibold"><UIcon name="i-lucide-moon" class="mr-4" />Dark Mode</span>
                            <UColorModeSwitch color="secondary" size="lg"/>
                          </div>
                          <UButton to="/profile/help-support" class="w-full bg-transparent text-lg text-semibold hover:bg-gray-200 dark:hover:bg-gray-800"><UIcon name="i-lucide-help-circle" class="mr-2" />Help & Support</UButton>
                          <UButton class="w-full bg-transparent text-lg text-semibold text-red-600 hover:bg-gray-200 dark:hover:bg-gray-800" @click="handleLogout"><UIcon name="i-lucide-log-out" class="mr-2" />Logout</UButton>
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
      <!-- Fullscreen Media Viewer -->
    <MediaViewer
      v-model="viewerOpen"
      :src="viewerSrc"
      :type="viewerType"
      :avatar="viewerAvatar"
      :user-name="viewerUserName"
      :caption="viewerCaption"
      @avatar-click="viewerUserId && goToProfile(viewerUserId)"
    />
    </div>
  </template>

  <script setup lang="ts">
  import { ref, watch, onMounted, computed } from 'vue'
  import { useUserSearch } from '@/composables/useUserSearch'
  import { useFirebaseAuth } from '@/composables/useFirebaseAuth'
  import { usePosts } from '@/composables/usePosts'
  import { useFriends } from '@/composables/useFriends'
  import { useNotifications } from '@/composables/useNotifications'
  import { useFollowersWithFollowBack } from '@/composables/useFollowersWithFollowBack'
  import { usePresence } from '@/composables/usePresence'
  import { db } from '@/composables/usefirebase'
  import { doc, getDoc } from 'firebase/firestore'
  import { useChats } from '@/composables/useChats'
  import MediaViewer from '@/components/MediaViewer.vue'
  import { requestPermission } from '@/composables/useBrowserNotifications'

  const open = ref(false)
  const openSearch = ref(false)
  const newPost = ref('')
  const menu = ref(false)

  await requestPermission()

  // Fullscreen media viewer state
  const viewerOpen = ref(false)
  const viewerSrc = ref('')
  const viewerType = ref<'image' | 'video'>('image')
  const viewerAvatar = ref('')
  const viewerUserName = ref('')
  const viewerCaption = ref('')
  const viewerUserId = ref('')

  const openViewer = (src: string, type: 'image' | 'video', post?: { avatar?: string; name?: string; content?: string; userId?: string }) => {
    viewerSrc.value = src
    viewerType.value = type
    viewerAvatar.value = post?.avatar || ''
    viewerUserName.value = post?.name || ''
    viewerCaption.value = post?.content || ''
    viewerUserId.value = post?.userId || ''
    viewerOpen.value = true
  }
  const userName = computed(()=> user.value?.displayName || '')
  const { createNotification } = useNotifications()
  const { followingList, fetchFollowing } = useFollowersWithFollowBack()
  const editedPrivacy = ref<'public' | 'friends' | 'private'>('public')
  const route = useRoute()

  const isActive = (path: string) => {
    return route.path.startsWith(path)
  }
  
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
    comments?: Comment[]
    newComment?: string
    createdAt: Date
    privacy: 'public' | 'friends' | 'private'
    sharedPostId?: string | null
    sharedPost?: { id: string; userId: string; name: string; avatar: string; content: string; createdAt: Date } | null
  }

  const { friends, loading: friendsLoading, error: friendsError, fetchFriends } = useFriends(true)
  const router = useRouter()
  const goToProfile = (uid: string) => {
    openSearch.value = false
    router.push(`/profile/${uid}`)
  }
  onMounted(() => {
    fetchFriends()
    fetchFollowing()
  })

  // Post media upload state
  const postMediaInput = ref<HTMLInputElement | null>(null)
  const postMediaPreview = ref<string | null>(null)
  const postMediaFile = ref<File | null>(null)
  const postMediaType = ref<'image' | 'video' | null>(null)
  const postUploading = ref(false)
  const newPostPrivacy = ref<'public' | 'friends' | 'private'>('public')

  const triggerPostMediaUpload = () => {
    postMediaInput.value?.click()
  }

  const onPostMediaSelected = (event: Event) => {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (!file) return
    postMediaFile.value = file
    postMediaType.value = file.type.startsWith('video/') ? 'video' : 'image'
    postMediaPreview.value = URL.createObjectURL(file)
  }

  const clearMedia = () => {
    postMediaFile.value = null
    postMediaPreview.value = null
    postMediaType.value = null
    if (postMediaInput.value) postMediaInput.value.value = ''
  }

  const handleCreatePost = async () => {
    if (!newPost.value.trim() && !postMediaFile.value) return;
    postUploading.value = true

    try {
      let mediaUrl: string | null = null
      let mediaType: 'image' | 'video' | null = null

      if (postMediaFile.value) {
        const formData = new FormData()
        formData.append('file', postMediaFile.value)
        formData.append('upload_preset', 'kizunahub')

        const response = await fetch(
          'https://api.cloudinary.com/v1_1/r0xbtyut/auto/upload',
          {
            method: 'POST',
            body: formData,
          }
        )

        const data = await response.json()
        if (data.secure_url) {
          mediaUrl = data.secure_url
          mediaType = postMediaType.value
        } else {
          throw new Error('Cloudinary upload failed')
        }
      }

      await createPost(
        user.value?.uid || '',
        user.value?.displayName || '',
        user.value?.photoURL || '',
        newPost.value,
        newPostPrivacy.value || privacy.value || 'public',
        mediaUrl,
        mediaType
      );

      newPost.value = '';
      clearMedia()
      open.value = false;
    } finally {
      postUploading.value = false
    }
  }

  const toggleLike = async (post: Post) => {
    if (!user.value?.uid) return;
    
    const incrementValue = post.liked ? -1 : 1

    post.liked = !post.liked
    post.likes += incrementValue

    await incrementLikes(post.id, incrementValue, user.value.uid);

    if (incrementValue > 0) {
    await createNotification(post.userId, 'like', {
    fromUserId: user.value.uid,
    fromUserName: user.value.displayName || '',
    fromUserAvatar: user.value.photoURL || '',
    postId: post.id
    })
  }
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

  // Presence
  const { startPresence, stopPresence, watchUsers, isOnline } = usePresence()
  let stopWatchingFriends: (() => void) | null = null

  watch(user, (u) => {
    if (u?.uid) {
      startPresence()
    } else {
      stopPresence()
    }
  }, { immediate: true })

  watch(friends, (newFriends) => {
    if (stopWatchingFriends) stopWatchingFriends()
    if (newFriends.length) {
      stopWatchingFriends = watchUsers(newFriends.map(f => f.uid))
    }
  })

  watch(user, async (newUser) => {
    if (newUser?.uid) {
      await fetchPosts(newUser.uid)

      await loadPrivacy()
    }
  }, { immediate: true })


  watch(user, (u) => {
    if (!u) {
      router.replace('/')
    }
  }, { immediate: true })


 const handleLogout = async () => {
    await logout()
  }

  const addComment = async (post: Post) => {
    if (!post.newComment?.trim()) return;

    const commentId = await addCommentToPost(
      post.id,
      user.value?.uid || '',
      user.value?.displayName || '',
      user.value?.photoURL || '',
      post.newComment
    );

    post.newComment = ''; 

    await createNotification(post.userId, 'comment', {
      fromUserId: user.value?.uid || '',
      fromUserName: user.value?.displayName || '',
      fromUserAvatar: user.value?.photoURL || '',
      postId: post.id,
      commentId: commentId,
      content: post.newComment
    })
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

  const { posts,
     fetchPosts,
     createPost,
     incrementLikes,
     addCommentToPost,
     subscribeToComments,
     deletePost,
     updatePost,
     deleteComment,
     updateComment,
     sharePost} = usePosts()

  onMounted(async () => {
    fetchFriends()
    if (user.value?.uid) {
      await fetchFollowing()
      await fetchPosts(user.value.uid)
    } else {
    await fetchPosts("");
    }
  });

  // Share post state
  const shareModalPost = ref<Post | null>(null)
  const shareCaption = ref('')
  const sharePrivacy = ref<'public' | 'friends' | 'private'>('public')
  const sharing = ref(false)

  const openShare = (post: Post) => {
    shareModalPost.value = post
    shareCaption.value = ''
    sharePrivacy.value = 'public'
  }

  const handleShare = async (post: Post) => {
    if (!user.value?.uid) return
    sharing.value = true
    try {
      await sharePost(
        post.sharedPostId || post.id,
        post.sharedPost?.userId || post.userId,
        user.value.uid,
        user.value.displayName || '',
        user.value.photoURL || '',
        shareCaption.value,
        sharePrivacy.value
      )
      shareModalPost.value = null
      await fetchPosts(user.value.uid)
    } finally {
      sharing.value = false
    }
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
  if (!user.value) return;

  if (post.userId !== user.value.uid) return;

  await deletePost(post.id);
  await fetchPosts(user.value.uid);
};

const saveEdit = async () => {
  if (!editingPost.value) return
  if (!editedContent.value.trim()) return
  if (!user.value) return

  await updatePost(editingPost.value.id, editedContent.value, editedPrivacy.value)
  editingPost.value = null
  editedContent.value = ''
  await fetchPosts(user.value?.uid || "")

  cancelEdit()
}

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

  const searchTerm = ref('')
  const { searchResults, loading, error, searchUsers } = useUserSearch()
  const doSearch = () => {
    if (searchTerm.value.trim()) searchUsers(searchTerm.value.trim())
  }

const sortedPosts = computed(() => {

  return posts.value.filter(post => {

    if (post.privacy === 'public') return true

    if (post.privacy === 'friends'){
      return friends.value.some(f => f.uid === post.userId)
    }

    if (post.privacy === 'private'){
      return post.userId === user.value?.uid
    }

    return false
  }).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
})

watch(followingList, async () => {
  if(user.value?.uid){
    await fetchPosts(user.value.uid)
  }
})

const privacy = ref<'public' | 'friends' | 'private'>('public')

const loadPrivacy = async () => {
  if (!user.value?.uid) return

  const snap = await getDoc(
    doc(db,'users',user.value.uid)
  )

  if(snap.exists()){

    const data = snap.data()

    privacy.value = data.postVisibility || 'public'

  }
}

const { fetchChats, unreadChatsCount, fetchUnreadCount } = useChats()

onMounted(() => {
  if (user.value?.uid) {
    fetchChats(user.value.uid)
    fetchUnreadCount(user.value.uid)
  }
})
watch(user, (u) => {
  if (u?.uid) {
    fetchChats(u.uid)
    fetchUnreadCount(u.uid)
  }
}, { immediate: true })
</script>
import { ref } from 'vue';
import { db } from './usefirebase';
import { collection, setDoc, getDocs, getDoc, addDoc, orderBy, query, serverTimestamp, doc, updateDoc, increment, arrayUnion, arrayRemove, deleteDoc, onSnapshot, where} from "firebase/firestore";
import { useNotifications } from '@/composables/useNotifications';

export interface Comment {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  text: string;
  createdAt: Date;
}

export interface Post {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  content: string;
  likes: number;
  liked: boolean;
  createdAt: Date;
  comments: Comment[];
  newComment?: string;
  privacy: 'public' | 'friends' | 'private';
}


export function usePosts() {
  const posts = ref<Post[]>([]);

  const fetchPosts = async (userId: string) => {
    const postsCollection = collection(db, "posts");
    const postsQuery = query(postsCollection, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(postsQuery);

    posts.value = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        name: data.name,
        avatar: data.avatar,
        content: data.content,
        likes: data.likes || 0,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
        comments: data.comments ? data.comments.map((comment: { id: string; userId: string; name: string; avatar: string; text: string; createdAt: {toDate: () => Date} }) => ({
          id: comment.id || '',
          userId: comment.userId || '',
          name: comment.name,
          avatar: comment.avatar,
          text: comment.text,
          createdAt: comment.createdAt ? comment.createdAt.toDate() : new Date(),
        })) : [],
        liked: data.likedBy?.includes(userId) || false,
        privacy: data.privacy ?? 'public'
      } as Post;
    });
  };

  let unsubscribe: (() => void) | null = null;

  const fetchUserPosts = (profileUser: string, currentUserId: string) => {
    if (!profileUser) return;
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
    const postsCollection = collection(db, "posts");
    const postsQuery = query(postsCollection, where("userId", "==", profileUser), orderBy("createdAt", "desc"));
    unsubscribe = onSnapshot(postsQuery, (querySnapshot) => {
      posts.value = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          userId: data.userId,
          name: data.name,
          avatar: data.avatar,
          content: data.content,
          likes: data.likes || 0,
          liked: data.likedBy?.includes(currentUserId) || false,
          createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
          comments: [],
          privacy: data.privacy ?? 'public'
        } as Post;
      });
    });
  }

  const subscribeToComments = (
  postId: string,
  callback: (comments: Comment[]) => void
) => {
  const commentsRef = collection(db, "posts", postId, "comments");
  const q = query(commentsRef, orderBy("createdAt", "asc"));

  return onSnapshot(q, (snapshot) => {
    const comments: Comment[] = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        name: data.name,
        avatar: data.avatar,
        text: data.text,
        createdAt: data.createdAt?.toDate(),
      };
    });

    callback(comments);
  });
};

  const createPost = async (userId: string, name: string, avatar: string, content: string, privacy: 'public' | 'private' | 'friends') => {
    await addDoc(collection(db, "posts"), {
      userId,
      name,
      avatar,
      content,
      likes: 0,
      likedBy: [],
      privacy,
      createdAt: serverTimestamp(),
    });
  };

  const incrementLikes = async (
    postId: string,
    incrementValue: number,
    userId: string,
    postOwnerId?: string,
    userName?: string,
    userAvatar?: string
  ) => {
    const postRef = doc(db, "posts", postId);
    await updateDoc(postRef, { likes: increment(incrementValue) });
    if (incrementValue > 0) {
      await updateDoc(postRef, { likedBy: arrayUnion(userId) });
      
      if (postOwnerId && userId !== postOwnerId) {
        const { createNotification } = useNotifications();
        await createNotification(postOwnerId, 'like', {
          fromUserId: userId,
          fromUserName: userName || '',
          fromUserAvatar: userAvatar || '',
          postId
        });
      }
    } else {
      await updateDoc(postRef, { likedBy: arrayRemove(userId) });
    }
  };

  const addCommentToPost = async (
    postId: string,
    userId: string,
    name: string,
    avatar: string,
    text: string,
    postOwnerId?: string
  ) => {
    const commentRef = doc(
    collection(db, 'posts', postId, 'comments')
  )

  await setDoc(commentRef, {
    userId,
    name,
    avatar,
    text,
    createdAt: new Date()
  });
    
    if (postOwnerId && userId !== postOwnerId) {
      const { createNotification } = useNotifications();
      await createNotification(postOwnerId, 'comment', {
        fromUserId: userId,
        fromUserName: name || '',
        fromUserAvatar: avatar || '',
        postId,
        content: text
      });
    }
    return commentRef.id
  };

const deletePost = async (postId: string) => {
  await deleteDoc(doc(db, "posts", postId));
};

const updatePost = async (postId: string, newContent: string, newPrivacy: 'public' | 'private' | 'friends') => {
  await updateDoc(doc(db, "posts", postId), {
    content: newContent,
    privacy: newPrivacy
  });
};

const deleteComment = async (postId: string, commentId: string) => {
  await deleteDoc(doc(db, "posts", postId, "comments", commentId));
};

const updateComment = async (postId: string, commentId: string, newText: string) => {
  await updateDoc(doc(db, "posts", postId, "comments", commentId), {
    text: newText,
  });
};

const getPost = async (id: string) => {
  const snap = await getDoc(doc(db, 'posts', id))
  if (!snap.exists()) return null

  const data = snap.data()

  return {
    id: snap.id,
    userId: data.userId,
    name: data.name,
    avatar: data.avatar,
    content: data.content,
    likes: data.likes || 0,
    liked: false,
    comments: data.comments || [],
    createdAt: data.createdAt?.toDate?.() || new Date(),
    privacy: data.privacy ?? 'public'
  }
}

  return {
    posts,
    fetchPosts,
    fetchUserPosts,
    createPost,
    incrementLikes,
    addCommentToPost,
    deletePost,
    updatePost,
    deleteComment,
    updateComment,
    subscribeToComments,
    getPost
  };
}

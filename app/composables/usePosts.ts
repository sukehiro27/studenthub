// composables/usePosts.ts
import { ref } from 'vue';
import { db } from './usefirebase';
import { collection, getDocs, addDoc, orderBy, query, serverTimestamp, doc, updateDoc, increment, arrayUnion, arrayRemove, deleteDoc} from "firebase/firestore";

export interface Comment {
  id?: string;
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
}

const posts = ref<Post[]>([]);

export function usePosts() {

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
        comments: data.comments ? data.comments.map((comment: { name: string; avatar: string; text: string; createdAt: {toDate: () => Date} }) => ({
          name: comment.name,
          avatar: comment.avatar,
          text: comment.text,
          createdAt: comment.createdAt ? comment.createdAt.toDate() : new Date(),
        })) : [],
        liked: data.likedBy?.includes(userId) || false,
      } as Post;
    });
  };

  const fetchComments = async (postId: string) => {
    const commentsRef = collection(db, "posts", postId, "comments");
    const q = query(commentsRef, orderBy("createdAt", "asc"));

  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name,
      avatar: data.avatar,
      text: data.text,
      createdAt: data.createdAt?.toDate(),
    };
  });
  };

  const createPost = async (userId: string, name: string, avatar: string, content: string) => {
    await addDoc(collection(db, "posts"), {
      userId,
      name,
      avatar,
      content,
      likes: 0,
      likedBy: [],
      createdAt: serverTimestamp(),
    });
    await fetchPosts("");
  };

  const incrementLikes = async (postId: string, incrementValue: number, userId: string) => {
    const postRef = doc(db, "posts", postId);
    await updateDoc(postRef, { likes: increment(incrementValue) });
      if (incrementValue > 0) {
        await updateDoc(postRef, { likedBy: arrayUnion(userId) });
      } else {
        await updateDoc(postRef, { likedBy: arrayRemove(userId) });
      }
  };

  const addCommentToPost = async (
  postId: string,
  name: string,
  avatar: string,
  text: string
) => {
  const commentsRef = collection(db, "posts", postId, "comments");

  await addDoc(commentsRef, {
    name,
    avatar,
    text,
    createdAt: serverTimestamp(),
  });

  await updateDoc(doc(db, "posts", postId), {
    comments: arrayUnion({
      name,
      avatar,
      text,
      createdAt: new Date(),
    }),
  });
};

const deletePost = async (postId: string) => {
  await deleteDoc(doc(db, "posts", postId));
};

const updatePost = async (postId: string, newContent: string) => {
  await updateDoc(doc(db, "posts", postId), {
    content: newContent,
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

  return {
    posts,
    fetchPosts,
    fetchComments,
    createPost,
    incrementLikes,
    addCommentToPost,
    deletePost,
    updatePost,
    deleteComment,
    updateComment
  };
}

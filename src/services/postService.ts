import { db } from '../firebase/config';
import { collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, query, orderBy, where, limit } from 'firebase/firestore';

interface PostData {
  userId: string;
  username: string;
  displayName: string;
  content: string;
  imageUrl?: string;
}

interface CommentData {
  userId: string;
  username: string;
  text: string;
}

// Create a new post
export const createPost = async (postData: PostData) => {
  try {
    const postRef = doc(collection(db, 'posts'));
    const post = {
      id: postRef.id,
      userId: postData.userId,
      username: postData.username,
      displayName: postData.displayName,
      content: postData.content,
      imageUrl: postData.imageUrl || '',
      likes: 0,
      likedBy: [],
      comments: [],
      shares: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await setDoc(postRef, post);
    return { success: true, post };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Get all posts
export const getAllPosts = async (limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const posts = querySnapshot.docs.map(doc => doc.data());
    return { success: true, posts };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Get posts by user
export const getUserPosts = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'posts'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const posts = querySnapshot.docs.map(doc => doc.data());
    return { success: true, posts };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Get single post
export const getPost = async (postId: string) => {
  try {
    const postDoc = await getDoc(doc(db, 'posts', postId));
    if (postDoc.exists()) {
      return { success: true, post: postDoc.data() };
    }
    return { success: false, error: 'Post not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Update post
export const updatePost = async (postId: string, updates: any) => {
  try {
    await updateDoc(doc(db, 'posts', postId), {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Delete post
export const deletePost = async (postId: string) => {
  try {
    await deleteDoc(doc(db, 'posts', postId));
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Like post
export const likePost = async (postId: string, userId: string) => {
  try {
    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);
    
    if (postDoc.exists()) {
      const post = postDoc.data();
      const likedBy = post.likedBy || [];
      
      if (!likedBy.includes(userId)) {
        await updateDoc(postRef, {
          likes: post.likes + 1,
          likedBy: [...likedBy, userId],
          updatedAt: new Date().toISOString()
        });
        return { success: true, liked: true };
      } else {
        // Unlike
        await updateDoc(postRef, {
          likes: Math.max(0, post.likes - 1),
          likedBy: likedBy.filter((id: string) => id !== userId),
          updatedAt: new Date().toISOString()
        });
        return { success: true, liked: false };
      }
    }
    return { success: false, error: 'Post not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Add comment to post
export const addComment = async (postId: string, commentData: CommentData) => {
  try {
    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);
    
    if (postDoc.exists()) {
      const post = postDoc.data();
      const comment = {
        id: Date.now().toString(),
        userId: commentData.userId,
        username: commentData.username,
        text: commentData.text,
        createdAt: new Date().toISOString()
      };
      
      await updateDoc(postRef, {
        comments: [...(post.comments || []), comment],
        updatedAt: new Date().toISOString()
      });
      return { success: true, comment };
    }
    return { success: false, error: 'Post not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

import { useState, useEffect } from 'react';
import { getAllPosts, getUserPosts, createPost, updatePost, deletePost, likePost, addComment } from '../services/postService';

export const usePosts = (userId: string | null = null) => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async () => {
    setLoading(true);
    const result = userId 
      ? await getUserPosts(userId)
      : await getAllPosts();
    
    if (result.success) {
      setPosts(result.posts);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [userId]);

  const handleCreatePost = async (postData: any) => {
    const result = await createPost(postData);
    if (result.success) {
      await fetchPosts();
    }
    return result;
  };

  const handleUpdatePost = async (postId: string, updates: any) => {
    const result = await updatePost(postId, updates);
    if (result.success) {
      await fetchPosts();
    }
    return result;
  };

  const handleDeletePost = async (postId: string) => {
    const result = await deletePost(postId);
    if (result.success) {
      await fetchPosts();
    }
    return result;
  };

  const handleLikePost = async (postId: string, userId: string) => {
    const result = await likePost(postId, userId);
    if (result.success) {
      await fetchPosts();
    }
    return result;
  };

  const handleAddComment = async (postId: string, commentData: any) => {
    const result = await addComment(postId, commentData);
    if (result.success) {
      await fetchPosts();
    }
    return result;
  };

  return {
    posts,
    loading,
    error,
    refetch: fetchPosts,
    createPost: handleCreatePost,
    updatePost: handleUpdatePost,
    deletePost: handleDeletePost,
    likePost: handleLikePost,
    addComment: handleAddComment
  };
};

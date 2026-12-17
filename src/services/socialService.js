import { request, where } from './http'

const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) })

// Likes
export const getLikes = (signal) => request('/likes', { signal })
export const addLike = (recipeId, userId) => post('/likes', { recipeId, userId })
export const removeLike = (id) => request(`/likes/${id}`, { method: 'DELETE' })

// Comments
export const getComments = async (recipeId, signal) =>
  (await request('/comments', { signal })).filter(where('recipeId', recipeId))
export const addComment = (comment) => post('/comments', { ...comment, createdAt: new Date().toISOString() })
export const removeComment = (id) => request(`/comments/${id}`, { method: 'DELETE' })

// Follows
export const getFollows = (signal) => request('/follows', { signal })
export const follow = (followerId, followingId) => post('/follows', { followerId, followingId })
export const unfollow = (id) => request(`/follows/${id}`, { method: 'DELETE' })

import { request, where } from './http'

// All messages sent or received by `userId`, oldest first.
export async function getMessages(userId, signal) {
  const all = await request('/messages', { signal })
  const mine = (m) => where('fromId', userId)(m) || where('toId', userId)(m)
  return all.filter(mine).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

// A message may carry a shared recipe ({ recipeId, recipeTitle }).
export const sendMessage = (message) =>
  request('/messages', { method: 'POST', body: JSON.stringify({ ...message, createdAt: new Date().toISOString() }) })
